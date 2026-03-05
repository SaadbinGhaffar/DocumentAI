"""
DocuMind AI — FastAPI Backend Entry Point.
Intelligent document Q&A platform powered by LangChain and RAG.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import documents, chat, intelligence

app = FastAPI(
    title="DocuMind AI",
    description="Intelligent Document Q&A Platform — Upload documents and ask questions powered by AI",
    version="2.0.0",
)

# CORS configuration — allow frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(documents.router)
app.include_router(chat.router)
app.include_router(intelligence.router)


@app.get("/")
async def root():
    """Health check endpoint."""
    return {
        "app": "DocuMind AI",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs",
    }


@app.get("/api/health")
async def health_check():
    """API health check."""
    return {"status": "healthy"}
