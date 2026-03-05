"""
Intelligence router.
Exposes AI-powered document analysis endpoints that solve real-world problems.
"""

from typing import List

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from services.smart_analyzer import (
    analyze_document,
    extract_action_items,
    analyze_sentiment,
    detect_contract_clauses,
    generate_study_materials,
    detect_conflicts,
)

router = APIRouter(prefix="/api/intelligence", tags=["AI Intelligence"])


# ── Request/Response Schemas ────────────────────────────

class ConflictRequest(BaseModel):
    """Request schema for conflict detection."""
    doc_ids: List[str]


# ── Endpoints ───────────────────────────────────────────

@router.post("/analyze/{doc_id}")
async def api_analyze_document(doc_id: str):
    """
    Smart Document Analysis — extract entities, dates, monetary values,
    people, organizations, and generate a summary.
    Solves: 'Hours wasted manually reading docs for key info'
    """
    try:
        result = analyze_document(doc_id)
        return {"status": "success", "doc_id": doc_id, "analysis": result}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")


@router.post("/action-items/{doc_id}")
async def api_extract_action_items(doc_id: str):
    """
    Action Item Extraction — find tasks, deadlines, and responsibilities.
    Solves: 'Action items buried in meeting notes and reports'
    """
    try:
        result = extract_action_items(doc_id)
        return {"status": "success", "doc_id": doc_id, "data": result}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Extraction failed: {str(e)}")


@router.post("/sentiment/{doc_id}")
async def api_analyze_sentiment(doc_id: str):
    """
    Sentiment & Tone Analysis — detect sentiment, formality, urgency.
    Solves: 'Hard to gauge tone of business documents'
    """
    try:
        result = analyze_sentiment(doc_id)
        return {"status": "success", "doc_id": doc_id, "data": result}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Sentiment analysis failed: {str(e)}")


@router.post("/contract/{doc_id}")
async def api_detect_contract_clauses(doc_id: str):
    """
    Contract Clause Detection — flag risks, obligations, termination terms.
    Solves: 'Contract risks missed during manual review'
    """
    try:
        result = detect_contract_clauses(doc_id)
        return {"status": "success", "doc_id": doc_id, "data": result}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Contract analysis failed: {str(e)}")


@router.post("/study/{doc_id}")
async def api_generate_study_materials(doc_id: str):
    """
    AI Study Assistant — generate flashcards, quiz questions, study summaries.
    Solves: 'Students spend hours making study materials'
    """
    try:
        result = generate_study_materials(doc_id)
        return {"status": "success", "doc_id": doc_id, "data": result}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Study material generation failed: {str(e)}")


@router.post("/conflicts")
async def api_detect_conflicts(request: ConflictRequest):
    """
    Multi-Document Conflict Detection — find contradictions across documents.
    Solves: 'Conflicting info across docs causes bad decisions'
    """
    if len(request.doc_ids) < 2:
        raise HTTPException(status_code=400, detail="At least 2 document IDs are required")
    try:
        result = detect_conflicts(request.doc_ids)
        return {"status": "success", "doc_ids": request.doc_ids, "data": result}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Conflict detection failed: {str(e)}")
