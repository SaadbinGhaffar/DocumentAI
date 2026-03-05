"""
Chat / RAG query router.
Handles question-answering against uploaded documents.
"""

from datetime import datetime
from typing import List, Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from services.rag_chain import query_documents

router = APIRouter(prefix="/api/chat", tags=["Chat"])

# In-memory chat history
_chat_history: List[dict] = []


class QueryRequest(BaseModel):
    """Request schema for asking a question."""

    question: str
    num_sources: Optional[int] = 4


class SourceInfo(BaseModel):
    """Schema for a source chunk reference."""

    document: str
    chunk_index: int
    content_preview: str


class QueryResponse(BaseModel):
    """Response schema for a RAG query."""

    answer: str
    sources: List[SourceInfo]
    query_id: str


class ChatHistoryItem(BaseModel):
    """Schema for a chat history entry."""

    query_id: str
    question: str
    answer: str
    sources: List[SourceInfo]
    timestamp: str


@router.post("/query", response_model=QueryResponse)
async def ask_question(request: QueryRequest):
    """
    Ask a question about the uploaded documents.
    Uses the RAG chain to retrieve relevant context and generate an answer.
    """
    if not request.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty")

    try:
        result = query_documents(request.question)

        query_id = f"q_{datetime.utcnow().strftime('%Y%m%d%H%M%S%f')}"

        sources = [SourceInfo(**s) for s in result["sources"]]

        response = QueryResponse(
            answer=result["answer"],
            sources=sources,
            query_id=query_id,
        )

        # Store in history
        _chat_history.append(
            {
                "query_id": query_id,
                "question": request.question,
                "answer": result["answer"],
                "sources": [s.model_dump() for s in sources],
                "timestamp": datetime.utcnow().isoformat(),
            }
        )

        # Keep only last 50 entries
        if len(_chat_history) > 50:
            _chat_history.pop(0)

        return response

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error processing query: {str(e)}",
        )


@router.get("/history", response_model=List[ChatHistoryItem])
async def get_chat_history():
    """Return recent chat history (most recent first)."""
    return [ChatHistoryItem(**item) for item in reversed(_chat_history)]


@router.delete("/history")
async def clear_chat_history():
    """Clear all chat history."""
    _chat_history.clear()
    return {"message": "Chat history cleared"}
