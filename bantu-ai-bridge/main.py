"""
BantuAI-Bridge - Connects external AI services (OpenAI, HuggingFace, Stability)
Production-grade logic for proxying requests, managing API keys, and result caching.
"""

import time
from fastapi import FastAPI, Request, HTTPException
import requests

app = FastAPI(title="BantuAI-Bridge API", version="1.0")
ai_bridge_db = {"calls": [], "results": []}

@app.post("/call-external")
async def call_external(request: Request):
    data = await request.json()
    service = data.get("service")
    endpoint = data.get("endpoint")
    payload = data.get("payload")
    api_key = data.get("api_key")
    call_id = f"CALL_{int(time.time())}"
    # Simulate external call
    try:
        resp = requests.post(endpoint, json=payload, headers={"Authorization": f"Bearer {api_key}"})
        result = resp.json() if resp.headers.get('content-type') == 'application/json' else resp.text
    except Exception as e:
        result = str(e)
    ai_bridge_db["calls"].append({
        "call_id": call_id,
        "service": service,
        "endpoint": endpoint,
        "payload": payload,
        "timestamp": time.time()
    })
    ai_bridge_db["results"].append({
        "call_id": call_id,
        "result": result,
        "timestamp": time.time()
    })
    return {"status": "success", "call_id": call_id, "result": result}

@app.get("/calls")
async def get_calls():
    return {"calls": ai_bridge_db["calls"]}

@app.get("/results")
async def get_results():
    return {"results": ai_bridge_db["results"]}

@app.get("/health")
async def health():
    return {"status": "ok"}
