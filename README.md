# DocuMind AI — Intelligent Document Q&A Platform

A production-grade **Retrieval Augmented Generation (RAG)** application that lets users upload documents (PDF, DOCX, TXT) and ask natural-language questions answered by AI — with source citations grounded in the actual document content.

![DocuMind AI](https://img.shields.io/badge/DocuMind-AI-6366f1?style=for-the-badge&logo=brain&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?style=flat-square&logo=fastapi)
![LangChain](https://img.shields.io/badge/LangChain-0.3-1C3C3C?style=flat-square)
![ChromaDB](https://img.shields.io/badge/ChromaDB-Vector_Store-FF6F00?style=flat-square)

---

## 🧠 Problem Statement

Professionals, researchers, and teams spend **hours searching through documents** for specific information. DocuMind AI solves this by:

- Accepting bulk document uploads (PDF, DOCX, TXT)
- Automatically chunking, embedding, and indexing them into a vector store
- Letting users ask questions in natural language
- Returning AI-generated answers **grounded in the uploaded documents** with verifiable source citations

---

## 🏗️ Architecture

```
┌─────────────────────┐     ┌──────────────────────────────────────┐
│                     │     │           FastAPI Backend             │
│   React + TS        │────▶│                                      │
│   (Vite)            │     │  ┌────────────┐  ┌────────────────┐  │
│                     │◀────│  │ Document   │  │  RAG Chain     │  │
│  • Landing Page     │     │  │ Processor  │  │  (LangChain)   │  │
│  • Upload Page      │     │  │ (PDF/DOCX/ │  │                │  │
│  • Chat Interface   │     │  │  TXT)      │  │  ChatOpenAI +  │  │
│  • Document Library │     │  └─────┬──────┘  │  RetrievalQA   │  │
│                     │     │        │         └───────┬────────┘  │
└─────────────────────┘     │        ▼                 │           │
                            │  ┌─────────────┐        │           │
                            │  │  ChromaDB   │◀───────┘           │
                            │  │  (Vectors)  │                    │
                            │  └─────────────┘                    │
                            └──────────────────────────────────────┘
```

---

## ✨ Key Features

| Feature                | Description                                                           |
| ---------------------- | --------------------------------------------------------------------- |
| 📄 Multi-Format Upload | Upload PDF, DOCX, and TXT files with drag-and-drop                    |
| 🧠 RAG-Powered Q&A     | LangChain RetrievalQA chain with OpenAI GPT for accurate answers      |
| 📍 Source Citations    | Every answer references the exact document chunks it was derived from |
| ⚡ Vector Search       | ChromaDB provides millisecond similarity search across embeddings     |
| 🛡️ Grounded Answers    | Custom prompt ensures AI only answers from your documents             |
| 💬 Chat History        | Persistent conversation tracking with query history                   |
| 📚 Document Library    | Manage uploaded documents with metadata and delete capabilities       |
| 🎨 Premium Dark UI     | Modern glassmorphism design with animations and responsive layout     |

---

## 🛠️ Tech Stack

### Frontend

- **React 18** + **TypeScript** — Type-safe UI components
- **Vite** — Lightning-fast dev server and build
- **React Router** — Client-side routing
- **Framer Motion** — Smooth animations
- **Axios** — API communication
- **React Dropzone** — Drag-and-drop file uploads
- **React Markdown** — Render AI responses with formatting
- **Lucide React** — Beautiful icon set

### Backend

- **FastAPI** — High-performance Python API framework
- **LangChain** — AI/LLM framework for RAG pipeline
- **ChromaDB** — Vector database for document embeddings
- **OpenAI** — GPT-3.5/4 for generation, text-embedding-3-small for embeddings
- **PyPDF** — PDF text extraction
- **python-docx** — DOCX text extraction

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **Python** ≥ 3.10
- **OpenAI API Key** ([Get one here](https://platform.openai.com/api-keys))

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/documind-ai.git
cd documind-ai
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux

pip install -r requirements.txt
```

Create a `.env` file:

```env
OPENAI_API_KEY=sk-your-real-api-key-here
```

Start the backend:

```bash
uvicorn main:app --reload --port 8000
```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### 4. Open in Browser

Navigate to **http://localhost:5173** and start uploading documents!

---

## 📁 Project Structure

```
├── backend/
│   ├── main.py                     # FastAPI entry point
│   ├── config.py                   # Settings (env vars, paths)
│   ├── requirements.txt            # Python dependencies
│   ├── .env                        # API keys (gitignored)
│   ├── routers/
│   │   ├── documents.py            # Upload, list, delete endpoints
│   │   └── chat.py                 # RAG query and history endpoints
│   └── services/
│       ├── document_processor.py   # Parse PDF/DOCX/TXT → chunks
│       ├── vector_store.py         # ChromaDB operations
│       └── rag_chain.py            # LangChain RetrievalQA chain
│
├── frontend/
│   ├── index.html                  # HTML shell with SEO meta tags
│   ├── src/
│   │   ├── main.tsx                # React entry point
│   │   ├── App.tsx                 # App shell with routes
│   │   ├── index.css               # Global design system
│   │   ├── api/client.ts           # Typed Axios API client
│   │   ├── types/index.ts          # TypeScript interfaces
│   │   ├── components/
│   │   │   ├── Sidebar.tsx         # Navigation sidebar
│   │   │   ├── ChatMessage.tsx     # Chat message bubble
│   │   │   ├── DocumentCard.tsx    # Document metadata card
│   │   │   └── FileUploader.tsx    # Drag-and-drop uploader
│   │   └── pages/
│   │       ├── LandingPage.tsx     # Hero + features showcase
│   │       ├── ChatPage.tsx        # AI Q&A chat interface
│   │       ├── UploadPage.tsx      # Document upload page
│   │       └── DocumentsPage.tsx   # Document library
```

---

## 🔒 API Endpoints

| Method   | Endpoint                  | Description                |
| -------- | ------------------------- | -------------------------- |
| `POST`   | `/api/documents/upload`   | Upload and index documents |
| `GET`    | `/api/documents`          | List all indexed documents |
| `DELETE` | `/api/documents/{doc_id}` | Delete a document          |
| `POST`   | `/api/chat/query`         | Ask a question (RAG)       |
| `GET`    | `/api/chat/history`       | Get chat history           |
| `DELETE` | `/api/chat/history`       | Clear chat history         |
| `GET`    | `/api/health`             | Health check               |

---

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

---

**Built with ❤️ using React, TypeScript, FastAPI, LangChain, and ChromaDB**
#   D o c u m e n t A I  
 