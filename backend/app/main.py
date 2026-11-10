import logging
from pathlib import Path
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import compare, dossiers, strategy

_ENV_PATH = Path(__file__).resolve().parent.parent / ".env"
if _ENV_PATH.exists():
    load_dotenv(dotenv_path=_ENV_PATH)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

app = FastAPI(title="CompenseyAI API", version="1.0.0")
logger.info("[startup] CompenseyAI Backend starting")

app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

app.include_router(compare.router)
app.include_router(strategy.router)
app.include_router(dossiers.router)

@app.get("/")
def read_root():
    return {"message": "Welcome to CompenseyAI Backend"}
