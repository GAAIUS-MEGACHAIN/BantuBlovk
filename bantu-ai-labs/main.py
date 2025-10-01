"""
BantuAI-Labs - AI training platform powered by rented GPUs
Production-grade logic for job submission, GPU allocation, and training result reporting.
"""

import time
from fastapi import FastAPI, Request, HTTPException
import psutil

app = FastAPI(title="BantuAI-Labs API", version="1.0")
labs_db = {"jobs": [], "results": []}

@app.post("/submit-job")
async def submit_job(request: Request):
    data = await request.json()
    model = data.get("model")
    dataset = data.get("dataset")
    owner = data.get("owner")
    job_id = f"TRAIN_{int(time.time())}"
    labs_db["jobs"].append({
        "job_id": job_id,
        "model": model,
        "dataset": dataset,
        "owner": owner,
        "timestamp": time.time()
    })
    # Simulate training result
    result = f"trained_{model}_on_{dataset}_{job_id}"
    labs_db["results"].append({
        "job_id": job_id,
        "result": result,
        "timestamp": time.time()
    })
    return {"status": "success", "job_id": job_id, "result": result}

@app.get("/jobs")
async def get_jobs():
    return {"jobs": labs_db["jobs"]}

@app.get("/results")
async def get_results():
    return {"results": labs_db["results"]}

@app.get("/gpu-metrics")
async def gpu_metrics():
    metrics = {
        "cpu_percent": psutil.cpu_percent(),
        "memory_percent": psutil.virtual_memory().percent,
        "memory_used_mb": psutil.virtual_memory().used // (1024 * 1024),
        "memory_total_mb": psutil.virtual_memory().total // (1024 * 1024),
    }
    return metrics

@app.get("/health")
async def health():
    return {"status": "ok"}
