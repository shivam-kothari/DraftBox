# DraftBox Backend

FastAPI server for content generation. The frontend expects it at **http://localhost:8000**.

## Prerequisites

- Python 3.10+
- MongoDB running (default: `mongodb://localhost:27017`)
- `.env` in this directory with at least:
  - `MONGO_URL` (e.g. `mongodb://localhost:27017`)
  - `DB_NAME` (e.g. `draftbox`)
  - `SECRET_API_KEY` or `GEMINI_API_KEY` (for LLM)

## Run the server

From the **backend** directory:

```bash
# Install dependencies once
pip install -r requirements.txt

# Start the API on port 8000
uvicorn server:app --reload --host 0.0.0.0 --port 8000
```

Then open http://localhost:8000 in the browser (you should see `{"message":"DraftBox API"}`) or use the frontend; it will call `http://localhost:8000/api/generate`.

## Without reload (production-style)

```bash
uvicorn server:app --host 0.0.0.0 --port 8000
```
