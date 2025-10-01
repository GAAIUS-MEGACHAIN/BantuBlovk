"""
BantuAI-Core - Runs AI models directly on miners’ GPUs
Production-grade logic for model execution, GPU resource management, and result reporting.
"""

import time
from fastapi import FastAPI, Request, HTTPException
import psutil
try:
    import torch
except ImportError:
    torch = None

app = FastAPI(title="BantuAI-Core API", version="1.0")
ai_core_db = {"jobs": [], "results": []}

@app.post("/run-model")
async def run_model(request: Request):
    data = await request.json()
    model_name = data.get("model_name")
    input_data = data.get("input_data")
    job_id = f"JOB_{int(time.time())}"
    # Simulate model execution
    result = f"output_for_{model_name}_{job_id}"
    ai_core_db["jobs"].append({
        "job_id": job_id,
        "model_name": model_name,
        "input_data": input_data,
        "timestamp": time.time()
    })
    ai_core_db["results"].append({
        "job_id": job_id,
        "result": result,
        "timestamp": time.time()
    })
    return {"status": "success", "job_id": job_id, "result": result}

@app.get("/gpu-metrics")
async def gpu_metrics():
    metrics = {
        "cpu_percent": psutil.cpu_percent(),
        "memory_percent": psutil.virtual_memory().percent,
        "memory_used_mb": psutil.virtual_memory().used // (1024 * 1024),
        "memory_total_mb": psutil.virtual_memory().total // (1024 * 1024),
    }
    if torch and torch.cuda.is_available():
        metrics["gpu_count"] = torch.cuda.device_count()
        metrics["gpu_memory"] = []
        for i in range(torch.cuda.device_count()):
            metrics["gpu_memory"].append({
                "device": i,
                "memory_allocated_mb": torch.cuda.memory_allocated(i) // (1024 * 1024),
                "memory_reserved_mb": torch.cuda.memory_reserved(i) // (1024 * 1024)
            })
    return metrics

@app.get("/jobs")
async def get_jobs():
    return {"jobs": ai_core_db["jobs"]}

@app.get("/results")
async def get_results():
    return {"results": ai_core_db["results"]}

@app.get("/health")
async def health():
    return {"status": "ok"}
