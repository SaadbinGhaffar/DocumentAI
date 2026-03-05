import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Users,
  Building2,
  MapPin,
  Calendar,
  DollarSign,
  Lightbulb,
  FileText,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { getDocuments, analyzeDocument } from "../api/client";
import type { DocumentInfo, DocumentAnalysis } from "../types";
import "./SmartAnalyzerPage.css";

const SmartAnalyzerPage: React.FC = () => {
  const [documents, setDocuments] = useState<DocumentInfo[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<string>("");
  const [analysis, setAnalysis] = useState<DocumentAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    "overview" | "entities" | "findings"
  >("overview");

  useEffect(() => {
    getDocuments()
      .then(setDocuments)
      .catch(() => {});
  }, []);

  const handleAnalyze = async () => {
    if (!selectedDoc) return;
    setLoading(true);
    setError(null);
    setAnalysis(null);
    try {
      const result = await analyzeDocument(selectedDoc);
      setAnalysis(result.analysis || null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="analyzer-page">
      <div className="page-container">
        {/* Header */}
        <motion.div
          className="page-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="header-icon-wrap gradient-blue">
            <Search size={24} />
          </div>
          <div>
            <h1>Smart Document Analyzer</h1>
            <p>
              Auto-extract key entities, dates, monetary values, people &
              organizations
            </p>
          </div>
        </motion.div>

        {/* Doc Selector */}
        <motion.div
          className="doc-selector glass-panel"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <select
            value={selectedDoc}
            onChange={(e) => setSelectedDoc(e.target.value)}
            className="doc-select"
          >
            <option value="">Select a document to analyze...</option>
            {documents.map((doc) => (
              <option key={doc.doc_id} value={doc.doc_id}>
                {doc.filename} ({doc.file_type})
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
              <Search size={18} />
            )}
            {loading ? "Analyzing..." : "Analyze"}
          </button>
        </motion.div>

        {/* Error */}
        {error && (
          <motion.div
            className="error-banner"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <AlertCircle size={18} />
            {error}
          </motion.div>
        )}

        {/* Results */}
        <AnimatePresence>
          {analysis && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="analysis-results"
            >
              {/* Summary Card */}
              <div className="summary-card glass-panel">
                <div className="summary-header">
                  <FileText size={20} />
                  <span className="doc-type-badge">
                    {analysis.document_type}
                  </span>
                  <span className="lang-badge">{analysis.language}</span>
                </div>
                <p className="summary-text">{analysis.summary}</p>
              </div>

              {/* Tabs */}
              <div className="tabs-bar">
                {(["overview", "entities", "findings"] as const).map((tab) => (
                  <button
                    key={tab}
                    className={`tab-btn ${activeTab === tab ? "active" : ""}`}
                    onClick={() => setActiveTab(tab)}
                  >
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              <AnimatePresence mode="wait">
                {activeTab === "overview" && (
                  <motion.div
                    key="overview"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="entity-grid"
                  >
                    <EntityCard
                      icon={<Users size={20} />}
                      label="People"
                      items={analysis.key_entities?.people || []}
                      color="blue"
                    />
                    <EntityCard
                      icon={<Building2 size={20} />}
                      label="Organizations"
                      items={analysis.key_entities?.organizations || []}
                      color="purple"
                    />
                    <EntityCard
                      icon={<MapPin size={20} />}
                      label="Locations"
                      items={analysis.key_entities?.locations || []}
                      color="green"
                    />
                    <EntityCard
                      icon={<Calendar size={20} />}
                      label="Dates"
                      items={analysis.key_entities?.dates || []}
                      color="amber"
                    />
                    <EntityCard
                      icon={<DollarSign size={20} />}
                      label="Monetary Values"
                      items={analysis.key_entities?.monetary_values || []}
                      color="emerald"
                    />
                  </motion.div>
                )}

                {activeTab === "entities" && (
                  <motion.div
                    key="entities"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="entities-detail glass-panel"
                  >
                    {Object.entries(analysis.key_entities || {}).map(
                      ([key, vals]) => (
                        <div key={key} className="entity-section">
                          <h4>{key.replace(/_/g, " ").toUpperCase()}</h4>
                          <div className="entity-tags">
                            {(vals as string[]).length > 0 ? (
                              (vals as string[]).map((v, i) => (
                                <span key={i} className="entity-tag">
                                  {v}
                                </span>
                              ))
                            ) : (
                              <span className="empty-text">None found</span>
                            )}
                          </div>
                        </div>
                      ),
                    )}
                  </motion.div>
                )}

                {activeTab === "findings" && (
                  <motion.div
                    key="findings"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="findings-list"
                  >
                    {(analysis.key_findings || []).map((finding, i) => (
                      <motion.div
                        key={i}
                        className="finding-card glass-panel"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.08 }}
                      >
                        <Lightbulb size={18} className="finding-icon" />
                        <p>{finding}</p>
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

// ── Entity Card Component ──────────────────────────────

interface EntityCardProps {
  icon: React.ReactNode;
  label: string;
  items: string[];
  color: string;
}

const EntityCard: React.FC<EntityCardProps> = ({
  icon,
  label,
  items,
  color,
}) => (
  <div className={`entity-card glass-panel border-${color}`}>
    <div className={`entity-card-header color-${color}`}>
      {icon}
      <span className="entity-label">{label}</span>
      <span className="entity-count">{items.length}</span>
    </div>
    <div className="entity-items">
      {items.length > 0 ? (
        items.map((item, i) => (
          <span key={i} className="entity-item">
            {item}
          </span>
        ))
      ) : (
        <span className="empty-text">None detected</span>
      )}
    </div>
  </div>
);

export default SmartAnalyzerPage;
