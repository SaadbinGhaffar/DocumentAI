/**
 * TypeScript interfaces for the DocuMind AI application.
 */

export interface DocumentInfo {
  doc_id: string;
  filename: string;
  file_type: string;
  file_size: number;
  num_chunks: number;
  uploaded_at: string;
  status: string;
}

export interface SourceInfo {
  document: string;
  chunk_index: number;
  content_preview: string;
}

export interface QueryResponse {
  answer: string;
  sources: SourceInfo[];
  query_id: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: SourceInfo[];
  timestamp: Date;
}

export interface ChatHistoryItem {
  query_id: string;
  question: string;
  answer: string;
  sources: SourceInfo[];
  timestamp: string;
}

export interface UploadProgress {
  file: File;
  progress: number;
  status: "pending" | "uploading" | "done" | "error";
  error?: string;
}

export interface Toast {
  id: string;
  type: "success" | "error" | "info";
  message: string;
}

// ── AI Intelligence Types ──────────────────────────────

export interface KeyEntities {
  people: string[];
  organizations: string[];
  locations: string[];
  dates: string[];
  monetary_values: string[];
}

export interface DocumentAnalysis {
  summary: string;
  key_entities: KeyEntities;
  key_findings: string[];
  document_type: string;
  language: string;
}

export interface ActionItem {
  task: string;
  assignee: string;
  deadline: string;
  priority: "critical" | "high" | "medium" | "low";
  category: string;
  status: string;
}

export interface ActionItemsResult {
  action_items: ActionItem[];
  total_items: number;
  summary: string;
}

export interface SentimentScore {
  label: "positive" | "negative" | "neutral" | "mixed";
  score: number;
  explanation: string;
}

export interface ToneInfo {
  formality: string;
  urgency: string;
  confidence_level: string;
}

export interface EmotionDetected {
  emotion: string;
  intensity: "strong" | "moderate" | "mild";
  evidence: string;
}

export interface WritingStyle {
  type: string;
  readability: string;
  target_audience: string;
}

export interface SentimentResult {
  overall_sentiment: SentimentScore;
  tone: ToneInfo;
  emotions_detected: EmotionDetected[];
  writing_style: WritingStyle;
  key_phrases_by_sentiment: {
    positive: string[];
    negative: string[];
    neutral: string[];
  };
}

export interface ContractAssessment {
  is_contract: boolean;
  contract_type: string;
  parties_involved: string[];
  effective_date: string;
  overall_risk_level: "low" | "medium" | "high" | "critical";
}

export interface ContractClause {
  clause_type: string;
  title: string;
  description: string;
  risk_level: "low" | "medium" | "high" | "critical";
  relevant_quote: string;
  recommendation: string;
}

export interface ContractResult {
  document_assessment: ContractAssessment;
  clauses: ContractClause[];
  red_flags: string[];
  missing_clauses: string[];
  summary: string;
}

export interface Flashcard {
  id: number;
  front: string;
  back: string;
  category: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correct_answer: string;
  explanation: string;
}

export interface StudySummary {
  title: string;
  overview: string;
  key_concepts: string[];
  difficulty_level: "beginner" | "intermediate" | "advanced";
}

export interface StudyMaterials {
  study_summary: StudySummary;
  flashcards: Flashcard[];
  quiz_questions: QuizQuestion[];
  key_takeaways: string[];
}

export interface ConflictItem {
  id: number;
  type: "contradiction" | "inconsistency" | "discrepancy" | "outdated_info";
  severity: "critical" | "major" | "minor";
  description: string;
  document_1: {
    doc_ref: string;
    quote: string;
    position: string;
  };
  document_2: {
    doc_ref: string;
    quote: string;
    position: string;
  };
  recommendation: string;
}

export interface ConflictResult {
  conflicts: ConflictItem[];
  agreements: string[];
  total_conflicts: number;
  overall_assessment: string;
  reliability_recommendation: string;
}

// ── API Response Wrappers ──────────────────────────────

export interface IntelligenceResponse<T> {
  status: string;
  doc_id?: string;
  doc_ids?: string[];
  analysis?: T;
  data?: T;
}
