"""
Application configuration using pydantic-settings.
Loads values from environment variables and .env file.
"""

import os
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Central application settings."""

    # Groq
    groq_api_key: str = ""

    # Directories
    upload_dir: str = os.path.join(os.path.dirname(__file__), "uploads")
    chroma_persist_dir: str = os.path.join(os.path.dirname(__file__), "chroma_db")

    # Chunking
    chunk_size: int = 1000
    chunk_overlap: int = 200

    # LLM (Groq)
    llm_model: str = "llama-3.3-70b-versatile"

    # Embeddings (HuggingFace — free, local)
    embedding_model: str = "all-MiniLM-L6-v2"

    # Retriever
    retriever_k: int = 4

    model_config = {
        "env_file": os.path.join(os.path.dirname(__file__), ".env"),
        "env_file_encoding": "utf-8",
    }


settings = Settings()

# Ensure directories exist
os.makedirs(settings.upload_dir, exist_ok=True)
os.makedirs(settings.chroma_persist_dir, exist_ok=True)
