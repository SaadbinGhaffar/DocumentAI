import React, { useState } from "react";
import { motion } from "framer-motion";
import { Upload, CheckCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import FileUploader from "../components/FileUploader";
import type { DocumentInfo } from "../types";
import "./UploadPage.css";

const UploadPage: React.FC = () => {
  const [uploadedDocs, setUploadedDocs] = useState<DocumentInfo[]>([]);
  const navigate = useNavigate();

  const handleUploadComplete = (docs: DocumentInfo[]) => {
    setUploadedDocs((prev) => [...prev, ...docs]);
  };

  return (
    <div className="page-container">
      <motion.div
        className="page-header"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1>
          <Upload size={24} className="header-icon" />
          Upload Documents
        </h1>
        <p>
          Upload PDF, DOCX, or TXT files to build your knowledge base. Files are
          automatically parsed, chunked, and indexed for AI-powered Q&A.
        </p>
      </motion.div>

      <FileUploader onUploadComplete={handleUploadComplete} />

      {uploadedDocs.length > 0 && (
        <motion.div
          className="upload-success glass-panel"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <CheckCircle size={24} className="success-icon" />
          <div>
            <h3>{uploadedDocs.length} document(s) uploaded & indexed</h3>
            <p>
              Your documents are ready! You can now ask questions about their
              content.
            </p>
          </div>
          <div className="upload-success-actions">
            <button className="btn-primary" onClick={() => navigate("/chat")}>
              Start Asking →
            </button>
            <button
              className="btn-secondary"
              onClick={() => navigate("/documents")}
            >
              View Library
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default UploadPage;
