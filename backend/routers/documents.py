"""
Document management router.
Handles file upload, listing, and deletion.
"""

import os
import uuid
import json
from datetime import datetime
from typing import List

from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel

from config import settings
from services.document_processor import process_document, SUPPORTED_EXTENSIONS
from services.vector_store import add_documents, delete_by_doc_id

router = APIRouter(prefix="/api/documents", tags=["Documents"])

# In-memory document registry (persisted to a JSON file)
REGISTRY_PATH = os.path.join(settings.upload_dir, "_registry.json")


class DocumentInfo(BaseModel):
    """Schema for document metadata."""

    doc_id: str
    filename: str
    file_type: str
    file_size: int
    num_chunks: int
    uploaded_at: str
    status: str


def _load_registry() -> dict:
    """Load document registry from disk."""
    if os.path.exists(REGISTRY_PATH):
        with open(REGISTRY_PATH, "r") as f:
            return json.load(f)
    return {}


def _save_registry(registry: dict) -> None:
    """Persist document registry to disk."""
    with open(REGISTRY_PATH, "w") as f:
        json.dump(registry, f, indent=2)


@router.post("/upload", response_model=List[DocumentInfo])
async def upload_documents(files: List[UploadFile] = File(...)):
    """
    Upload one or more documents (PDF, DOCX, TXT).
    Files are parsed, chunked, embedded, and stored in the vector database.
    """
    results: List[DocumentInfo] = []

    for file in files:
        # Validate file type
        ext = os.path.splitext(file.filename or "")[1].lower()
        if ext not in SUPPORTED_EXTENSIONS:
            raise HTTPException(
                status_code=400,
                detail=f"Unsupported file type '{ext}' for file '{file.filename}'. "
                f"Supported: {', '.join(SUPPORTED_EXTENSIONS)}",
            )

        doc_id = str(uuid.uuid4())
        save_path = os.path.join(settings.upload_dir, f"{doc_id}{ext}")

        try:
            # Save file to disk
            content = await file.read()
            with open(save_path, "wb") as f:
                f.write(content)

            # Process: parse → chunk → embed → store
            chunks = process_document(save_path, doc_id)
            add_documents(chunks)

            # Register document
            doc_info = DocumentInfo(
                doc_id=doc_id,
                filename=file.filename or "unknown",
                file_type=ext.lstrip(".").upper(),
                file_size=len(content),
                num_chunks=len(chunks),
                uploaded_at=datetime.utcnow().isoformat(),
                status="indexed",
            )

            registry = _load_registry()
            registry[doc_id] = doc_info.model_dump()
            _save_registry(registry)

            results.append(doc_info)

        except ValueError as e:
            # Clean up saved file on error
            if os.path.exists(save_path):
                os.remove(save_path)
            raise HTTPException(status_code=400, detail=str(e))
        except Exception as e:
            if os.path.exists(save_path):
                os.remove(save_path)
            raise HTTPException(
                status_code=500,
                detail=f"Error processing {file.filename}: {str(e)}",
            )

    return results


@router.get("", response_model=List[DocumentInfo])
async def list_documents():
    """List all uploaded and indexed documents."""
    registry = _load_registry()
    return [DocumentInfo(**info) for info in registry.values()]


@router.delete("/{doc_id}")
async def delete_document(doc_id: str):
    """Delete a document and remove its vectors from the store."""
    registry = _load_registry()

    if doc_id not in registry:
        raise HTTPException(status_code=404, detail="Document not found")

    # Remove vectors
    chunks_removed = delete_by_doc_id(doc_id)

    # Remove file from disk
    doc_info = registry[doc_id]
    ext = f".{doc_info['file_type'].lower()}"
    file_path = os.path.join(settings.upload_dir, f"{doc_id}{ext}")
    if os.path.exists(file_path):
        os.remove(file_path)

    # Remove from registry
    del registry[doc_id]
    _save_registry(registry)

    return {
        "message": f"Document '{doc_info['filename']}' deleted successfully",
        "chunks_removed": chunks_removed,
    }
