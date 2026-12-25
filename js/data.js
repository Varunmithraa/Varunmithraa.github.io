// Single source of truth for Varun Mithra A's AI Engineer Portfolio.
// Strictly personal public projects and verified resume data (no assessment/hackathon repos).

window.PORTFOLIO_DATA = {
  profile: {
    name: "Varun Mithra A",
    role: "AI Engineer",
    headline: "Building production multi-agent systems, RAG pipelines, and real-time LLM APIs.",
    location: "Hyderabad, India",
    email: "varunmithra2034@gmail.com",
    phone: "+91 8919063535",
    phoneRaw: "8919063535",
    github: "https://github.com/Varunmithraa",
    linkedin: "https://www.linkedin.com/in/varun-mithra-a-5887ba27b/",
    resumePdf: "assets/Varun_Mithra_A_Resume.pdf",
  },

  consoleTabs: [
    {
      id: "mcp",
      label: "MCP Server",
      title: "knowledgevault-mcp · stdio + HTTP",
      language: "json",
      badge: "10 Tools · 5 Resources · 4 Prompts",
      code: `{
  "server": "KnowledgeVault MCP",
  "transport": ["stdio", "streamable-http"],
  "storage": "SQLite WAL + FTS5 (BM25 5x/3x/1x)",
  "primitives": {
    "tools": ["search_notes", "find_related_notes", "capture_adr", "...+7"],
    "resources": ["vault://notes/index", "vault://notes/{note_id}"],
    "prompts": ["synthesize_topic", "audit_knowledge_base"]
  },
  "security": "Sandboxed root · stderr-only logs · ToolAnnotations"
}`,
    },
    {
      id: "pulserag",
      label: "PulseRAG",
      title: "langgraph · crag · cognitive memory",
      language: "python",
      badge: "Agentic RAG · Time-Decay",
      code: `# Hybrid recency-decay scoring + CRAG gate
score = alpha * cosine_sim + (1 - alpha) * exp(-lam * delta_t)

graph = StateGraph(AgentState)
graph.add_node("route_intent", intent_router)
graph.add_node("retrieve_live", stream_buffer.search)
graph.add_node("retrieve_kb", chroma.similarity_search)
graph.add_node("grade_docs", crag_relevance_evaluator)
graph.add_node("synthesize", gemini_sse_stream)`,
    },
    {
      id: "multimodal",
      label: "Multi-LLM",
      title: "multimodal-ai-platform · sse fan-out",
      language: "http",
      badge: "<300ms TTFT · 50k+ daily calls",
      code: `POST /query/stream HTTP/1.1
Authorization: Bearer <jwt_token>
Accept: text/event-stream

event: retrieval   data: {"chunks": 4, "store": "chromadb"}
event: token       data: {"provider": "openai",    "delta": "..."}
event: token       data: {"provider": "anthropic", "delta": "..."}
event: token       data: {"provider": "gemini",    "delta": "..."}
event: metrics     data: {"parallel_speedup": "2.7x", "limiter": "redis"}`,
    },
    {
      id: "docrag",
      label: "Doc Intel",
      title: "context-aware-doc-intellegence · eval",
      language: "python",
      badge: "FAISS IndexFlatIP · 16 Q&A Eval",
      code: `# Exact cosine similarity (L2-normalized) + LRU cache
if (hit := lru_cache.get(query_key)) is not None:
    return hit

vec = embed_texts([query], backend="all-MiniLM-L6-v2")
scores, indices = faiss_index.search(vec, top_k=3)
answer = generate_grounded(
    query=query,
    context=format_chunks(indices, scores),
    fallback="Not found in document"
)`,
    },
  ],

  projects: [
    {
      id: "knowledgevault-mcp",
      featured: true,
      order: 1,
      eyebrow: "MCP Server · Agent Memory",
      updated: "Dec 2026",
      title: "KnowledgeVault MCP",
      shortDesc:
        "Zero-infrastructure Model Context Protocol server giving AI agents persistent, searchable engineering memory powered by SQLite FTS5 with BM25 ranking.",
      categories: ["all", "agents"],
      metrics: [
        { value: "10", label: "MCP Tools" },
        { value: "5", label: "Resources & Templates" },
        { value: "4", label: "Workflow Prompts" },
      ],
      stack: ["Python 3.10+", "FastMCP", "SQLite FTS5", "BM25", "Pydantic", "Pytest"],
      github: "https://github.com/Varunmithraa/knowledgevault-mcp",
      overview:
        "Most starter MCP servers stop at toy calculator tools. KnowledgeVault MCP demonstrates production-grade protocol engineering across all three core MCP primitives, dual transports (local stdio + Streamable HTTP), security hardening, and end-to-end JSON-RPC testing — with zero external API keys or Docker required.",
      highlights: [
        "Exposes 10 structured Pydantic tools with explicit ToolAnnotations (read-only, idempotent, destructive) so MCP hosts can safely gate human-in-the-loop approvals.",
        "Weighted BM25 full-text search (title 5x, tags 3x, body 1x) synchronized via SQLite AFTER INSERT / UPDATE / DELETE triggers for zero index drift.",
        "Sandboxed Markdown/text importer rejecting absolute paths, traversal sequences, and symlinks outside the configured root using is_relative_to + SHA-256 deduplication.",
        "Strict stderr-only logging protects stdio JSON-RPC framing; WAL mode, busy_timeout, and RLock keep concurrent handlers thread-safe.",
        "Comprehensive unit and end-to-end ClientSession integration tests verifying tool annotations, resource URI templates, prompt rendering, and structured isError handling.",
      ],
      architecture: [
        { label: "MCP Host", sub: "Claude / Cursor / VS Code" },
        { label: "Transport", sub: "stdio · Streamable HTTP" },
        { label: "FastMCP Core", sub: "10 Tools · 5 Res · 4 Prompts" },
        { label: "Security Layer", sub: "Path Sandbox · SHA-256" },
        { label: "SQLite + FTS5", sub: "WAL · Triggers · BM25" },
      ],
      specs: [
        { type: "TOOL", name: "search_notes", note: "Read-only weighted BM25 search with snippets" },
        { type: "TOOL", name: "find_related_notes", note: "Shared tags + FTS5 keyword similarity" },
        { type: "TOOL", name: "import_markdown_files", note: "Sandboxed ingest with SHA-256 dedup" },
        { type: "TOOL", name: "delete_note", note: "Flagged destructiveHint=true for host gating" },
        { type: "RES", name: "vault://notes/{note_id}", note: "Full Markdown note with YAML frontmatter" },
        { type: "RES", name: "vault://tags/{tag}", note: "Note summaries filtered by normalized tag" },
        { type: "PROMPT", name: "synthesize_topic", note: "Multi-note synthesis with inline citations" },
        { type: "PROMPT", name: "capture_adr", note: "Checks prior ADRs and persists structured record" },
      ],
      engineeringNote:
        "Why SQLite FTS5 over a vector DB? Zero infra, exact matching for identifiers/error codes, Porter stemming, and transparent BM25 field weights — ready to layer Reciprocal Rank Fusion (RRF) on top whenever semantic paraphrase recall becomes needed.",
    },
    {
      id: "multimodal-ai-platform",
      featured: true,
      order: 2,
      eyebrow: "Multi-LLM · Streaming · Security",
      updated: "Dec 2026",
      title: "Multimodal AI Orchestration Platform",
      shortDesc:
        "FastAPI platform orchestrating concurrent OpenAI, Anthropic Claude, and Google Gemini responses over SSE with ChromaDB RAG, JWT auth, and Redis rate limiting.",
      categories: ["all", "multimodal", "rag"],
      metrics: [
        { value: "<300ms", label: "First-Token Latency" },
        { value: "30–40%", label: "Fewer Hallucinations" },
        { value: "90%", label: "Abuse Requests Cut" },
      ],
      stack: ["FastAPI", "LangGraph", "LangChain", "ChromaDB", "Redis", "JWT", "SSE", "Pytest"],
      github: "https://github.com/Varunmithraa/multimodal-ai-platform",
      overview:
        "Built for retrieval-grounded, multi-model AI evaluation and production API serving. Users authenticate via JWT Bearer tokens, ingest multimodal files (.pdf, .docx, .txt, .md, .csv, .json, and images), preview ChromaDB cosine retrieval scores, and fan out concurrent SSE streams across OpenAI, Anthropic, and Gemini with an interactive Live Demo Dashboard.",
      highlights: [
        "Parallel multi-agent/multi-model orchestration dispatching 2–4 LLMs simultaneously over Server-Sent Events (SSE) for sub-300ms first-token latency and visible parallel speedup.",
        "Grounded RAG pipeline on persistent ChromaDB reducing hallucinated answers by an estimated 30–40% compared with a no-retrieval baseline.",
        "JWT authentication paired with Redis-backed IP rate limiting (and automatic in-memory fallback), cutting abusive traffic by 90% while engineered for 50k+ daily API calls.",
        "Graceful smart demo mode when provider keys or Redis are absent — automatically switches individual adapters to Live REST mode once keys are configured.",
        "Interactive dashboard featuring raw SSE wire log inspection, sample enterprise doc loading, and automated pytest API coverage.",
      ],
      architecture: [
        { label: "JWT Auth", sub: "Bearer + Redis IP Limiter" },
        { label: "Multimodal Ingest", sub: "PDF · DOCX · CSV · Images" },
        { label: "ChromaDB", sub: "Chunk + Vector Search" },
        { label: "Model Fan-Out", sub: "OpenAI · Claude · Gemini" },
        { label: "SSE Stream", sub: "Real-Time Tokens + Wire Log" },
      ],
      specs: [
        { type: "POST", name: "/auth/token", note: "Issue signed JWT Bearer token" },
        { type: "POST", name: "/documents/upload", note: "Ingest PDF, DOCX, CSV, JSON, text, images" },
        { type: "POST", name: "/search", note: "Preview top-K ChromaDB chunks & cosine scores" },
        { type: "POST", name: "/query/stream", note: "Concurrent multi-LLM grounded SSE stream" },
        { type: "GET", name: "/rate-limit/status", note: "Inspect remaining per-IP quota window" },
        { type: "GET", name: "/models", note: "Available adapters and live/demo mode state" },
        { type: "GET", name: "/health", note: "Service, Redis limiter, and Chroma stats" },
      ],
      engineeringNote:
        "Designing the rate limiter with a seamless in-memory fallback and per-adapter live/demo switching lets anyone run the complete streaming dashboard locally in seconds while keeping production parity with Redis and real REST providers.",
    },
    {
      id: "pulserag",
      featured: true,
      order: 3,
      eyebrow: "Agentic RAG · Cognitive Memory",
      updated: "Nov 2026",
      title: "PulseRAG — Autonomous Agentic RAG",
      shortDesc:
        "Real-time Agentic RAG platform with LangGraph Corrective RAG (CRAG), temporal live-stream ingestion using recency-decay scoring, and dual-tier cognitive memory.",
      categories: ["all", "agents", "rag"],
      metrics: [
        { value: "CRAG", label: "Relevance Grading" },
        { value: "2-Tier", label: "Cognitive Memory" },
        { value: "Live", label: "Time-Decay Stream" },
      ],
      stack: ["LangGraph", "FastAPI", "Google GenAI SDK", "ChromaDB", "SQLite", "SSE"],
      github: "https://github.com/Varunmithraa/PulseRAG",
      overview:
        "Traditional RAG fails on fast-moving environments because static indexes ignore time, retrieve blindly without grading relevance, and forget users across sessions. PulseRAG solves all three with a LangGraph state machine, background live-stream ingestion with mathematical recency decay, and persistent episodic + semantic memory.",
      highlights: [
        "Autonomous LangGraph orchestrator decomposes queries, routes between live stream buffers and historical ChromaDB HNSW collections, and runs Corrective RAG (CRAG) grading to prune noisy context.",
        "Event-driven Live Stream Ingestion Engine continuously ingests RSS/news feeds into a sliding ring buffer scored by S = α·Similarity + (1−α)·e^(−λΔt).",
        "Dual-tier cognitive memory: episodic working memory for multi-turn execution traces + semantic long-term memory in SQLite with vector associative recall.",
        "Real-time SSE dashboard displaying live LangGraph node execution transitions, ticker radar, event injection, and interactive memory inspection.",
        "Graceful offline heuristic fallback when no Gemini API key is configured, enabling instant local exploration.",
      ],
      architecture: [
        { label: "Query Router", sub: "Intent & Decomposition" },
        { label: "Live Ring Buffer", sub: "RSS + Recency-Decay Math" },
        { label: "Semantic KB", sub: "ChromaDB HNSW Search" },
        { label: "CRAG Grader", sub: "Relevance Gate & Pruning" },
        { label: "Dual Memory", sub: "Episodic + SQLite Long-Term" },
      ],
      specs: [
        { type: "AGENT", name: "orchestrator.py", note: "LangGraph state machine & SSE event generator" },
        { type: "AGENT", name: "evaluator.py", note: "Corrective RAG (CRAG) document relevance grader" },
        { type: "MEM", name: "episodic.py", note: "Session working memory & trace checkpoints" },
        { type: "MEM", name: "semantic.py", note: "Persistent SQLite + vector profile fact store" },
        { type: "STREAM", name: "live_buffer.py", note: "Sliding ring buffer with exponential time decay" },
        { type: "UI", name: "agent_graph.js", note: "Live visual node-transition & radar dashboard" },
      ],
      engineeringNote:
        "Blending dense vector similarity with an exponential time-decay term prevents breaking updates from being buried under high-similarity historical documents — crucial for financial and tech intelligence workflows.",
    },
    {
      id: "context-aware-doc-intellegence",
      featured: true,
      order: 4,
      eyebrow: "Document RAG · Evaluation",
      updated: "Mar 2026",
      title: "RAG-based Doc Intelligence System",
      shortDesc:
        "End-to-end FastAPI RAG system for grounded document Q&A using FAISS IndexFlatIP, overlapping chunking, LRU query caching, and an automated evaluation pipeline.",
      categories: ["all", "rag"],
      metrics: [
        { value: "FAISS", label: "Exact Cosine Search" },
        { value: "500/50", label: "Token Chunk / Overlap" },
        { value: "16 Q&A", label: "Eval Benchmark" },
      ],
      stack: ["FastAPI", "FAISS", "PyMuPDF", "Sentence-Transformers", "OpenAI", "LRU Cache"],
      github: "https://github.com/Varunmithraa/context-aware-doc-intellegence",
      overview:
        "A clean, modular document Q&A engine engineered around retrieval transparency and evaluation-driven iteration. Upload PDF or text documents, inspect similarity scores per retrieved chunk, enforce strict context-only generation, and run an integrated benchmark suite to measure retrieval quality.",
      highlights: [
        "Exact cosine similarity retrieval via FAISS IndexFlatIP on L2-normalized vectors, returning top-k source chunks alongside similarity scores for full auditability.",
        "Overlapping token-approximate chunking (500-token window, 50-token overlap) balancing context completeness against similarity dilution at chunk boundaries.",
        "Pluggable embedding and LLM backends: local all-MiniLM-L6-v2 (~80MB, <50ms CPU query) or OpenAI embeddings, paired with GPT-4o-mini or mock generation.",
        "In-memory LRU query cache short-circuiting repeated lookups and structured logging across extraction, indexing, and generation stages.",
        "Built-in evaluation suite running 16 Q&A pairs to track keyword-overlap score, exact-hit accuracy, and mean top cosine similarity across parameter tuning runs.",
      ],
      architecture: [
        { label: "PyMuPDF Parse", sub: "PDF / TXT Extraction" },
        { label: "Chunker", sub: "500 Tokens · 50 Overlap" },
        { label: "Embed + Cache", sub: "MiniLM / OpenAI · LRU" },
        { label: "FAISS Index", sub: "IndexFlatIP Cosine Top-K" },
        { label: "Grounded LLM", sub: "Context-Only + Eval Suite" },
      ],
      specs: [
        { type: "POST", name: "/documents/upload", note: "Upload PDF/TXT with custom chunk_size & overlap" },
        { type: "POST", name: "/query/", note: "Return grounded answer + source chunks + scores" },
        { type: "POST", name: "/evaluation/run", note: "Run 16 Q&A benchmark for accuracy & similarity" },
        { type: "CFG", name: "EMBEDDING_BACKEND", note: "Switch between local sentence-transformers & OpenAI" },
        { type: "CFG", name: "LLM_BACKEND", note: "Switch between GPT-4o-mini and offline mock mode" },
      ],
      engineeringNote:
        "Strict anti-hallucination prompting returns 'Not found in document' when evidence is absent, while the evaluator documents clear production upgrade paths: persisted FAISS indexes, tiktoken counting, BERTScore, and LLM-as-judge.",
    },
  ],

  experience: [
    {
      role: "Gen AI Software Engineer",
      company: "ALPHA AI",
      period: "Jun 2025 – Present",
      location: "Hyderabad",
      summary:
        "Architecting and operating a containerized multi-agent Generative AI SaaS platform powered by Google ADK, Gemini, FastAPI, MongoDB, and Redis.",
      impact: [
        { metric: "35–45%", label: "Lower perceived latency via SSE" },
        { metric: "~30%", label: "Fewer repeated LLM calls" },
        { metric: "Multiple", label: "Travel destinations grounded" },
      ],
      bullets: [
        "Developed and containerized (Docker) a multi-agent Generative AI SaaS platform using FastAPI, MongoDB, and Redis with user-scoped data isolation, authentication, and session management across multiple domain-specific agents.",
        "Designed and implemented autonomous LLM agents using Google ADK and Gemini, enabling multi-step reasoning, tool calling, function execution, and scalable agent orchestration for domain-specific workflows.",
        "Built the Travel Agent end-to-end with AI-generated itineraries across multiple destinations, Google Maps grounding, Redis caching, persistent chat history, and session continuity; enhanced the Job Search Agent (profile-based recommendations, saved jobs) and Finance Agent (portfolio tracking and AI-driven insights).",
        "Engineered low-latency streaming APIs using Server-Sent Events (SSE), reducing perceived response latency by approximately 35–45% and enabling real-time token streaming.",
        "Optimized LLM inference costs with Redis-based response caching, TTL invalidation, prompt tuning, and fallback strategies, cutting repeated API calls by approximately 30% without sacrificing response quality.",
      ],
      tech: ["Google ADK", "Gemini", "FastAPI", "MongoDB", "Redis", "Docker", "SSE", "Tool Calling"],
    },
    {
      role: "Data Analyst Intern",
      company: "Ai-Variant",
      period: "Feb 2025 – May 2025",
      location: "Hyderabad",
      summary:
        "Built data validation pipelines, SQL analytics workflows, and executive dashboards driving operational efficiency.",
      impact: [
        { metric: "~30%", label: "Analytical accuracy gain" },
        { metric: "~10%", label: "Operational cost reduction" },
      ],
      bullets: [
        "Analyzed large operational datasets using Python, Pandas, and SQL to identify inefficiencies, uncover trends, and support data-driven business decisions.",
        "Wrote complex SQL queries to extract, clean, and validate multi-source data, improving overall data quality and analytical accuracy by approximately 30%.",
        "Built interactive dashboards and reports using Power BI, Tableau, and Excel, and evaluated predictive models that reduced operational costs by approximately 10%.",
      ],
      tech: ["Python", "Pandas", "SQL", "Power BI", "Tableau", "Excel"],
    },
  ],

  architectureLayers: [
    {
      id: "streaming",
      step: "01",
      title: "API & Streaming",
      short: "FastAPI · SSE · JWT",
      description:
        "Low-latency async endpoints built with FastAPI and Server-Sent Events (SSE) for real-time token streaming — reducing perceived wait time by 35–45% and hitting sub-300ms first-token latency.",
      tools: ["FastAPI", "SSE Streaming", "REST APIs", "Pydantic", "Uvicorn"],
      proof: "Shipped in ALPHA AI SaaS platform, Multimodal AI Platform, and PulseRAG.",
    },
    {
      id: "agents",
      step: "02",
      title: "Agents & MCP",
      short: "Google ADK · LangGraph · MCP",
      description:
        "Autonomous multi-step reasoning agents using tool/function calling, stateful LangGraph workflows, Corrective RAG (CRAG) relevance grading, and standardized Model Context Protocol (MCP) servers.",
      tools: ["Google ADK", "LangGraph", "MCP (FastMCP)", "Function Calling", "Multi-Agent Orchestration"],
      proof: "Production Travel/Job/Finance agents at ALPHA AI + KnowledgeVault MCP (10 tools, 5 resources, 4 prompts).",
    },
    {
      id: "retrieval",
      step: "03",
      title: "RAG & Memory",
      short: "FAISS · ChromaDB · SQLite FTS5",
      description:
        "Hybrid retrieval pipelines combining dense vector similarity (FAISS IndexFlatIP, ChromaDB HNSW), BM25 keyword search (SQLite FTS5), recency-decay scoring, and dual-tier episodic/semantic memory.",
      tools: ["FAISS", "ChromaDB", "SQLite FTS5", "Embeddings", "Chunking & Eval"],
      proof: "30–40% hallucination drop vs. baseline with grounded inline citations and custom eval suites.",
    },
    {
      id: "llms",
      step: "04",
      title: "Models & Cost",
      short: "Gemini · Claude · OpenAI · Redis",
      description:
        "Provider-agnostic orchestration across Gemini, Claude, and OpenAI with Redis response caching, TTL invalidation, prompt tuning, and graceful fallback strategies that maintain reliability under budget.",
      tools: ["Gemini", "Claude", "OpenAI APIs", "Redis Caching", "Fallback Routing"],
      proof: "~30% reduction in repeated LLM API calls in production at ALPHA AI.",
    },
    {
      id: "infra",
      step: "05",
      title: "Security & Infra",
      short: "Docker · Rate Limit · AWS",
      description:
        "User-scoped data isolation, JWT Bearer auth, Redis IP rate limiting, path-traversal sandboxing, containerized Docker deployments, and automated pytest verification suites.",
      tools: ["Docker", "JWT Auth", "Redis Rate Limiting", "PostgreSQL / MongoDB", "AWS", "Pytest"],
      proof: "90% reduction in abusive requests; engineered for 50k+ daily API calls.",
    },
  ],

  skills: [
    {
      group: "Generative AI & Agents",
      items: [
        "RAG Pipelines",
        "Multi-Agent Systems",
        "Google ADK",
        "LangGraph",
        "LangChain",
        "MCP (FastMCP)",
        "Function / Tool Calling",
        "Prompt Engineering",
        "Fine-tuning",
        "Embeddings",
        "Gemini · Claude · OpenAI",
      ],
    },
    {
      group: "ML & Retrieval",
      items: ["FAISS", "ChromaDB", "SQLite FTS5 (BM25)", "Vector Databases", "NLP", "Pandas", "TensorFlow"],
    },
    {
      group: "Backend & APIs",
      items: ["Python", "SQL", "FastAPI", "REST APIs", "SSE Streaming", "SQLAlchemy", "JWT Auth", "Pydantic"],
    },
    {
      group: "Data & Infrastructure",
      items: ["Redis", "Docker", "PostgreSQL", "MongoDB", "MySQL", "AWS", "Git / GitHub", "Pytest"],
    },
  ],

  certifications: [
    {
      title: "Claude Certified Developer – Foundations",
      issuer: "Anthropic",
      tag: "Agents & APIs",
      url: "https://www.credly.com/badges/e8f5bc6d-6022-42c1-8389-2c9c0239b978/linked_in_profile",
    },
    {
      title: "Claude Code in Action",
      issuer: "Anthropic",
      tag: "AI Engineering",
      url: "https://verify.skilljar.com/c/cfrssh7qqbsq",
    },
    {
      title: "Generative AI Fundamentals Accreditation",
      issuer: "Databricks",
      tag: "Gen AI & LLMs",
      url: "https://credentials.databricks.com/e459f229-83b9-4fe3-a857-c37a15136770#acc.AVqiU8WX",
    },
  ],

  education: {
    degree: "Bachelor of Engineering in Electronics and Communication Engineering",
    school: "Vasavi College of Engineering, Hyderabad",
    period: "Dec 2020 – Jun 2024",
  },
};
