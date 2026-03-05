import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FolderOpen, RefreshCw, FileText } from "lucide-react";
import DocumentCard from "../components/DocumentCard";
import { getDocuments, deleteDocument } from "../api/client";
import type { DocumentInfo } from "../types";
import "./DocumentsPage.css";

const DocumentsPage: React.FC = () => {
  const [documents, setDocuments] = useState<DocumentInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchDocs = async () => {
    setLoading(true);
    try {
      const docs = await getDocuments();
      setDocuments(docs);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, []);

  const handleDelete = async (docId: string) => {
    setDeleting(docId);
    try {
      await deleteDocument(docId);
      setDocuments((prev) => prev.filter((d) => d.doc_id !== docId));
    } catch {
      // silent
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="page-container">
      <motion.div
        className="page-header docs-header"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <h1>
            <FolderOpen size={24} className="header-icon" />
            Document Library
          </h1>
          <p>Manage your uploaded documents and their indexed status</p>
        </div>
        <button
          className="btn-secondary"
          onClick={fetchDocs}
          disabled={loading}
        >
          <RefreshCw size={15} className={loading ? "spinning" : ""} />
          Refresh
        </button>
      </motion.div>

      {loading ? (
        <div className="docs-loading">
          <div className="spinner spinner-lg" />
          <p>Loading documents...</p>
        </div>
      ) : documents.length === 0 ? (
        <div className="empty-state">
          <FileText size={56} />
          <h3>No documents yet</h3>
          <p>Upload your first document to get started with AI-powered Q&A.</p>
        </div>
      ) : (
        <div className="docs-grid">
          <AnimatePresence>
            {documents.map((doc, idx) => (
              <DocumentCard
                key={doc.doc_id}
                document={doc}
                onDelete={handleDelete}
                index={idx}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {deleting && (
        <div className="docs-deleting-overlay">
          <div className="spinner" />
          <span>Deleting...</span>
        </div>
      )}
    </div>
  );
};

export default DocumentsPage;
