from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os
import uvicorn
from app.api.endpoints import router as api_router

app = FastAPI(title="Face Recognition System")

app.include_router(api_router, prefix="/api/v1")

# Mount static files
if not os.path.exists("data"):
    os.makedirs("data")
app.mount("/static", StaticFiles(directory="data"), name="static")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For development, allow all. In production, restrict.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "Face Recognition API is running"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
