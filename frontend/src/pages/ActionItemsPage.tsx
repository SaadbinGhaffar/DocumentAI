import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ListChecks,
  Loader2,
  AlertCircle,
  Clock,
  User,
  Flag,
  ChevronRight,
} from "lucide-react";
import { getDocuments, extractActionItems } from "../api/client";
import type { DocumentInfo, ActionItem } from "../types";
import "./ActionItemsPage.css";

const priorityColors: Record<string, string> = {
  critical: "#ef4444",
  high: "#f59e0b",
  medium: "#6366f1",
  low: "#10b981",
};

const ActionItemsPage: React.FC = () => {
  const [documents, setDocuments] = useState<DocumentInfo[]>([]);
  const [selectedDoc, setSelectedDoc] = useState("");
  const [items, setItems] = useState<ActionItem[]>([]);
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getDocuments()
      .then(setDocuments)
      .catch(() => {});
  }, []);

  const handleExtract = async () => {
    if (!selectedDoc) return;
    setLoading(true);
    setError(null);
    setItems([]);
    try {
      const result = await extractActionItems(selectedDoc);
      const data = result.data;
      if (data) {
        setItems(data.action_items || []);
        setSummary(data.summary || "");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Extraction failed");
    } finally {
      setLoading(false);
    }
  };

  const groupedByPriority = items.reduce<Record<string, ActionItem[]>>(
    (acc, item) => {
      const p = item.priority || "medium";
      if (!acc[p]) acc[p] = [];
      acc[p].push(item);
      return acc;
    },
    {},
  );

  return (
    <div className="action-items-page">
      <div className="page-container">
        <motion.div
          className="page-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="header-icon-wrap gradient-green">
            <ListChecks size={24} />
          </div>
          <div>
            <h1>AI Action Item Extractor</h1>
            <p>
              Find tasks, deadlines & responsibilities buried in your documents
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
            onClick={handleExtract}
            disabled={!selectedDoc || loading}
          >
            {loading ? (
              <Loader2 size={18} className="spin" />
            ) : (
              <ListChecks size={18} />
            )}
            {loading ? "Extracting..." : "Extract"}
          </button>
        </motion.div>

        {error && (
          <div className="error-banner">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {summary && !loading && (
          <motion.div
            className="summary-card glass-panel"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <p className="summary-text">{summary}</p>
            <span className="total-badge">
              {items.length} action items found
            </span>
          </motion.div>
        )}

        <AnimatePresence>
          {items.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="action-items-board"
            >
              {["critical", "high", "medium", "low"].map((priority) =>
                groupedByPriority[priority] &&
                groupedByPriority[priority].length > 0 ? (
                  <div key={priority} className="priority-column">
                    <div
                      className="priority-header"
                      style={{ borderColor: priorityColors[priority] }}
                    >
                      <Flag
                        size={16}
                        style={{ color: priorityColors[priority] }}
                      />
                      <span style={{ color: priorityColors[priority] }}>
                        {priority.charAt(0).toUpperCase() + priority.slice(1)}
                      </span>
                      <span className="priority-count">
                        {groupedByPriority[priority].length}
                      </span>
                    </div>
                    {groupedByPriority[priority].map((item, i) => (
                      <motion.div
                        key={i}
                        className="action-card glass-panel"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                      >
                        <div className="action-task">
                          <ChevronRight
                            size={14}
                            style={{ color: priorityColors[priority] }}
                          />
                          <span>{item.task}</span>
                        </div>
                        <div className="action-meta">
                          <span className="meta-item">
                            <User size={13} /> {item.assignee}
                          </span>
                          <span className="meta-item">
                            <Clock size={13} /> {item.deadline}
                          </span>
                        </div>
                        <span className="category-tag">{item.category}</span>
                      </motion.div>
                    ))}
                  </div>
                ) : null,
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ActionItemsPage;
