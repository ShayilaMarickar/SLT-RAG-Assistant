# 🤖 SLT RAG Assistant

A Retrieval-Augmented Generation (RAG) chatbot built for **SLT Mobitel**, Sri Lanka's national telecommunications provider. The system scrapes SLT's public website, indexes the content into a FAISS vector database, and uses a local **LLaMA 3.2** model (via Ollama) to answer user questions — grounded entirely in real SLT data.

---

## 📁 Project Structure

```
RAG/
├── slt_rag_app/                  # Python backend
│   ├── faiss_index/              # Persisted FAISS vector index (auto-generated)
│   ├── chroma_db/                # ChromaDB storage (optional fallback)
│   ├── venv/                     # Python virtual environment
│   ├── .env                      # Environment variables (OpenAI key, etc.)
│   ├── .gitignore
│   ├── backend.py                # FastAPI REST API server
│   ├── rag.ipynb                 # Jupyter Notebook — scraping, indexing & RAG pipeline
│   └── requirements.txt          # Python dependencies
│
├── slt-frontend/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx               # Main chat UI component
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   └── eslint.config.js
│
├── package.json
├── README.md
└── simple_sum.py
```

---

## ⚙️ Prerequisites

Before running the project, ensure the following are installed on your machine:

| Tool | Version | Purpose |
|------|---------|---------|
| Python | 3.11+ | Backend & notebook |
| Node.js | 18+ | Frontend |
| npm | 9+ | Frontend package manager |
| [Ollama](https://ollama.com) | Latest | Local LLM runtime |
| Git | Any | Cloning the repo |
| Jupyter | Any | Running the notebook |

---

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/<your-username>/RAG.git
cd RAG
```

---

### 2. Set Up the Python Backend

#### a) Create and activate a virtual environment

```bash
cd slt_rag_app

# Windows
python -m venv venv
venv\Scripts\activate

# macOS / Linux
python3 -m venv venv
source venv/bin/activate
```

#### b) Install Python dependencies

```bash
pip install -r requirements.txt
```

If `requirements.txt` is not present, install manually:

```bash
pip install fastapi uvicorn python-dotenv requests beautifulsoup4 \
    langchain langchain-core langchain-community langchain-text-splitters \
    langchain-huggingface langchain-ollama langchain-classic \
    faiss-cpu sentence-transformers filelock
```

#### c) Set up the `.env` file

Create a `.env` file inside `slt_rag_app/`:

```env
OPENAI_API_KEY=your_openai_key_here
```

> **Note:** The OpenAI key is loaded in the notebook but the RAG pipeline itself uses local models (Ollama + HuggingFace). You can leave this blank if you don't intend to use OpenAI features.

#### d) Pull the LLaMA 3.2 model via Ollama

```bash
ollama pull llama3.2
```

> Make sure the Ollama desktop app (or daemon) is running before starting the backend.

---

### 3. Run the Jupyter Notebook (`rag.ipynb`)

This notebook performs **web scraping**, **text chunking**, and **FAISS index creation**. Run it once before starting the backend.

```bash
cd slt_rag_app
jupyter notebook rag.ipynb
```

Run all cells in order:

| Cell | Description |
|------|-------------|
| **Imports** | Loads environment variables |
| **Scraping** | Scrapes 8 SLT web pages |
| **Text Splitting** | Splits content into 500-char chunks with 50-char overlap |
| **Vector Database** | Creates and saves FAISS index using `all-MiniLM-L6-v2` embeddings |
| **RAG Chain** | Builds the RetrievalQA chain with LLaMA 3.2 |
| **Testing** | Runs two test queries against the RAG pipeline |

After running, a `faiss_index/` folder will be created inside `slt_rag_app/`.

---

### 4. Start the FastAPI Backend (`backend.py`)

```bash
cd slt_rag_app
uvicorn backend:app --reload
```

The API will be available at: `http://127.0.0.1:8000`

**Endpoints:**

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | Health check — returns API status and RAG availability |
| `POST` | `/ask` | Accepts `{ "question": "..." }` and returns an answer with sources |

---

### 5. Start the React Frontend

```bash
cd slt-frontend
npm install
npm run dev
```

The frontend will be available at: `http://localhost:5173`

---

## 📦 Full Dependency Reference

### Python (`requirements.txt`)

```
fastapi
uvicorn
python-dotenv
requests
beautifulsoup4
langchain
langchain-core
langchain-community
langchain-text-splitters
langchain-huggingface
langchain-ollama
langchain-classic
faiss-cpu
sentence-transformers
filelock
jupyter
notebook
```

### Node.js (`slt-frontend/package.json`)

```
react
react-dom
axios
vite
@vitejs/plugin-react
eslint
```

Install with:
```bash
cd slt-frontend && npm install
```

---

## 🏗️ Architecture Overview

```
User (Browser)
     │
     ▼
React Frontend (Vite — localhost:5173)
     │  POST /ask { question }
     ▼
FastAPI Backend (Uvicorn — localhost:8000)
     │
     ├─ FAISS Vector Store (faiss_index/)
     │       └─ HuggingFace Embeddings (all-MiniLM-L6-v2)
     │
     └─ LLaMA 3.2 via Ollama
            └─ RetrievalQA Chain (LangChain)
```

**Data flow:**
1. User asks a question in the React chat UI
2. Frontend sends a POST request to `/ask`
3. Backend embeds the question and retrieves top-3 relevant chunks from FAISS
4. Retrieved context + question are sent to LLaMA 3.2
5. LLaMA generates a grounded answer
6. Answer + source URLs are returned and displayed in the chat

---

## ✅ Proof of Success

The following screenshots demonstrate the SLT RAG Assistant working correctly, answering questions about SLT's services using scraped and indexed content.

### Screenshot 1 — Chat Interface & Initial Queries

![SLT Assistant Chat](screenshots/Screenshot1.png)

The assistant correctly identifies SLT as a Sri Lankan telco offering broadband, mobile, TV, telephone, and business solutions. It honestly reports when context is insufficient (e.g., "what does SLT stand for"), demonstrating faithful RAG behaviour rather than hallucination.

---

### Screenshot 2 — Detailed Service Queries

![SLT Services Detail](screenshots/Screenshot2.png)

The assistant provides a comprehensive breakdown of SLT's service categories — including fixed broadband (FTTx up to 1 Gbps), Wi-Fi, mobile (SLTMobitel), IT services (SD-WAN, IP VPN), cloud (Oracle, Microsoft 365), cybersecurity (Virus Guards), and automation (RPA) — all grounded in the scraped SLT website content.

---

## 🔧 Troubleshooting

| Issue | Fix |
|-------|-----|
| `faiss_index not found` | Run all cells in `rag.ipynb` first to generate the index |
| `Connection refused on port 8000` | Ensure `uvicorn backend:app --reload` is running |
| `Ollama model not found` | Run `ollama pull llama3.2` and ensure Ollama is running |
| `CORS error in browser` | The backend has `allow_origins=["*"]` — check uvicorn is on port 8000 |
| `langchain_classic not found` | Run `pip install langchain-classic` inside the venv |
| Poor RAG answers | Re-run the scraping cells in the notebook; SLT pages may have changed |

---

## 👨‍💻 Author

**Shayila Marickar**  
AI/ML Intern — SLT Mobitel  
[Portfolio](https://shayilamarickar.github.io/My-Portfolio/)

---

## 📄 License

This project is for internal use at SLT Mobitel. All scraped content belongs to [SLT Mobitel](https://www.slt.lk/).