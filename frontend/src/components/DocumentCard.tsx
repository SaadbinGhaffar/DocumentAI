import React from "react";
import { motion } from "framer-motion";
import { FileText, Trash2, Clock, Layers, HardDrive } from "lucide-react";
import type { DocumentInfo } from "../types";
import "./DocumentCard.css";

interface DocumentCardProps {
  document: DocumentInfo;
  onDelete: (docId: string) => void;
  index: number;
}

const fileTypeIcons: Record<string, string> = {
  PDF: "📄",
  DOCX: "📝",
  TXT: "📃",
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const DocumentCard: React.FC<DocumentCardProps> = ({
  document,
  onDelete,
  index,
}) => {
  return (
    <motion.div
      className="doc-card glass-panel"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      whileHover={{ y: -4, boxShadow: "0 12px 40px rgba(0,0,0,0.4)" }}
      layout
    >
      <div className="doc-card-header">
        <span className="doc-icon">
          {fileTypeIcons[document.file_type] || "📄"}
        </span>
        <span
          className={`badge badge-${document.status === "indexed" ? "success" : "warning"}`}
        >
          {document.status}
        </span>
      </div>

      <h3 className="doc-name" title={document.filename}>
        {document.filename}
      </h3>

      <div className="doc-meta">
        <div className="meta-item">
          <FileText size={13} />
          <span>{document.file_type}</span>
        </div>
        <div className="meta-item">
          <HardDrive size={13} />
          <span>{formatFileSize(document.file_size)}</span>
        </div>
        <div className="meta-item">
          <Layers size={13} />
          <span>{document.num_chunks} chunks</span>
        </div>
        <div className="meta-item">
          <Clock size={13} />
          <span>{formatDate(document.uploaded_at)}</span>
        </div>
      </div>

      <div className="doc-card-actions">
        <button
          className="btn-danger"
          onClick={() => onDelete(document.doc_id)}
          title="Delete document"
        >
          <Trash2 size={14} />
          <span>Delete</span>
        </button>
      </div>
    </motion.div>
  );
};

export default DocumentCard;
