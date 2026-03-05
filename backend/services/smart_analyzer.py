"""
Smart Document Analyzer service.
Uses Groq LLM to solve 6 real-world problems:
1. Entity/key info extraction
2. Action item extraction
3. Sentiment & tone analysis
4. Contract clause detection
5. Study material generation
6. Multi-document conflict detection
"""

import json
from typing import Dict, Any, List

from langchain_groq import ChatGroq
from langchain_core.prompts import PromptTemplate
from langchain_core.output_parsers import StrOutputParser

from config import settings
from services.vector_store import get_vector_store


def _get_llm() -> ChatGroq:
    """Create Groq LLM instance."""
    return ChatGroq(
        model=settings.llm_model,
        api_key=settings.groq_api_key,
        temperature=0.1,
    )


def _get_document_text(doc_id: str) -> str:
    """Retrieve all chunks for a document and combine them."""
    store = get_vector_store()
    results = store.get(where={"doc_id": doc_id}, include=["documents"])
    if not results or not results.get("documents"):
        raise ValueError(f"No content found for document {doc_id}")
    return "\n\n".join(results["documents"])


def _call_llm(prompt_template: str, variables: dict) -> str:
    """Run a prompt through the LLM and return the raw text response."""
    llm = _get_llm()
    prompt = PromptTemplate(template=prompt_template, input_variables=list(variables.keys()))
    chain = prompt | llm | StrOutputParser()
    return chain.invoke(variables)


def _parse_json_response(text: str) -> Any:
    """Best-effort parse JSON from LLM response, handling markdown code blocks."""
    text = text.strip()
    if text.startswith("```"):
        lines = text.split("\n")
        lines = [l for l in lines if not l.strip().startswith("```")]
        text = "\n".join(lines)
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        start = text.find("{")
        end = text.rfind("}") + 1
        if start == -1:
            start = text.find("[")
            end = text.rfind("]") + 1
        if start >= 0 and end > start:
            try:
                return json.loads(text[start:end])
            except json.JSONDecodeError:
                pass
        return {"raw_response": text}


# ──────────────────────────────────────────────────────────
# 1. SMART DOCUMENT ANALYSIS — Entity & Key Info Extraction
# ──────────────────────────────────────────────────────────

def analyze_document(doc_id: str) -> Dict[str, Any]:
    """
    Extract key entities, dates, monetary values, people, organizations,
    and provide a concise summary of the document.
    """
    text = _get_document_text(doc_id)
    # Limit text to avoid token limits
    text = text[:8000]

    prompt = """Analyze the following document and extract structured information.
Return a JSON object with these fields:
{{
  "summary": "A 2-3 sentence summary of the document",
  "key_entities": {{
    "people": ["list of people mentioned"],
    "organizations": ["list of organizations"],
    "locations": ["list of locations"],
    "dates": ["list of important dates with context, e.g. 'March 15, 2024 - project deadline'"],
    "monetary_values": ["list of monetary amounts with context, e.g. '$50,000 - contract value'"]
  }},
  "key_findings": ["list of 3-5 most important findings or facts"],
  "document_type": "The type of document (e.g. contract, report, meeting notes, research paper, etc.)",
  "language": "Primary language of the document"
}}

Document:
{text}

Return ONLY valid JSON, no other text."""

    result = _call_llm(prompt, {"text": text})
    return _parse_json_response(result)


# ──────────────────────────────────────────────────────────
# 2. ACTION ITEM EXTRACTION
# ──────────────────────────────────────────────────────────

