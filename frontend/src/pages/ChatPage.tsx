import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Sparkles, Trash2, MessageSquare } from "lucide-react";
import ChatMessageComponent from "../components/ChatMessage";
import { queryDocuments, clearChatHistory } from "../api/client";
import type { ChatMessage } from "../types";
import "./ChatPage.css";

const ChatPage: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const question = input.trim();
    if (!question || loading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: question,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const result = await queryDocuments(question);

      const aiMsg: ChatMessage = {
        id: result.query_id,
        role: "assistant",
        content: result.answer,
        sources: result.sources,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error ? err.message : "Something went wrong";
      const aiMsg: ChatMessage = {
        id: `error-${Date.now()}`,
        role: "assistant",
        content: `⚠️ Error: ${errorMsg}. Make sure the backend is running and you have uploaded some documents.`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleClear = async () => {
    setMessages([]);
    try {
      await clearChatHistory();
    } catch {
      // silent
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="chat-page">
      <div className="page-container chat-container">
        {/* Header */}
        <div className="chat-header">
          <div>
            <h1>
              <Sparkles size={24} className="header-icon" />
              Ask DocuMind AI
            </h1>
            <p>Ask questions about your uploaded documents</p>
          </div>
          {messages.length > 0 && (
            <button className="btn-secondary" onClick={handleClear}>
              <Trash2 size={15} />
              Clear Chat
            </button>
          )}
        </div>

        {/* Messages */}
        <div className="chat-messages">
          {messages.length === 0 && (
            <div className="chat-empty">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="chat-empty-content"
              >
                <div className="chat-empty-icon">
                  <MessageSquare size={40} />
                </div>
                <h3>Start a Conversation</h3>
                <p>
                  Upload documents first, then ask any question about their
                  content. DocuMind AI will find the answers and cite its
                  sources.
                </p>
                <div className="suggestion-chips">
                  {[
                    "What are the key findings?",
                    "Summarize the main points",
                    "What are the recommendations?",
                  ].map((s) => (
                    <button
                      key={s}
                      className="suggestion-chip"
                      onClick={() => setInput(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </motion.div>
            </div>
          )}

          <AnimatePresence>
            {messages.map((msg) => (
              <ChatMessageComponent key={msg.id} message={msg} />
            ))}
          </AnimatePresence>

          {loading && (
            <motion.div
              className="chat-message ai"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div
                className="message-avatar"
                style={{
                  background:
                    "linear-gradient(135deg, var(--primary-500), var(--primary-700))",
                  color: "white",
                }}
              >
                <Sparkles size={20} />
              </div>
              <div className="message-body">
                <div className="typing-indicator">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <form className="chat-input-bar glass-panel" onSubmit={handleSubmit}>
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question about your documents..."
            rows={1}
            disabled={loading}
            className="chat-textarea"
          />
          <button
            type="submit"
            className="chat-send-btn"
            disabled={!input.trim() || loading}
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatPage;
