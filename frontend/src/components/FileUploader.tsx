import React, { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  FileText,
  X,
  CheckCircle,
  AlertCircle,
  Loader,
} from "lucide-react";
import { uploadDocuments } from "../api/client";
import type { DocumentInfo } from "../types";
import "./FileUploader.css";

interface FileUploaderProps {
  onUploadComplete: (docs: DocumentInfo[]) => void;
}

interface FileEntry {
  file: File;
  status: "pending" | "uploading" | "done" | "error";
  error?: string;
}

const ACCEPTED_TYPES: Record<string, string[]> = {
  "application/pdf": [".pdf"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [
    ".docx",
  ],
  "text/plain": [".txt"],
};

const FileUploader: React.FC<FileUploaderProps> = ({ onUploadComplete }) => {
  const [files, setFiles] = useState<FileEntry[]>([]);
  const [uploading, setUploading] = useState(false);

  const onDrop = useCallback((accepted: File[]) => {
    const newEntries = accepted.map((file) => ({
      file,
      status: "pending" as const,
    }));
    setFiles((prev) => [...prev, ...newEntries]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED_TYPES,
    multiple: true,
  });

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    const pendingFiles = files.filter((f) => f.status === "pending");
    if (pendingFiles.length === 0) return;

    setUploading(true);
    setFiles((prev) =>
      prev.map((f) =>
        f.status === "pending" ? { ...f, status: "uploading" } : f,
      ),
    );

    try {
      const docs = await uploadDocuments(pendingFiles.map((f) => f.file));
      setFiles((prev) =>
        prev.map((f) =>
          f.status === "uploading" ? { ...f, status: "done" } : f,
        ),
      );
      onUploadComplete(docs);
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "Upload failed";
      setFiles((prev) =>
        prev.map((f) =>
          f.status === "uploading"
            ? { ...f, status: "error", error: errorMsg }
            : f,
        ),
      );
    } finally {
      setUploading(false);
    }
  };

  const clearAll = () => setFiles([]);
  const pendingCount = files.filter((f) => f.status === "pending").length;

  return (
    <div className="file-uploader">
      <div
        {...getRootProps()}
        className={`dropzone glass-panel ${isDragActive ? "active" : ""}`}
      >
        <input {...getInputProps()} />
        <motion.div
          className="dropzone-content"
          animate={{ scale: isDragActive ? 1.02 : 1 }}
          transition={{ duration: 0.2 }}
        >
          <div className="dropzone-icon">
            <Upload size={32} />
          </div>
          <h3>
            {isDragActive
              ? "Drop your files here..."
              : "Drag & drop documents here"}
          </h3>
          <p>
            or <span className="dropzone-browse">browse files</span>
          </p>
          <div className="dropzone-formats">
            <span className="badge badge-primary">PDF</span>
            <span className="badge badge-primary">DOCX</span>
            <span className="badge badge-primary">TXT</span>
          </div>
        </motion.div>
      </div>

      <AnimatePresence>
        {files.length > 0 && (
          <motion.div
            className="file-list glass-panel"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
          >
            <div className="file-list-header">
              <h4>{files.length} file(s) selected</h4>
              <button
                className="btn-secondary"
                onClick={clearAll}
                style={{ padding: "6px 12px", fontSize: "0.8rem" }}
              >
                Clear All
              </button>
            </div>

            <div className="file-entries">
              {files.map((entry, idx) => (
                <motion.div
                  key={`${entry.file.name}-${idx}`}
                  className={`file-entry ${entry.status}`}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <FileText size={16} className="file-entry-icon" />
                  <div className="file-entry-info">
                    <span className="file-entry-name">{entry.file.name}</span>
                    <span className="file-entry-size">
                      {(entry.file.size / 1024).toFixed(1)} KB
                    </span>
                  </div>
                  <div className="file-entry-status">
                    {entry.status === "pending" && (
                      <button
                        className="file-remove"
                        onClick={() => removeFile(idx)}
                      >
                        <X size={14} />
                      </button>
                    )}
                    {entry.status === "uploading" && (
                      <Loader size={16} className="spinning" />
                    )}
                    {entry.status === "done" && (
                      <CheckCircle size={16} className="status-done" />
                    )}
                    {entry.status === "error" && (
                      <span title={entry.error ?? ""}>
                        <AlertCircle size={16} className="status-error" />
                      </span>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>

            {pendingCount > 0 && (
              <button
                className="btn-primary upload-btn"
                onClick={handleUpload}
                disabled={uploading}
              >
                {uploading ? (
                  <>
                    <Loader size={16} className="spinning" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Upload size={16} />
                    Upload {pendingCount} file(s)
                  </>
                )}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FileUploader;