def extract_action_items(doc_id: str) -> Dict[str, Any]:
    """
    Find tasks, deadlines, and responsibilities from meeting notes,
    reports, or any document.
    """
    text = _get_document_text(doc_id)
    text = text[:8000]

    prompt = """Analyze the following document and extract ALL action items, tasks, and things that need to be done.
For each action item, identify WHO is responsible (if mentioned), WHEN it's due (if mentioned), and the PRIORITY.

Return a JSON object:
{{
  "action_items": [
    {{
      "task": "Description of the task",
      "assignee": "Person responsible (or 'Unassigned')",
      "deadline": "Due date or timeframe (or 'No deadline specified')",
      "priority": "critical | high | medium | low",
      "category": "Category like 'follow-up', 'decision', 'deliverable', 'review', 'meeting', etc.",
      "status": "pending"
    }}
  ],
  "total_items": 0,
  "summary": "Brief summary of what this document is about and the overall action needed"
}}

Document:
{text}

Return ONLY valid JSON, no other text."""

    result = _call_llm(prompt, {"text": text})
    parsed = _parse_json_response(result)
    if isinstance(parsed, dict) and "action_items" in parsed:
        parsed["total_items"] = len(parsed["action_items"])
    return parsed


# ──────────────────────────────────────────────────────────
# 3. SENTIMENT & TONE ANALYSIS
# ──────────────────────────────────────────────────────────

def analyze_sentiment(doc_id: str) -> Dict[str, Any]:
    """
    Detect sentiment, formality, urgency, and emotional tone of a document.
    Real-world use: gauge the tone of emails, reports, legal documents.
    """
    text = _get_document_text(doc_id)
    text = text[:8000]

    prompt = """Analyze the sentiment, tone, and emotional characteristics of the following document.

Return a JSON object:
{{
  "overall_sentiment": {{
    "label": "positive | negative | neutral | mixed",
    "score": 0.0,
    "explanation": "Brief explanation of why this sentiment was detected"
  }},
  "tone": {{
    "formality": "very_formal | formal | neutral | informal | very_informal",
    "urgency": "critical | high | medium | low | none",
    "confidence_level": "very_confident | confident | neutral | uncertain | very_uncertain"
  }},
  "emotions_detected": [
    {{
      "emotion": "Name of emotion (e.g. optimism, concern, frustration, etc.)",
      "intensity": "strong | moderate | mild",
      "evidence": "Quote from the document showing this emotion"
    }}
  ],
  "writing_style": {{
    "type": "technical | business | academic | casual | legal | creative",
    "readability": "easy | moderate | difficult",
    "target_audience": "Who this document seems written for"
  }},
  "key_phrases_by_sentiment": {{
    "positive": ["list of positive phrases"],
    "negative": ["list of negative phrases or concerns"],
    "neutral": ["list of factual/neutral statements"]
  }}
}}

Document:
{text}

Return ONLY valid JSON, no other text."""

    result = _call_llm(prompt, {"text": text})
    return _parse_json_response(result)


# ──────────────────────────────────────────────────────────
# 4. CONTRACT / AGREEMENT CLAUSE DETECTION
# ──────────────────────────────────────────────────────────

def detect_contract_clauses(doc_id: str) -> Dict[str, Any]:
    """
    Identify obligations, risks, rights, termination terms, and penalties
    in contracts or legal documents.
    """
    text = _get_document_text(doc_id)
    text = text[:8000]

    prompt = """Analyze the following document as if it were a contract, agreement, or legal document.
Extract all important clauses, obligations, and potential risks.

Return a JSON object:
{{
  "document_assessment": {{
    "is_contract": true,
    "contract_type": "Type of agreement (e.g. employment, NDA, service agreement, lease, etc.)",
    "parties_involved": ["List of parties"],
    "effective_date": "Date if mentioned",
    "overall_risk_level": "low | medium | high | critical"
  }},
  "clauses": [
    {{
      "clause_type": "obligation | right | risk | termination | penalty | confidentiality | liability | payment | other",
      "title": "Short title for this clause",
      "description": "What this clause says",
      "risk_level": "low | medium | high | critical",
      "relevant_quote": "Exact quote from the document",
      "recommendation": "What the reader should pay attention to or do about this"
    }}
  ],
  "red_flags": ["List of concerning items that need immediate attention"],
  "missing_clauses": ["Important clauses that are typically expected but missing from this document"],
  "summary": "Overall assessment of this document from a risk perspective"
}}

If the document is NOT a contract or legal document, still analyze it for any commitments,
obligations, or binding language, and note that in the document_assessment.

Document:
{text}

Return ONLY valid JSON, no other text."""

    result = _call_llm(prompt, {"text": text})
    return _parse_json_response(result)


