import React from "react";
import ReactMarkdown from "react-markdown";
import { motion } from "framer-motion";
import { Bot, User, FileText, ChevronDown, ChevronUp } from "lucide-react";
import type { ChatMessage as ChatMessageType } from "../types";
import "./ChatMessage.css";

interface ChatMessageProps {
  message: ChatMessageType;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const [sourcesOpen, setSourcesOpen] = React.useState(false);
  const isAI = message.role === "assistant";

  return (
    <motion.div
      className={`chat-message ${isAI ? "ai" : "user"}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="message-avatar">
        {isAI ? <Bot size={20} /> : <User size={20} />}
      </div>

      <div className="message-body">
        <div className="message-header">
          <span className="message-role">{isAI ? "DocuMind AI" : "You"}</span>
          <span className="message-time">
            {message.timestamp.toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </div>

        <div className="message-content">
          {isAI ? (
            <ReactMarkdown>{message.content}</ReactMarkdown>
          ) : (
            <p>{message.content}</p>
          )}
        </div>

        {isAI && message.sources && message.sources.length > 0 && (
          <div className="message-sources">
            <button
              className="sources-toggle"
              onClick={() => setSourcesOpen(!sourcesOpen)}
            >
              <FileText size={14} />
              <span>{message.sources.length} source(s) cited</span>
              {sourcesOpen ? (
                <ChevronUp size={14} />
              ) : (
                <ChevronDown size={14} />
              )}
            </button>

            {sourcesOpen && (
              <motion.div
                className="sources-list"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                transition={{ duration: 0.2 }}
              >
                {message.sources.map((source, idx) => (
                  <div key={idx} className="source-item">
                    <div className="source-header">
                      <FileText size={12} />
                      <span className="source-name">{source.document}</span>
                      <span className="badge badge-primary">
                        Chunk {source.chunk_index + 1}
                      </span>
                    </div>
                    <p className="source-preview">{source.content_preview}</p>
                  </div>
                ))}
              </motion.div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default ChatMessage;
