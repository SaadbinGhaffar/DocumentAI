import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileWarning,
  Loader2,
  AlertCircle,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Ban,
  CheckCircle2,
} from "lucide-react";
import { getDocuments, analyzeContract } from "../api/client";
import type { DocumentInfo, ContractResult, ContractClause } from "../types";
import "./ContractAnalyzerPage.css";

const riskColors: Record<string, string> = {
  critical: "#ef4444",
  high: "#f59e0b",
  medium: "#6366f1",
  low: "#10b981",
};

const clauseTypeIcons: Record<string, React.ReactNode> = {
  risk: <ShieldAlert size={16} />,
  obligation: <AlertTriangle size={16} />,
  right: <ShieldCheck size={16} />,
  termination: <Ban size={16} />,
  penalty: <AlertCircle size={16} />,
};

const ContractAnalyzerPage: React.FC = () => {
  const [documents, setDocuments] = useState<DocumentInfo[]>([]);
  const [selectedDoc, setSelectedDoc] = useState("");
  const [result, setResult] = useState<ContractResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getDocuments()
      .then(setDocuments)
      .catch(() => {});
  }, []);

  const handleAnalyze = async () => {
    if (!selectedDoc) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await analyzeContract(selectedDoc);
      setResult(res.data || null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  const riskLevel = result?.document_assessment?.overall_risk_level || "low";

  return (
    <div className="contract-page">
      <div className="page-container">
        <motion.div
          className="page-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="header-icon-wrap gradient-red">
            <FileWarning size={24} />
          </div>
          <div>
            <h1>Contract & Clause Analyzer</h1>
            <p>
              Identify risks, obligations, and termination terms in legal
              documents
            </p>
          </div>
        </motion.div>

        <motion.div
          className="doc-selector glass-panel"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          <select
            value={selectedDoc}
            onChange={(e) => setSelectedDoc(e.target.value)}
            className="doc-select"
          >
            <option value="">Select a document...</option>
            {documents.map((doc) => (
              <option key={doc.doc_id} value={doc.doc_id}>
                {doc.filename}
              </option>
            ))}
          </select>
          <button
            className="btn-primary"
            onClick={handleAnalyze}
            disabled={!selectedDoc || loading}
          >
            {loading ? (
              <Loader2 size={18} className="spin" />
            ) : (
              <FileWarning size={18} />
            )}
            {loading ? "Analyzing..." : "Analyze"}
          </button>
        </motion.div>

        {error && (
          <div className="error-banner">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {/* Risk Overview */}
              <div className="risk-overview glass-panel">
                <div className="risk-meter">
                  <div className={`risk-circle risk-${riskLevel}`}>
                    <span className="risk-label">
                      {riskLevel.toUpperCase()}
                    </span>
                    <span className="risk-subtitle">Overall Risk</span>
                  </div>
                </div>
                <div className="risk-info">
                  <div className="risk-detail">
                    <span className="detail-label">Contract Type</span>
                    <span className="detail-value">
                      {result.document_assessment?.contract_type || "N/A"}
                    </span>
                  </div>
                  <div className="risk-detail">
                    <span className="detail-label">Parties</span>
                    <span className="detail-value">
                      {(
                        result.document_assessment?.parties_involved || []
                      ).join(", ") || "N/A"}
                    </span>
                  </div>
                  <div className="risk-detail">
                    <span className="detail-label">Effective Date</span>
                    <span className="detail-value">
                      {result.document_assessment?.effective_date || "N/A"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Red Flags */}
              {result.red_flags && result.red_flags.length > 0 && (
                <div className="red-flags glass-panel">
                  <h3>
                    <AlertTriangle size={18} className="text-red" /> Red Flags
                  </h3>
                  <div className="flags-list">
                    {result.red_flags.map((flag, i) => (
                      <motion.div
                        key={i}
                        className="flag-item"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                      >
                        <ShieldAlert size={14} className="text-red" />
                        <span>{flag}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {/* Clauses */}
              <div className="clauses-section">
                <h3>Detected Clauses ({(result.clauses || []).length})</h3>
                <div className="clauses-grid">
                  {(result.clauses || []).map(
                    (clause: ContractClause, i: number) => (
                      <motion.div
                        key={i}
                        className={`clause-card glass-panel`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.04 }}
                        style={{
                          borderLeft: `3px solid ${riskColors[clause.risk_level] || "#6366f1"}`,
                        }}
                      >
                        <div className="clause-header">
                          {clauseTypeIcons[clause.clause_type] || (
                            <CheckCircle2 size={16} />
                          )}
                          <span className="clause-title">{clause.title}</span>
                          <span
                            className="clause-risk-badge"
                            style={{
                              color: riskColors[clause.risk_level],
                              borderColor: riskColors[clause.risk_level],
                            }}
                          >
                            {clause.risk_level}
                          </span>
                        </div>
                        <p className="clause-desc">{clause.description}</p>
                        {clause.relevant_quote && (
                          <blockquote className="clause-quote">
                            "{clause.relevant_quote}"
                          </blockquote>
                        )}
                        <div className="clause-rec">
                          <strong>Recommendation:</strong>{" "}
                          {clause.recommendation}
                        </div>
                      </motion.div>
                    ),
                  )}
                </div>
              </div>

              {/* Missing Clauses */}
              {result.missing_clauses && result.missing_clauses.length > 0 && (
                <div className="missing-clauses glass-panel">
                  <h3>
                    <AlertCircle size={18} className="text-amber" /> Missing
                    Clauses
                  </h3>
                  <div className="missing-list">
                    {result.missing_clauses.map((clause, i) => (
                      <span key={i} className="missing-tag">
                        {clause}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Summary */}
              <div className="contract-summary glass-panel">
                <h3>Overall Assessment</h3>
                <p>{result.summary}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ContractAnalyzerPage;
