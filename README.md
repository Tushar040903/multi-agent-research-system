# 🧠 Autonomous Multi-Agent Research System

> A multi-agent AI research intelligence engine powered by **LangChain**, **Mistral AI**, **Tavily Search**, and **FastAPI**. Includes both a CLI execution mode and a real-time **Web UI** with Server-Sent Events (SSE) streaming.

![Python Version](https://img.shields.io/badge/python-3.10%2B-blue.svg)
![Framework](https://img.shields.io/badge/framework-LangChain%20%7C%20FastAPI-indigo.svg)
![LLM Model](https://img.shields.io/badge/LLM-Mistral--Small-orange.svg)
![Search API](https://img.shields.io/badge/search-Tavily%20AI-green.svg)
![License](https://img.shields.io/badge/license-MIT-blue)

---

## 📌 Project Overview

This application automates in-depth research on any given topic using a collaborative cluster of **4 specialized autonomous AI agents**:

```mermaid
graph TD
    User([User Prompt / Topic]) --> SearchAgent[🔍 Step 1: Search Agent]
    SearchAgent -- Web Search Results --> ReaderAgent[📰 Step 2: Reader Agent]
    ReaderAgent -- Deep Scraped Text --> WriterAgent[✍️ Step 3: Writer Agent]
    WriterAgent -- Draft Research Report --> CriticAgent[🎯 Step 4: Critic Agent]
    CriticAgent -- Score & Feedback --> Output([Final Report & Quality Score])
```

---

## 🤖 Autonomous Agent Pipeline Breakdown

| Step | Agent / Chain | Role & Description |
| :--- | :--- | :--- |
| **Step 1** | **Search Agent** | Queries **Tavily AI Search** for real-time, highly relevant web sources, titles, snippets, and URLs. |
| **Step 2** | **Reader Agent** | Picks the most authoritative search URL and performs deep web scraping using **BeautifulSoup4** to extract full article text. |
| **Step 3** | **Writer Agent** | Synthesizes all gathered search data and scraped content into a structured research report (*Introduction*, *Key Findings*, *Conclusion*, *Sources*). |
| **Step 4** | **Critic Agent** | Evaluates the draft report strictly, assigning a quality score (e.g. `9/10`), listing strengths, areas to improve, and a final verdict. |

---

## ✨ Features

- 🌐 **Modern Web UI Dashboard**: Dark glassmorphic user interface built with HTML5, CSS3, and JavaScript.
- ⚡ **Real-Time SSE Streaming**: Live progress tracking as each agent executes in sequence.
- 📄 **Rich Markdown Rendering**: Client-side parsing using `Marked.js` with table & code block formatting.
- 📋 **Export & Copy Utilities**: One-click copy report to clipboard and export as `.md` file.
- 🕒 **Local Session History**: Automatically saves prior research runs in browser `localStorage`.
- 💻 **CLI Mode**: Run directly in the terminal with `python pipeline.py`.

---

## 📁 Repository Structure

```
Multi-Agent-Research-System/
├── app.py                   # FastAPI backend server with SSE streaming endpoint
├── pipeline.py              # Main multi-agent execution pipeline & streaming generator
├── agents.py                # LangChain agent definitions (Search, Reader, Writer, Critic)
├── tools.py                 # Custom tools (Tavily search & BeautifulSoup web scraper)
├── run_ui.py                # Single-command server launcher script
├── requirements.txt         # Project Python dependencies
├── .env.example             # Template for API keys configuration
├── .gitignore               # Ignored files (ignores .env, .venv, etc.)
└── static/                  # Web UI frontend assets
    ├── index.html           # Main dashboard layout
    ├── style.css            # Custom CSS design system (glassmorphism theme)
    └── app.js               # Client controller for SSE stream & dynamic UI rendering
```

---

## 🚀 Getting Started

### 1. Prerequisites

- **Python 3.10+** installed on your system.
- **Mistral AI API Key**: Get key from [console.mistral.ai](https://console.mistral.ai/).
- **Tavily Search API Key**: Get key from [tavily.com](https://tavily.com/).

### 2. Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/multi-agent-research-system.git
   cd multi-agent-research-system
   ```

2. **Create and activate a virtual environment**:
   - **On Windows (PowerShell)**:
     ```powershell
     python -m venv .venv
     .\.venv\Scripts\Activate.ps1
     ```
   - **On Linux/macOS**:
     ```bash
     python3 -m venv .venv
     source .venv/bin/activate
     ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up Environment Variables**:
   Copy `.env.example` to `.env` and fill in your API keys:
   ```bash
   cp .env.example .env
   ```
   Edit `.env`:
   ```env
   MISTRAL_API_KEY=your_mistral_api_key_here
   TAVILY_API_KEY=your_tavily_api_key_here
   ```

---

## 💻 Running the Application

### Option A: Launch the Web UI (Recommended)

Run the server launcher:
```bash
python run_ui.py
```

Then open your web browser and go to:
👉 **`http://127.0.0.1:8000`**

### Option B: Run via CLI Terminal

Run the terminal pipeline directly:
```bash
python pipeline.py
```
You will be prompted to enter a topic (e.g. `Quantum Computing in 2026`).

---

## 📡 API Endpoints Reference

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/` | `GET` | Serves the static Web UI (`index.html`). |
| `/api/health` | `GET` | System health check and API keys status verification. |
| `/api/research/stream` | `GET` | SSE EventStream endpoint (`?topic=...`) for streaming live agent steps. |
| `/api/research` | `POST` | Synchronous REST endpoint for running full pipeline and receiving JSON state. |

---

## 📤 Pushing to GitHub

To push this project to your GitHub repository:

```bash
# 1. Initialize git (if not already initialized)
git init

# 2. Add files
git add .

# 3. Commit changes
git commit -m "Initial commit: Multi-Agent Research System with Web UI & CLI"

# 4. Link your remote GitHub repository
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY_NAME.git

# 5. Push code to main branch
git branch -M main
git push -u origin main
```

---

## 📜 License

Distributed under the **MIT License**. See `LICENSE` for details.
