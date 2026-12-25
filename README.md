# Varun Mithra A — AI Engineer Portfolio

A fast, zero-build-dependency static portfolio website showcasing **Varun Mithra A**'s AI Engineering experience, production metrics, interactive system architecture blueprint, and personal public GitHub projects.

## Featured Personal Projects
- **KnowledgeVault MCP** — SQLite FTS5 / BM25 Model Context Protocol server (`10` tools, `5` resources/templates, `4` prompts, `stdio` + Streamable HTTP).
- **Multimodal AI Orchestration Platform** — FastAPI + ChromaDB RAG + concurrent OpenAI/Anthropic/Gemini SSE streaming with JWT auth & Redis rate limiting.
- **PulseRAG** — Autonomous Agentic RAG platform with LangGraph CRAG, live-stream recency-decay scoring, and dual-tier cognitive memory.
- **RAG-based Doc Intelligence System** — FastAPI + FAISS `IndexFlatIP` grounded Q&A with pluggable embeddings, LRU cache, and 16 Q&A evaluation suite.

## Run Locally

```powershell
# Using Python (from this directory)
python -m http.server 4173
```

Then open `http://localhost:4173`.

*(Or simply double-click `index.html` — all assets, fonts fallback cleanly, and interactions work standalone.)*

## Deploy (Free & Instant)
- **GitHub Pages**: Push this folder to a repo (e.g., `Varunmithraa.github.io`), go to **Settings → Pages**, deploy from `main` `/ (root)`.
- **Vercel / Netlify**: Drag-and-drop this folder or connect the repo — no build step required.

## Structure
```text
varun-portfolio/
├── index.html                        # Semantic HTML + native <dialog> modals
├── css/styles.css                    # Adaptive light/dark tokens + scroll-driven motion
├── js/data.js                        # Resume, experience, skills & project case studies
├── js/main.js                        # Filters, modals, scrollspy, theme toggle & Ctrl+K palette
└── assets/Varun_Mithra_A_Resume.pdf  # Bundled downloadable resume PDF
```
