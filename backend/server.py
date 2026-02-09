from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
import os
import logging
import json
import re
import httpx
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Literal
import uuid
from datetime import datetime, timezone

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env', override=True)

# Optional MongoDB (for local dev without DB)
try:
    from motor.motor_asyncio import AsyncIOMotorClient
    mongo_url = os.environ.get('MONGO_URL')
    db_name = os.environ.get('DB_NAME')
    if mongo_url and db_name:
        client = AsyncIOMotorClient(mongo_url)
        db = client[db_name]
    else:
        client = None
        db = None
except Exception as e:
    logger.warning("MongoDB not configured: %s", e)
    client = None
    db = None

# Gemini API config (direct REST calls - no SDK needed)
_GEMINI_MODEL = "gemini-2.5-flash"
_GEMINI_URL = f"https://generativelanguage.googleapis.com/v1beta/models/{_GEMINI_MODEL}:generateContent"


def _get_api_key() -> str:
    """Read SECRET_API_KEY fresh from .env file every time to avoid stale env vars."""
    from dotenv import dotenv_values
    vals = dotenv_values(ROOT_DIR / '.env')
    key = vals.get('SECRET_API_KEY', '').strip()
    if not key:
        raise HTTPException(status_code=500, detail="SECRET_API_KEY not set in backend/.env")
    return key

app = FastAPI()
api_router = APIRouter(prefix="/api")


ToneType = Literal["Professional", "Witty", "Urgent", "Empathetic", "Informative"]
PlatformType = Literal["LinkedIn", "Twitter"]


class PostContent(BaseModel):
    text: str
    hashtags: List[str]


class GenerateRequest(BaseModel):
    idea: str
    tone: ToneType


class GenerateResponse(BaseModel):
    linkedin: PostContent
    twitter: PostContent


class RefineRequest(BaseModel):
    platform: PlatformType
    current_text: str
    instruction: str


class RefineResponse(BaseModel):
    text: str


async def _call_gemini(prompt: str, system_instruction: str = "You are an expert social media content creator.") -> str:
    """Call Gemini REST API directly and return the text response."""
    api_key = _get_api_key()

    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "systemInstruction": {"parts": [{"text": system_instruction}]},
    }

    async with httpx.AsyncClient(timeout=30.0) as http:
        resp = await http.post(
            _GEMINI_URL,
            params={"key": api_key},
            json=payload,
        )

    if resp.status_code == 429:
        raise HTTPException(
            status_code=429,
            detail="Gemini API quota exceeded. Your free-tier daily limit has been reached. "
                   "Please wait until the quota resets (usually next day), or add billing at https://aistudio.google.com/apikey",
        )
    if resp.status_code != 200:
        body = resp.json() if resp.headers.get("content-type", "").startswith("application/json") else resp.text
        logger.error("Gemini API error %d: %s", resp.status_code, body)
        raise HTTPException(status_code=502, detail=f"Gemini API error ({resp.status_code}): {body}")

    data = resp.json()
    return data["candidates"][0]["content"]["parts"][0]["text"]


def _parse_json(text: str) -> dict:
    """Extract and parse JSON from an LLM response (may be wrapped in markdown fences)."""
    cleaned = re.sub(r"^```(?:json)?\s*", "", text.strip())
    cleaned = re.sub(r"\s*```$", "", cleaned)
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        match = re.search(r'\{[\s\S]*\}', text)
        if match:
            return json.loads(match.group())
        raise ValueError("Could not parse JSON from LLM response")


@api_router.post("/generate", response_model=GenerateResponse)
async def generate_content(request: GenerateRequest):
    logger.info("POST /api/generate received: idea=%s, tone=%s", (request.idea or "")[:50], request.tone)
    try:
        prompt = f"""Generate social media posts based on this idea: "{request.idea}"

Tone: {request.tone}

Create TWO posts:
1. LinkedIn: Professional, insightful, long-form (2-4 paragraphs). Focus on value and thought leadership.
2. Twitter: Short, punchy, engaging (under 280 characters). High-engagement optimized.

Return JSON with this exact structure:
{{
  "linkedin": {{
    "text": "The main LinkedIn post text here...",
    "hashtags": ["hashtag1", "hashtag2", "hashtag3"]
  }},
  "twitter": {{
    "text": "The Twitter post text here...",
    "hashtags": ["hashtag1", "hashtag2"]
  }}
}}

Make sure hashtags are relevant and trending. Do not include # symbol in hashtags."""

        response_text = await _call_gemini(prompt)
        data = _parse_json(response_text)

        linkedin_data = data.get("linkedin", {})
        twitter_data = data.get("twitter", {})

        return GenerateResponse(
            linkedin=PostContent(
                text=linkedin_data.get("text", ""),
                hashtags=linkedin_data.get("hashtags", [])
            ),
            twitter=PostContent(
                text=twitter_data.get("text", ""),
                hashtags=twitter_data.get("hashtags", [])
            )
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Generation error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Content generation failed: {str(e)}")


@api_router.post("/refine", response_model=RefineResponse)
async def refine_content(request: RefineRequest):
    try:
        prompt = f"""Refine this {request.platform} post based on the instruction.

Current text: "{request.current_text}"

Instruction: {request.instruction}

Return ONLY the refined text, nothing else. Keep it appropriate for {request.platform}."""

        response_text = await _call_gemini(prompt)

        refined_text = response_text.strip()
        if refined_text.startswith('"') and refined_text.endswith('"'):
            refined_text = refined_text[1:-1]

        return RefineResponse(text=refined_text)
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Refinement error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Content refinement failed: {str(e)}")


@api_router.get("/")
async def root():
    return {"message": "DraftBox API"}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db_client():
    if client is not None:
        client.close()