# ──────────────────────────────────────────────────────────
# 5. AI STUDY / RESEARCH ASSISTANT
# ──────────────────────────────────────────────────────────

def generate_study_materials(doc_id: str) -> Dict[str, Any]:
    """
    Generate flashcards, quiz questions, and a study summary
    from a document. Solves the problem of students/researchers
    spending hours making study materials.
    """
    text = _get_document_text(doc_id)
    text = text[:8000]

    prompt = """You are an expert educator. Create comprehensive study materials from the following document.

Return a JSON object:
{{
  "study_summary": {{
    "title": "Title of the study topic",
    "overview": "2-3 sentence overview",
    "key_concepts": ["List of 5-8 key concepts to understand"],
    "difficulty_level": "beginner | intermediate | advanced"
  }},
  "flashcards": [
    {{
      "id": 1,
      "front": "Question or term",
      "back": "Answer or definition",
      "category": "Category/topic"
    }}
  ],
  "quiz_questions": [
    {{
      "id": 1,
      "question": "The quiz question",
      "options": ["A) option", "B) option", "C) option", "D) option"],
      "correct_answer": "A",
      "explanation": "Why this is the correct answer"
    }}
  ],
  "key_takeaways": ["3-5 most important things to remember"]
}}

Generate at least 8 flashcards and 5 quiz questions.

Document:
{text}

Return ONLY valid JSON, no other text."""

    result = _call_llm(prompt, {"text": text})
    return _parse_json_response(result)


# ──────────────────────────────────────────────────────────
# 6. MULTI-DOCUMENT CONFLICT / CONTRADICTION DETECTION
# ──────────────────────────────────────────────────────────

def detect_conflicts(doc_ids: List[str]) -> Dict[str, Any]:
    """
    Compare 2+ documents and find contradictions, inconsistencies,
    or conflicting information. Solves the problem of making bad
    decisions based on contradictory documents.
    """
    if len(doc_ids) < 2:
        raise ValueError("At least 2 documents are required for conflict detection")

    documents_text = []
    for doc_id in doc_ids[:4]:  # limit to 4 docs
        text = _get_document_text(doc_id)
        documents_text.append(f"[DOCUMENT {doc_id[:8]}]:\n{text[:3000]}")

    combined = "\n\n---\n\n".join(documents_text)

    prompt = """Compare the following documents and identify any contradictions, inconsistencies,
or conflicting information between them.

Return a JSON object:
{{
  "conflicts": [
    {{
      "id": 1,
      "type": "contradiction | inconsistency | discrepancy | outdated_info",
      "severity": "critical | major | minor",
      "description": "Clear description of the conflict",
      "document_1": {{
        "doc_ref": "Document reference",
        "quote": "Relevant quote from document 1",
        "position": "What document 1 states"
      }},
      "document_2": {{
        "doc_ref": "Document reference",
        "quote": "Relevant quote from document 2",
        "position": "What document 2 states"
      }},
      "recommendation": "How to resolve this conflict"
    }}
  ],
  "agreements": ["List of topics where documents AGREE"],
  "total_conflicts": 0,
  "overall_assessment": "Summary of how consistent or inconsistent these documents are",
  "reliability_recommendation": "Which document(s) appear more reliable and why"
}}

Documents:
{text}

Return ONLY valid JSON, no other text."""

    result = _call_llm(prompt, {"text": combined})
    parsed = _parse_json_response(result)
    if isinstance(parsed, dict) and "conflicts" in parsed:
        parsed["total_conflicts"] = len(parsed["conflicts"])
    return parsed
