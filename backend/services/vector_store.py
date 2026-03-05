"""
Vector store service.
Manages ChromaDB collection with HuggingFace embeddings for document storage and retrieval.
"""

from typing import List, Optional

from langchain_chroma import Chroma
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_core.documents import Document

from config import settings

# Module-level singleton
_vector_store: Optional[Chroma] = None


def get_embeddings() -> HuggingFaceEmbeddings:
    """Create HuggingFace embeddings instance (free, runs locally)."""
    return HuggingFaceEmbeddings(
        model_name=settings.embedding_model,
    )


def get_vector_store() -> Chroma:
    """Get or create the ChromaDB vector store singleton."""
    global _vector_store
    if _vector_store is None:
        _vector_store = Chroma(
            collection_name="documind_collection",
            embedding_function=get_embeddings(),
            persist_directory=settings.chroma_persist_dir,
        )
    return _vector_store


def add_documents(documents: List[Document]) -> List[str]:
    """
    Add document chunks to the vector store.
    Returns the list of IDs assigned by ChromaDB.
    """
    store = get_vector_store()
    ids = store.add_documents(documents)
    return ids


def delete_by_doc_id(doc_id: str) -> int:
    """
    Remove all chunks belonging to a specific document.
    Returns the number of chunks removed.
    """
    store = get_vector_store()
    results = store.get(where={"doc_id": doc_id})
    if results and results["ids"]:
        store.delete(ids=results["ids"])
        return len(results["ids"])
    return 0


def similarity_search(query: str, k: int = 4) -> List[Document]:
    """
    Perform similarity search and return top-k relevant chunks.
    """
    store = get_vector_store()
    return store.similarity_search(query, k=k)


def get_retriever(k: int = None):
    """
    Return a LangChain retriever backed by the vector store.
    """
    store = get_vector_store()
    return store.as_retriever(
        search_type="similarity",
        search_kwargs={"k": k or settings.retriever_k},
    )
