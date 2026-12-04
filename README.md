<div align="center">

# ✈️ Trip Planner

### Your next trip. Planned in seconds.

**✦ Powered by AI**

Flights, hotels and a day-by-day itinerary, crafted by a team of AI agents working together.

![Python](https://img.shields.io/badge/Python-3.10+-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![LangGraph](https://img.shields.io/badge/LangGraph-Multi--Agent-1C3C3C)
![Groq](https://img.shields.io/badge/LLM-Groq-F55036)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?logo=postgresql&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-lightgrey)

</div>

---

## 💎 Sponsor

<table>
  <tr>
    <td>
      <strong>Luis Alfredo Illescas Sanchez</strong><br>
      Project sponsor · AI / ML Engineer
    </td>
  </tr>
</table>

Trip Planner is sponsored and maintained by **Luis Alfredo Illescas Sanchez**.

---

## ✨ What it does

Describe a trip in plain English and Trip Planner returns a ready-to-use plan:

- ✈️ **Flights.** Live flight status for your route via AviationStack.
- 🏨 **Hotels.** Real-time hotel research via Tavily.
- 🗓️ **Itinerary.** A practical, budget-aware day-by-day plan.
- 💰 **Budget.** An estimated cost breakdown and final recommendations.
- 📄 **Export.** Copy the plan or download it as a PDF.
- 🧵 **Memory.** Each conversation is saved as a thread in PostgreSQL.

The interface follows an Apple-inspired design, with automatic light and dark mode.

---

## 🧠 How it works

Four agents run in sequence through a **LangGraph** state graph. A Postgres checkpointer saves the state of each conversation.

```mermaid
flowchart LR
    U([User request]) --> F[✈️ Flight Agent<br/>AviationStack]
    F --> H[🏨 Hotel Agent<br/>Tavily]
    H --> I[🗓️ Itinerary Agent<br/>Groq LLM]
    I --> R[✦ Final Agent<br/>Groq LLM]
    R --> P([Trip Plan])
    F & H & I & R -.-> DB[(PostgreSQL<br/>checkpointer)]
```

| Agent | Role | Powered by |
|---|---|---|
| Flight Agent | Parses the route and fetches live flights | AviationStack |
| Hotel Agent | Searches accommodation options | Tavily |
| Itinerary Agent | Builds the day-by-day plan | Groq · `openai/gpt-oss-120b` |
| Final Agent | Formats the final response | Groq · `openai/gpt-oss-120b` |

---

## 🛠️ Tech stack

| Layer | Technology |
|---|---|
| Orchestration | LangGraph, LangChain |
| LLM | Groq (configurable through `GROQ_MODEL`) |
| Backend | FastAPI, Uvicorn |
| Frontend | Jinja2, HTML, CSS, JavaScript (Apple-inspired UI) |
| Persistence | PostgreSQL on the cloud (Neon or Render) |
| Data | AviationStack (flights), Tavily (web search) |

---

## 🚀 Getting started

### 1. Prerequisites

- Python 3.10 or newer
- A cloud PostgreSQL database. [Neon](https://neon.tech) and [Render](https://render.com) both have free plans.
- API keys for [Groq](https://console.groq.com/keys), [Tavily](https://app.tavily.com) and [AviationStack](https://aviationstack.com)

### 2. Install

```bash
git clone <your-repo-url> TripPlanner_PoweredbyAI
cd TripPlanner_PoweredbyAI

python3 -m venv .venv
source .venv/bin/activate
pip install --no-cache-dir -r requirements.txt
```

### 3. Configure

Create a `.env` file in the project root:

```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DB_NAME?sslmode=require
GROQ_API_KEY=your_groq_api_key
TAVILY_API_KEY=your_tavily_api_key
AVIATIONSTACK_API_KEY=your_aviationstack_api_key
DEFAULT_ORIGIN_IATA=MEX
GROQ_MODEL=openai/gpt-oss-120b
```

> `DEFAULT_ORIGIN_IATA` is the departure airport used when a request names only the destination. Tables in the database are created automatically on first run.

### 4. Run

```bash
uvicorn app:app --host 127.0.0.1 --port 8001 --reload
```

Open **http://127.0.0.1:8001**. You can use any free port.

### 🐳 Docker (optional)

```bash
docker build -t trip-planner .
docker run --env-file .env -p 8000:8000 trip-planner
```

---

## 🔌 API

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Web interface |
| `GET` | `/health` | Health check |
| `POST` | `/api/travel` | Generate a trip plan |

```bash
curl -X POST http://127.0.0.1:8001/api/travel \
  -H "Content-Type: application/json" \
  -d '{"message": "Plan a 7-day Japan trip with flights, hotels and sightseeing under $2,500"}'
```

To continue a conversation, send back the `thread_id` returned by the previous response.

---

## 📁 Project structure

```text
TripPlanner_PoweredbyAI/
├── app.py              # FastAPI entry point
├── backend.py          # LangGraph multi-agent workflow
├── tools/
│   ├── flight_tool.py  # AviationStack integration and route parsing
│   └── tavily_tool.py  # Tavily web search
├── templates/
│   └── index.html      # Web interface
├── static/
│   ├── style.css       # Apple-inspired styles (light and dark)
│   └── script.js       # Frontend logic, progress and PDF export
├── requirements.txt
└── Dockerfile
```

---

## 💡 Tips and known limitations

- Write requests in **English** and use the *"from X to Y"* pattern for best route detection.
- AviationStack returns **live flight status, not ticket prices**. Fares in the plan are estimates generated by the LLM.
- Groq retires models from time to time. If a model stops working, change `GROQ_MODEL` in `.env`.

---

## 🙏 Acknowledgments

Trip Planner is based on the open-source project [TripMate AI](https://github.com/entbappy/TripMate-AI-A-Multi-Agent-Travel-Planner-with-LangGraph) by Bappy Ahmed. It has been redesigned and extended under the sponsorship of Luis Alfredo Illescas Sanchez.

## 📄 License

Released under the [MIT License](LICENSE).

---

<div align="center">

**✦ Powered by AI**

Sponsored by **Luis Alfredo Illescas Sanchez**

</div>
