from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Literal
import uuid
from datetime import datetime, timezone
from emergentintegrations.llm.chat import LlmChat, UserMessage


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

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


def get_llm_chat():
    api_key = os.environ.get('EMERGENT_LLM_KEY') or os.environ.get('GEMINI_API_KEY')
    if not api_key:
        raise HTTPException(status_code=500, detail="API key not configured")
    
    chat = LlmChat(
        api_key=api_key,
        session_id=str(uuid.uuid4()),
        system_message="You are an expert social media content creator."
    )
    chat.with_model("gemini", "gemini-3-flash-preview")
    return chat


@api_router.post("/generate", response_model=GenerateResponse)
async def generate_content(request: GenerateRequest):
    try:
        chat = get_llm_chat()
        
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

        message = UserMessage(text=prompt)
        response = await chat.send_message(message)
        
        import json
        try:
            data = json.loads(response)
        except json.JSONDecodeError:
            import re
            json_match = re.search(r'\{[\s\S]*\}', response)
            if json_match:
                data = json.loads(json_match.group())
            else:
                raise ValueError("Could not parse JSON from response")
        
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
    except Exception as e:
        logger.error(f"Generation error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Content generation failed: {str(e)}")


@api_router.post("/refine", response_model=RefineResponse)
async def refine_content(request: RefineRequest):
    try:
        chat = get_llm_chat()
        
        prompt = f"""Refine this {request.platform} post based on the instruction.

Current text: "{request.current_text}"

Instruction: {request.instruction}

Return ONLY the refined text, nothing else. Keep it appropriate for {request.platform}."""

        message = UserMessage(text=prompt)
        response = await chat.send_message(message)
        
        refined_text = response.strip()
        if refined_text.startswith('"') and refined_text.endswith('"'):
            refined_text = refined_text[1:-1]
        
        return RefineResponse(text=refined_text)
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

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
