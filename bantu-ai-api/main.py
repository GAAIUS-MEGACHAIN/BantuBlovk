"""
BantuAI-API – Unified API gateway for all BantuAI modules
Production-grade logic for API routing, authentication, and cross-module orchestration.
"""

import time
from fastapi import FastAPI, Request, HTTPException
import httpx

app = FastAPI(title="BantuAI-API Gateway", version="1.0")
api_db = {"routes": [], "auth_logs": [], "orchestrations": []}

@app.post("/register-route")
async def register_route(request: Request):
    data = await request.json()
    route_id = f"ROUTE_{int(time.time())}"
    api_db["routes"].append({"id": route_id, **data, "timestamp": time.time()})
    return {"status": "success", "route_id": route_id}

@app.post("/auth-log")
async def auth_log(request: Request):
    data = await request.json()
    log_id = f"AUTH_{int(time.time())}"
    api_db["auth_logs"].append({"id": log_id, **data, "timestamp": time.time()})
    return {"status": "success", "log_id": log_id}

@app.post("/orchestrate")
async def orchestrate(request: Request):
    data = await request.json()
    orchestration_id = f"ORCH_{int(time.time())}"
    api_db["orchestrations"].append({"id": orchestration_id, **data, "timestamp": time.time()})
    return {"status": "success", "orchestration_id": orchestration_id}

@app.get("/routes")
async def get_routes():
    return {"routes": api_db["routes"]}

@app.get("/auth-logs")
async def get_auth_logs():
    return {"auth_logs": api_db["auth_logs"]}

@app.get("/orchestrations")
async def get_orchestrations():
    return {"orchestrations": api_db["orchestrations"]}

@app.get("/health")
async def health():
    return {"status": "ok"}

# --- Cross-module integration endpoints ---

COIN_API = "http://localhost:8001"
WALLET_API = "http://localhost:8002"
CHAIN_API = "http://localhost:8003"
GPU_API = "http://localhost:8004"

GOV_API = "http://localhost:8006"
SECURITY_API = "http://localhost:8005"

@app.post("/submit-proposal")
async def submit_proposal(request: Request):
    data = await request.json()
    async with httpx.AsyncClient() as client:
        resp = await client.post(f"{GOV_API}/analyze-proposal", json=data)
    return {"status": "submitted", "gov_response": resp.json()}

@app.post("/check-compliance")
async def check_compliance(request: Request):
    data = await request.json()
    async with httpx.AsyncClient() as client:
        resp = await client.post(f"{SECURITY_API}/compliance-check", json=data)
    return {"status": "compliance_checked", "result": resp.json()}

@app.get("/integrate-coin")
async def integrate_coin():
    async with httpx.AsyncClient() as client:
        resp = await client.get(f"{COIN_API}/coin-info")
        return {"coin_info": resp.json()}

@app.get("/integrate-wallet")
async def integrate_wallet():
    async with httpx.AsyncClient() as client:
        resp = await client.get(f"{WALLET_API}/wallet-balance")
        return {"wallet_balance": resp.json()}

@app.get("/integrate-chain")
async def integrate_chain():
    async with httpx.AsyncClient() as client:
        resp = await client.get(f"{CHAIN_API}/chain-state")
        return {"chain_state": resp.json()}

@app.get("/integrate-gpu")
async def integrate_gpu():
    async with httpx.AsyncClient() as client:
        resp = await client.get(f"{GPU_API}/gpu-status")
        return {"gpu_status": resp.json()}
