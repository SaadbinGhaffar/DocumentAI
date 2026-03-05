"""
RAG chain service.
Builds a LangChain LCEL chain with Groq LLM for grounded, cited answers.
"""

from typing import Dict, Any, List

from langchain_groq import ChatGroq
from langchain_core.prompts import PromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnablePassthrough
from langchain_core.documents import Document

from config import settings
from services.vector_store import get_retriever


# Custom prompt that instructs the LLM to ground answers in context
RAG_PROMPT_TEMPLATE = """You are DocuMind AI, an intelligent document analysis assistant.
Use the following pieces of context retrieved from the user's uploaded documents to answer the question.
If the context does not contain enough information to answer, say so clearly — do not make things up.
Always cite which document(s) your answer is based on.

Context:
{context}

Question: {question}

Provide a comprehensive, well-structured answer based on the context above. Include specific references to the source documents when possible."""

RAG_PROMPT = PromptTemplate(
    template=RAG_PROMPT_TEMPLATE,
    input_variables=["context", "question"],
)


def get_llm() -> ChatGroq:
    """Create the Groq LLM instance."""
    return ChatGroq(
        model=settings.llm_model,
        api_key=settings.groq_api_key,
        temperature=0.2,
    )


def _format_docs(docs: List[Document]) -> str:
    """Format retrieved documents into a single context string."""
    return "\n\n".join(doc.page_content for doc in docs)


def query_documents(question: str) -> Dict[str, Any]:
    """
    Run a RAG query: retrieve relevant chunks, generate answer.
    Returns dict with 'answer' and 'sources'.
    """
    retriever = get_retriever()
    llm = get_llm()

    # Build LCEL chain
    chain = (
        {"context": retriever | _format_docs, "question": RunnablePassthrough()}
        | RAG_PROMPT
        | llm
        | StrOutputParser()
    )

    # Get the answer
    answer = chain.invoke(question)

    # Get source documents separately for citations
    source_docs = retriever.invoke(question)

    # Extract source information
    sources = []
    seen = set()
    for doc in source_docs:
        source_name = doc.metadata.get("source", "Unknown")
        chunk_idx = doc.metadata.get("chunk_index", 0)
        key = f"{source_name}_{chunk_idx}"
        if key not in seen:
            seen.add(key)
            sources.append(
                {
                    "document": source_name,
                    "chunk_index": chunk_idx,
                    "content_preview": doc.page_content[:200] + "..."
                    if len(doc.page_content) > 200
                    else doc.page_content,
                }
            )

    return {
        "answer": answer,
        "sources": sources,
    }
