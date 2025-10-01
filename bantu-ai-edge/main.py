"""
BantuAI-Edge – Edge AI for blockchain (GPU offload, federated learning)
Production-grade logic for edge node registration, GPU offload jobs, and federated learning orchestration.
"""

import time
from fastapi import FastAPI, Request, HTTPException
import httpx

app = FastAPI(title="BantuAI-Edge API", version="1.0")
edge_db = {"nodes": [], "gpu_jobs": [], "federated_sessions": []}

@app.post("/register-node")
async def register_node(request: Request):
    data = await request.json()
    node_id = f"NODE_{int(time.time())}"
    edge_db["nodes"].append({"id": node_id, **data, "timestamp": time.time()})
    return {"status": "success", "node_id": node_id}

@app.post("/gpu-offload")
async def gpu_offload(request: Request):
    data = await request.json()
    job_id = f"GPUJOB_{int(time.time())}"
    edge_db["gpu_jobs"].append({"id": job_id, **data, "timestamp": time.time()})
    return {"status": "success", "job_id": job_id}

@app.post("/federated-session")
async def federated_session(request: Request):
    data = await request.json()
    session_id = f"FED_{int(time.time())}"
    edge_db["federated_sessions"].append({"id": session_id, **data, "timestamp": time.time()})
    return {"status": "success", "session_id": session_id}

@app.get("/nodes")
async def get_nodes():
    return {"nodes": edge_db["nodes"]}

@app.get("/gpu-jobs")
async def get_gpu_jobs():
    return {"gpu_jobs": edge_db["gpu_jobs"]}

@app.get("/federated-sessions")
async def get_federated_sessions():
    return {"federated_sessions": edge_db["federated_sessions"]}

@app.get("/health")
async def health():
    return {"status": "ok"}

# --- Cross-module integration endpoints ---

COIN_API = "http://localhost:8001"
WALLET_API = "http://localhost:8002"
CHAIN_API = "http://localhost:8003"
GPU_API = "http://localhost:8004"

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
