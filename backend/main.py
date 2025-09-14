from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Create FastAPI app
app = FastAPI(title="AI Workflow Builder API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],  # Frontend URLs
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# Add CORS preflight handler
@app.options("/{full_path:path}")
async def options_handler(full_path: str):
    return {"message": "OK"}

# Import routers
from api.routers import documents, workflows, llm, embeddings

# Include routers
app.include_router(documents.router, prefix="/api/documents", tags=["Documents"])
app.include_router(workflows.router, prefix="/api/workflows", tags=["Workflows"])
app.include_router(llm.router, prefix="/api/llm", tags=["LLM"])
app.include_router(embeddings.router, prefix="/api/embeddings", tags=["Embeddings"])

@app.get("/api/health")
async def health_check():
    return {"status": "healthy"}

@app.post("/api/init-db")
async def init_database():
    try:
        from db.database import init_db
        await init_db()
        return {"status": "Database initialized successfully"}
    except Exception as e:
        return {"status": f"Database initialization failed: {str(e)}"}

# Mount static files for production (when frontend is built)
# Removed startup event to avoid shutdown issues

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)