import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  MessageSquare,
  Upload,
  FolderOpen,
  Home,
  Brain,
  Sparkles,
  Search,
  ListChecks,
  FileWarning,
  GraduationCap,
  GitCompareArrows,
} from "lucide-react";
import "./Sidebar.css";

const mainNavItems = [
  { path: "/", label: "Home", icon: Home },
  { path: "/chat", label: "Ask AI", icon: MessageSquare },
  { path: "/upload", label: "Upload", icon: Upload },
  { path: "/documents", label: "Documents", icon: FolderOpen },
];

const aiToolItems = [
  { path: "/analyze", label: "Analyzer", icon: Search },
  { path: "/action-items", label: "Action Items", icon: ListChecks },
  { path: "/contracts", label: "Contracts", icon: FileWarning },
  { path: "/study", label: "Study AI", icon: GraduationCap },
  { path: "/conflicts", label: "Conflicts", icon: GitCompareArrows },
];

const Sidebar: React.FC = () => {
  const location = useLocation();

  const renderNavItem = (item: {
    path: string;
    label: string;
    icon: React.ComponentType<{ size?: number; className?: string }>;
  }) => {
    const Icon = item.icon;
    const isActive = location.pathname === item.path;
    return (
      <NavLink
        key={item.path}
        to={item.path}
        className={`nav-item ${isActive ? "active" : ""}`}
      >
        {isActive && (
          <motion.div
            className="nav-active-bg"
            layoutId="activeNav"
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
          />
        )}
        <Icon size={20} className="nav-icon" />
        <span className="nav-label">{item.label}</span>
      </NavLink>
    );
  };

  return (
    <aside className="sidebar glass-panel">
      <div className="sidebar-header">
        <motion.div
          className="sidebar-logo"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <div className="logo-icon">
            <Brain size={24} />
            <Sparkles size={12} className="logo-sparkle" />
          </div>
          <div className="logo-text">
            <span className="logo-name">DocuMind</span>
            <span className="logo-badge">AI</span>
          </div>
        </motion.div>
      </div>

      <nav className="sidebar-nav">
        {mainNavItems.map(renderNavItem)}

        <div className="nav-section-divider">
          <span className="nav-section-label">AI Tools</span>
        </div>

        {aiToolItems.map(renderNavItem)}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-footer-info">
          <span className="footer-label">Powered by</span>
          <span className="footer-tech">LangChain + Groq</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
