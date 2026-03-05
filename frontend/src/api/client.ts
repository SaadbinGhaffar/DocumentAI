/**
 * API client for DocuMind AI backend.
 * All HTTP requests to the FastAPI backend go through here.
 */

import axios from "axios";
import type { AxiosInstance } from "axios";
import type {
  DocumentInfo,
  QueryResponse,
  ChatHistoryItem,
  IntelligenceResponse,
  DocumentAnalysis,
  ActionItemsResult,
  SentimentResult,
  ContractResult,
  StudyMaterials,
  ConflictResult,
} from "../types";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000, // 2 min for large uploads + LLM calls
  headers: {
    Accept: "application/json",
  },
});

// ── Documents ──────────────────────────────────────────

export async function uploadDocuments(files: File[]): Promise<DocumentInfo[]> {
  const formData = new FormData();
  files.forEach((file) => formData.append("files", file));

  const response = await api.post<DocumentInfo[]>(
    "/api/documents/upload",
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
    },
  );
  return response.data;
}

export async function getDocuments(): Promise<DocumentInfo[]> {
  const response = await api.get<DocumentInfo[]>("/api/documents");
  return response.data;
}

export async function deleteDocument(docId: string): Promise<void> {
  await api.delete(`/api/documents/${docId}`);
}

// ── Chat / RAG ─────────────────────────────────────────

export async function queryDocuments(question: string): Promise<QueryResponse> {
  const response = await api.post<QueryResponse>("/api/chat/query", {
    question,
  });
  return response.data;
}

export async function getChatHistory(): Promise<ChatHistoryItem[]> {
  const response = await api.get<ChatHistoryItem[]>("/api/chat/history");
  return response.data;
}

export async function clearChatHistory(): Promise<void> {
  await api.delete("/api/chat/history");
}

// ── AI Intelligence ────────────────────────────────────

export async function analyzeDocument(
  docId: string,
): Promise<IntelligenceResponse<DocumentAnalysis>> {
  const response = await api.post(`/api/intelligence/analyze/${docId}`);
  return response.data;
}

export async function extractActionItems(
  docId: string,
): Promise<IntelligenceResponse<ActionItemsResult>> {
  const response = await api.post(`/api/intelligence/action-items/${docId}`);
  return response.data;
}

export async function analyzeSentiment(
  docId: string,
): Promise<IntelligenceResponse<SentimentResult>> {
  const response = await api.post(`/api/intelligence/sentiment/${docId}`);
  return response.data;
}

export async function analyzeContract(
  docId: string,
): Promise<IntelligenceResponse<ContractResult>> {
  const response = await api.post(`/api/intelligence/contract/${docId}`);
  return response.data;
}

export async function generateStudyMaterials(
  docId: string,
): Promise<IntelligenceResponse<StudyMaterials>> {
  const response = await api.post(`/api/intelligence/study/${docId}`);
  return response.data;
}

export async function detectConflicts(
  docIds: string[],
): Promise<IntelligenceResponse<ConflictResult>> {
  const response = await api.post("/api/intelligence/conflicts", {
    doc_ids: docIds,
  });
  return response.data;
}

// ── Health ─────────────────────────────────────────────

export async function healthCheck(): Promise<boolean> {
  try {
    await api.get("/api/health");
    return true;
  } catch {
    return false;
  }
}

export default api;
