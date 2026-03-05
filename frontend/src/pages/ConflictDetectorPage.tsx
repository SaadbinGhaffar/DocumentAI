import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  GitCompareArrows,
  Loader2,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
} from "lucide-react";
import { getDocuments, detectConflicts } from "../api/client";
import type { DocumentInfo, ConflictResult, ConflictItem } from "../types";
import "./ConflictDetectorPage.css";

const severityColors: Record<string, string> = {
  critical: "#ef4444",
  major: "#f59e0b",
  minor: "#6366f1",
};

const ConflictDetectorPage: React.FC = () => {
  const [documents, setDocuments] = useState<DocumentInfo[]>([]);
  const [selectedDocs, setSelectedDocs] = useState<string[]>([]);
  const [result, setResult] = useState<ConflictResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getDocuments()
      .then(setDocuments)
      .catch(() => {});
  }, []);

  const toggleDoc = (docId: string) => {
    setSelectedDocs((prev) =>
      prev.includes(docId)
        ? prev.filter((d) => d !== docId)
        : prev.length < 4
          ? [...prev, docId]
          : prev,
    );
  };

  const handleDetect = async () => {
    if (selectedDocs.length < 2) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await detectConflicts(selectedDocs);
      setResult(res.data || null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Detection failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="conflict-page">
      <div className="page-container">
        <motion.div
          className="page-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="header-icon-wrap gradient-cyan">
            <GitCompareArrows size={24} />
          </div>
          <div>
            <h1>Multi-Doc Conflict Detector</h1>
            <p>Find contradictions & inconsistencies across your documents</p>
          </div>
        </motion.div>

        {/* Document Selection */}
        <motion.div
          className="doc-picker glass-panel"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          <h3>Select 2-4 Documents to Compare</h3>
          <div className="doc-chips">
            {documents.map((doc) => (
              <button
                key={doc.doc_id}
                className={`doc-chip ${selectedDocs.includes(doc.doc_id) ? "selected" : ""}`}
                onClick={() => toggleDoc(doc.doc_id)}
              >
                {doc.filename}
                {selectedDocs.includes(doc.doc_id) && (
                  <CheckCircle2 size={14} />
                )}
              </button>
            ))}
          </div>
          {documents.length === 0 && (
            <p className="empty-text">
              No documents uploaded yet. Upload documents first.
            </p>
          )}
          <button
            className="btn-primary"
            onClick={handleDetect}
            disabled={selectedDocs.length < 2 || loading}
            style={{ marginTop: "0.8rem" }}
          >
            {loading ? (
              <Loader2 size={18} className="spin" />
            ) : (
              <GitCompareArrows size={18} />
            )}
            {loading
              ? "Detecting..."
              : `Detect Conflicts (${selectedDocs.length} selected)`}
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
              {/* Overall Assessment */}
              <div className="assessment-card glass-panel">
                <div className="assessment-header">
                  <Info size={18} />
                  <h3>Overall Assessment</h3>
                  <span className="conflict-count-badge">
                    {result.total_conflicts}{" "}
                    {result.total_conflicts === 1 ? "conflict" : "conflicts"}{" "}
                    found
                  </span>
                </div>
                <p>{result.overall_assessment}</p>
                {result.reliability_recommendation && (
                  <div className="reliability-note">
                    <strong>Reliability:</strong>{" "}
                    {result.reliability_recommendation}
                  </div>
                )}
              </div>

              {/* Conflicts */}
              {result.conflicts && result.conflicts.length > 0 && (
                <div className="conflicts-section">
                  <h3>Detected Conflicts</h3>
                  {result.conflicts.map((conflict: ConflictItem, i: number) => (
                    <motion.div
                      key={conflict.id || i}
                      className="conflict-card glass-panel"
                      style={{
                        borderLeft: `3px solid ${severityColors[conflict.severity] || "#6366f1"}`,
                      }}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06 }}
                    >
                      <div className="conflict-header">
                        <AlertTriangle
                          size={16}
                          style={{ color: severityColors[conflict.severity] }}
                        />
                        <span className="conflict-type">
                          {conflict.type.replace(/_/g, " ")}
                        </span>
                        <span
                          className="severity-badge"
                          style={{
                            color: severityColors[conflict.severity],
                            borderColor: severityColors[conflict.severity],
                          }}
                        >
                          {conflict.severity}
                        </span>
                      </div>
                      <p className="conflict-desc">{conflict.description}</p>
                      <div className="conflict-comparison">
                        <div className="comp-side">
                          <span className="comp-label">Document 1</span>
                          <blockquote>
                            "{conflict.document_1?.quote}"
                          </blockquote>
                          <p className="comp-position">
                            {conflict.document_1?.position}
                          </p>
                        </div>
                        <div className="comp-divider">VS</div>
                        <div className="comp-side">
                          <span className="comp-label">Document 2</span>
                          <blockquote>
                            "{conflict.document_2?.quote}"
                          </blockquote>
                          <p className="comp-position">
                            {conflict.document_2?.position}
                          </p>
                        </div>
                      </div>
                      <div className="conflict-rec">
                        <strong>Recommendation:</strong>{" "}
                        {conflict.recommendation}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* Agreements */}
              {result.agreements && result.agreements.length > 0 && (
                <div className="agreements-card glass-panel">
                  <h3>
                    <CheckCircle2 size={18} className="text-green" /> Points of
                    Agreement
                  </h3>
                  <div className="agreement-tags">
                    {result.agreements.map((a, i) => (
                      <span key={i} className="agreement-tag">
                        {a}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ConflictDetectorPage;
