import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Brain,
  Upload,
  MessageSquare,
  Shield,
  Zap,
  FileSearch,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import "./LandingPage.css";

const features = [
  {
    icon: Upload,
    title: "Multi-Format Upload",
    description:
      "Upload PDF, DOCX, and TXT files. Our AI processes and indexes them instantly.",
    color: "#818cf8",
  },
  {
    icon: Brain,
    title: "AI-Powered Analysis",
    description:
      "LangChain + OpenAI RAG pipeline delivers accurate, context-aware answers.",
    color: "#34d399",
  },
  {
    icon: FileSearch,
    title: "Source Citations",
    description:
      "Every answer references the exact document chunks it was derived from.",
    color: "#fbbf24",
  },
  {
    icon: Zap,
    title: "Lightning Fast",
    description:
      "ChromaDB vector search finds relevant content in milliseconds.",
    color: "#f472b6",
  },
  {
    icon: Shield,
    title: "Grounded Answers",
    description:
      "AI only answers from your documents — no hallucinated information.",
    color: "#60a5fa",
  },
  {
    icon: MessageSquare,
    title: "Natural Language",
    description:
      "Ask questions the way you naturally would — the AI understands context.",
    color: "#a78bfa",
  },
];

const techStack = [
  { name: "React", label: "Frontend" },
  { name: "TypeScript", label: "Type Safety" },
  { name: "FastAPI", label: "Backend" },
  { name: "LangChain", label: "AI Framework" },
  { name: "ChromaDB", label: "Vector Store" },
  { name: "OpenAI", label: "LLM" },
];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

const LandingPage: React.FC = () => {
  return (
    <div className="landing-page">
      {/* Hero */}
      <section className="hero">
        <motion.div
          className="hero-content"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.6,
            ease: [0.25, 0.46, 0.45, 0.94] as const,
          }}
        >
          <div className="hero-badge">
            <Sparkles size={14} />
            <span>Powered by RAG + LangChain</span>
          </div>

          <h1 className="hero-title">
            <span className="hero-gradient">Intelligent</span> Document
            <br />
            Q&A Platform
          </h1>

          <p className="hero-subtitle">
            Upload your documents and ask questions in natural language. Get
            AI-powered answers grounded in your content — with source citations
            you can verify.
          </p>

          <div className="hero-actions">
            <Link to="/upload" className="btn-primary hero-btn">
              <Upload size={18} />
              Upload Documents
            </Link>
            <Link to="/chat" className="btn-secondary hero-btn">
              <MessageSquare size={18} />
              Start Asking
              <ArrowRight size={16} />
            </Link>
          </div>
        </motion.div>

        <motion.div
          className="hero-visual"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <div className="hero-card glass-panel">
            <div className="hero-card-header">
              <div
                className="hero-card-dot"
                style={{ background: "#ef4444" }}
              />
              <div
                className="hero-card-dot"
                style={{ background: "#fbbf24" }}
              />
              <div
                className="hero-card-dot"
                style={{ background: "#22c55e" }}
              />
            </div>
            <div className="hero-card-body">
              <div className="mock-message user-mock">
                <span>What are the key findings in the Q3 report?</span>
              </div>
              <div className="mock-message ai-mock">
                <div className="ai-mock-header">
                  <Brain size={14} />
                  <span>DocuMind AI</span>
                </div>
                <span>
                  Based on the Q3 report, the key findings include: revenue
                  growth of 23% YoY, expansion into 3 new markets, and a 15%
                  reduction in operational costs through AI automation...
                </span>
                <div className="mock-sources">
                  <span className="badge badge-primary">📄 Q3_Report.pdf</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section className="features-section">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2>Built for Real-World Document Intelligence</h2>
          <p>
            Everything you need to unlock knowledge from your document library
          </p>
        </motion.div>

        <motion.div
          className="features-grid"
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
        >
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                className="feature-card glass-panel"
                variants={item}
              >
                <div
                  className="feature-icon"
                  style={{
                    color: feature.color,
                    background: `${feature.color}15`,
                  }}
                >
                  <Icon size={22} />
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      {/* Tech Stack */}
      <section className="tech-section">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2>Modern Tech Stack</h2>
          <p>
            Built with industry-leading technologies for performance and
            reliability
          </p>
        </motion.div>

        <motion.div
          className="tech-grid"
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
        >
          {techStack.map((tech) => (
            <motion.div
              key={tech.name}
              className="tech-item glass-panel"
              variants={item}
            >
              <span className="tech-name">{tech.name}</span>
              <span className="tech-label">{tech.label}</span>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <motion.div
          className="cta-content glass-panel"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2>Ready to unlock your document intelligence?</h2>
          <p>
            Start by uploading your first document and experience AI-powered
            Q&A.
          </p>
          <Link to="/upload" className="btn-primary hero-btn">
            <Upload size={18} />
            Get Started Now
            <ArrowRight size={16} />
          </Link>
        </motion.div>
      </section>
    </div>
  );
};

export default LandingPage;
