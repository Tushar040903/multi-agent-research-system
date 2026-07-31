import json
import asyncio
import os
from fastapi import FastAPI, Query, HTTPException
from fastapi.responses import StreamingResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pipeline import run_research_pipeline_stream, run_research_pipeline

app = FastAPI(
    title="Multi-Agent Research Intelligence API",
    description="Backend service powering real-time multi-agent research workflow.",
    version="1.0.0"
)

# Enable CORS for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static files path setup
STATIC_DIR = os.path.join(os.path.dirname(__file__), "static")
if os.path.exists(STATIC_DIR):
    app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


@app.get("/")
async def read_index():
    index_file = os.path.join(STATIC_DIR, "index.html")
    if os.path.exists(index_file):
        return FileResponse(index_file)
    return {"message": "Multi-Agent System API is running. Create static/index.html to view UI."}


@app.get("/api/health")
async def health_check():
    mistral_set = bool(os.getenv("MISTRAL_API_KEY"))
    tavily_set = bool(os.getenv("TAVILY_API_KEY"))
    return {
        "status": "online",
        "keys_configured": {
            "mistral_api_key": mistral_set,
            "tavily_api_key": tavily_set
        }
    }


@app.get("/api/research/stream")
async def research_stream(topic: str = Query(..., description="Research topic or question")):
    if not topic.strip():
        raise HTTPException(status_code=400, detail="Topic cannot be empty")

    async def event_generator():
        # Offload sync pipeline generation to threadpool to keep async loop responsive
        loop = asyncio.get_event_loop()

        def stream_wrapper():
            return list(run_research_pipeline_stream(topic))

        # We execute steps in chunks/generator to yield live updates
        # Since LangChain functions are synchronous in current pipeline, we run step-by-step
        gen = run_research_pipeline_stream(topic)
        for data in gen:
            yield f"data: {json.dumps(data)}\n\n"
            await asyncio.sleep(0.05)

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )


@app.post("/api/research")
async def research_direct(topic: str = Query(...)):
    if not topic.strip():
        raise HTTPException(status_code=400, detail="Topic cannot be empty")
    loop = asyncio.get_event_loop()
    result = await loop.run_in_executor(None, run_research_pipeline, topic)
    return result


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="127.0.0.1", port=8000, reload=True)
