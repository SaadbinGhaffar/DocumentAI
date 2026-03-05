import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  GraduationCap,
  Loader2,
  AlertCircle,
  RotateCcw,
  CheckCircle2,
  XCircle,
  BookOpen,
  HelpCircle,
} from "lucide-react";
import { getDocuments, generateStudyMaterials } from "../api/client";
import type {
  DocumentInfo,
  StudyMaterials,
  Flashcard,
  QuizQuestion,
} from "../types";
import "./StudyAssistantPage.css";

const StudyAssistantPage: React.FC = () => {
  const [documents, setDocuments] = useState<DocumentInfo[]>([]);
  const [selectedDoc, setSelectedDoc] = useState("");
  const [materials, setMaterials] = useState<StudyMaterials | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"summary" | "flashcards" | "quiz">(
    "summary",
  );
  const [flippedCards, setFlippedCards] = useState<Set<number>>(new Set());
  const [quizAnswers, setQuizAnswers] = useState<Record<number, string>>({});
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    getDocuments()
      .then(setDocuments)
      .catch(() => {});
  }, []);

  const handleGenerate = async () => {
    if (!selectedDoc) return;
    setLoading(true);
    setError(null);
    setMaterials(null);
    setFlippedCards(new Set());
    setQuizAnswers({});
    setShowResults(false);
    try {
      const result = await generateStudyMaterials(selectedDoc);
      setMaterials(result.data || null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Generation failed");
    } finally {
      setLoading(false);
    }
  };

  const toggleFlip = (id: number) => {
    setFlippedCards((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const quizScore = materials?.quiz_questions
    ? materials.quiz_questions.filter(
        (q) => quizAnswers[q.id] === q.correct_answer,
      ).length
    : 0;

  return (
    <div className="study-page">
      <div className="page-container">
        <motion.div
          className="page-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="header-icon-wrap gradient-purple">
            <GraduationCap size={24} />
          </div>
          <div>
            <h1>AI Study Assistant</h1>
            <p>
              Generate flashcards, quiz questions & study summaries from any
              document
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
            onClick={handleGenerate}
            disabled={!selectedDoc || loading}
          >
            {loading ? (
              <Loader2 size={18} className="spin" />
            ) : (
              <GraduationCap size={18} />
            )}
            {loading ? "Generating..." : "Generate"}
          </button>
        </motion.div>

        {error && (
          <div className="error-banner">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        <AnimatePresence>
          {materials && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {/* Tabs */}
              <div className="tabs-bar">
                {(["summary", "flashcards", "quiz"] as const).map((tab) => (
                  <button
                    key={tab}
                    className={`tab-btn ${activeTab === tab ? "active" : ""}`}
                    onClick={() => setActiveTab(tab)}
                  >
                    {tab === "summary" && <BookOpen size={15} />}
                    {tab === "flashcards" && <RotateCcw size={15} />}
                    {tab === "quiz" && <HelpCircle size={15} />}
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </button>
                ))}
              </div>

              {/* Summary Tab */}
              {activeTab === "summary" && materials.study_summary && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="study-summary glass-panel"
                >
                  <h2>{materials.study_summary.title}</h2>
                  <span
                    className={`difficulty-badge diff-${materials.study_summary.difficulty_level}`}
                  >
                    {materials.study_summary.difficulty_level}
                  </span>
                  <p className="overview-text">
                    {materials.study_summary.overview}
                  </p>
                  <h4>Key Concepts</h4>
                  <ul className="concepts-list">
                    {(materials.study_summary.key_concepts || []).map(
                      (c, i) => (
                        <li key={i}>{c}</li>
                      ),
                    )}
                  </ul>
                  <h4>Key Takeaways</h4>
                  <ul className="takeaways-list">
                    {(materials.key_takeaways || []).map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </motion.div>
              )}

              {/* Flashcards Tab */}
              {activeTab === "flashcards" && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flashcards-grid"
                >
                  {(materials.flashcards || []).map((card: Flashcard) => (
                    <motion.div
                      key={card.id}
                      className={`flashcard ${flippedCards.has(card.id) ? "flipped" : ""}`}
                      onClick={() => toggleFlip(card.id)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className="flashcard-inner">
                        <div className="flashcard-front glass-panel">
                          <span className="fc-category">{card.category}</span>
                          <p>{card.front}</p>
                          <span className="fc-hint">Click to flip</span>
                        </div>
                        <div className="flashcard-back glass-panel">
                          <p>{card.back}</p>
                          <span className="fc-hint">Click to flip back</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              )}

              {/* Quiz Tab */}
              {activeTab === "quiz" && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="quiz-section"
                >
                  {(materials.quiz_questions || []).map(
                    (q: QuizQuestion, qi: number) => (
                      <motion.div
                        key={q.id}
                        className="quiz-card glass-panel"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: qi * 0.05 }}
                      >
                        <div className="quiz-q">
                          <span className="q-num">Q{qi + 1}</span>
                          <p>{q.question}</p>
                        </div>
                        <div className="quiz-options">
                          {(q.options || []).map((opt, oi) => {
                            const letter = String.fromCharCode(65 + oi);
                            const isSelected = quizAnswers[q.id] === letter;
                            const isCorrect =
                              showResults && letter === q.correct_answer;
                            const isWrong =
                              showResults &&
                              isSelected &&
                              letter !== q.correct_answer;
                            return (
                              <button
                                key={oi}
                                className={`quiz-option ${isSelected ? "selected" : ""} ${isCorrect ? "correct" : ""} ${isWrong ? "wrong" : ""}`}
                                onClick={() =>
                                  !showResults &&
                                  setQuizAnswers((prev) => ({
                                    ...prev,
                                    [q.id]: letter,
                                  }))
                                }
                                disabled={showResults}
                              >
                                {isCorrect && <CheckCircle2 size={14} />}
                                {isWrong && <XCircle size={14} />}
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {showResults && quizAnswers[q.id] && (
                          <div className="quiz-explanation">
                            <strong>Explanation:</strong> {q.explanation}
                          </div>
                        )}
                      </motion.div>
                    ),
                  )}
                  <div className="quiz-actions">
                    {!showResults ? (
                      <button
                        className="btn-primary"
                        onClick={() => setShowResults(true)}
                        disabled={Object.keys(quizAnswers).length === 0}
                      >
                        Submit Quiz
                      </button>
                    ) : (
                      <div className="quiz-score glass-panel">
                        <span className="score-text">
                          Score: {quizScore}/
                          {materials.quiz_questions?.length || 0}
                        </span>
                        <button
                          className="btn-secondary"
                          onClick={() => {
                            setQuizAnswers({});
                            setShowResults(false);
                          }}
                        >
                          <RotateCcw size={15} /> Retry
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default StudyAssistantPage;
