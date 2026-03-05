"""
Document processing service.
Handles parsing PDF, DOCX, and TXT files, then splitting into chunks.
"""

import os
from typing import List

from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.documents import Document

from config import settings


def parse_pdf(file_path: str) -> str:
    """Extract text from a PDF file."""
    from pypdf import PdfReader

    reader = PdfReader(file_path)
    text_parts: list[str] = []
    for page in reader.pages:
        page_text = page.extract_text()
        if page_text:
            text_parts.append(page_text)
    return "\n\n".join(text_parts)


def parse_docx(file_path: str) -> str:
    """Extract text from a DOCX file."""
    from docx import Document as DocxDocument

    doc = DocxDocument(file_path)
    return "\n\n".join(para.text for para in doc.paragraphs if para.text.strip())


def parse_txt(file_path: str) -> str:
    """Read plain text file."""
    with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
        return f.read()


PARSERS = {
    ".pdf": parse_pdf,
    ".docx": parse_docx,
    ".txt": parse_txt,
}

SUPPORTED_EXTENSIONS = set(PARSERS.keys())


def extract_text(file_path: str) -> str:
    """
    Extract raw text from a supported file.
    Raises ValueError for unsupported file types.
    """
    ext = os.path.splitext(file_path)[1].lower()
    parser = PARSERS.get(ext)
    if parser is None:
        raise ValueError(
            f"Unsupported file type: {ext}. Supported: {', '.join(SUPPORTED_EXTENSIONS)}"
        )
    return parser(file_path)


def chunk_text(
    text: str,
    source: str,
    doc_id: str,
) -> List[Document]:
    """
    Split raw text into overlapping chunks using LangChain splitter.
    Each chunk carries metadata for traceability.
    """
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=settings.chunk_size,
        chunk_overlap=settings.chunk_overlap,
        length_function=len,
        separators=["\n\n", "\n", ". ", " ", ""],
    )
    chunks = splitter.split_text(text)
    return [
        Document(
            page_content=chunk,
            metadata={
                "source": source,
                "doc_id": doc_id,
                "chunk_index": idx,
            },
        )
        for idx, chunk in enumerate(chunks)
    ]


def process_document(file_path: str, doc_id: str) -> List[Document]:
    """
    End-to-end: parse file → extract text → split into chunks.
    Returns list of LangChain Document objects ready for embedding.
    """
    filename = os.path.basename(file_path)
    raw_text = extract_text(file_path)
    if not raw_text.strip():
        raise ValueError(f"No text could be extracted from {filename}")
    return chunk_text(raw_text, source=filename, doc_id=doc_id)
