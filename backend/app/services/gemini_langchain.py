"""Gemini text generation via LangChain (ChatGoogleGenerativeAI)."""
from __future__ import annotations

import logging
import os
from pathlib import Path
from typing import Optional

from dotenv import load_dotenv
from langchain_core.messages import HumanMessage
from langchain_google_genai import ChatGoogleGenerativeAI

logger = logging.getLogger(__name__)

# Ensure backend/.env is loaded when imported independently
_ENV_PATH = Path(__file__).resolve().parent.parent.parent / ".env"
if _ENV_PATH.exists():
    load_dotenv(dotenv_path=_ENV_PATH)

DEFAULT_MODEL = "gemini-2.5-flash"


def gemini_generate_text(prompt: str, *, api_key: Optional[str] = None, model: str = DEFAULT_MODEL) -> Optional[str]:
    """
    Returns stripped plain text from Gemini, or None if the key is missing,
    the prompt is empty, or the model returns no usable text.
    """
    key = api_key if api_key is not None else os.getenv("GEMINI_API_KEY")
    if not key or not (prompt or "").strip():
        return None

    try:
        llm = ChatGoogleGenerativeAI(model=model, google_api_key=key, request_timeout=15, max_retries=1)
        message = llm.invoke([HumanMessage(content=prompt)])
        raw = message.content
        if raw is None:
            return None
        if isinstance(raw, list):
            text = "".join(
                part if isinstance(part, str) else (part.get("text", "") if isinstance(part, dict) else str(part))
                for part in raw
            )
        else:
            text = str(raw)
        text = text.strip()
        return text or None
    except Exception as exc:
        logger.warning(f"[gemini_langchain] API call failed: {exc}")
        return None
