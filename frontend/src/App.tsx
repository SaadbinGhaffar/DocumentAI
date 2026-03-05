import { Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import LandingPage from "./pages/LandingPage";
import ChatPage from "./pages/ChatPage";
import UploadPage from "./pages/UploadPage";
import DocumentsPage from "./pages/DocumentsPage";
import SmartAnalyzerPage from "./pages/SmartAnalyzerPage";
import ActionItemsPage from "./pages/ActionItemsPage";
import ContractAnalyzerPage from "./pages/ContractAnalyzerPage";
import StudyAssistantPage from "./pages/StudyAssistantPage";
import ConflictDetectorPage from "./pages/ConflictDetectorPage";

function App() {
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/upload" element={<UploadPage />} />
          <Route path="/documents" element={<DocumentsPage />} />
          <Route path="/analyze" element={<SmartAnalyzerPage />} />
          <Route path="/action-items" element={<ActionItemsPage />} />
          <Route path="/contracts" element={<ContractAnalyzerPage />} />
          <Route path="/study" element={<StudyAssistantPage />} />
          <Route path="/conflicts" element={<ConflictDetectorPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
