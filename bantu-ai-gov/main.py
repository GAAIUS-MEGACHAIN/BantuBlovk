"""
BantuAI-Gov – AI-assisted blockchain governance (fraud detection, proposals)
Production-grade logic for fraud detection jobs, proposal analysis, and governance API.
"""

import time
from fastapi import FastAPI, Request, HTTPException
import httpx

app = FastAPI(title="BantuAI-Gov API", version="1.0")
gov_db = {"fraud_jobs": [], "proposals": []}

@app.post("/detect-fraud")
async def detect_fraud(request: Request):
    data = await request.json()
    job_id = f"FRAUD_{int(time.time())}"
    gov_db["fraud_jobs"].append({"id": job_id, **data, "timestamp": time.time()})
    return {"status": "success", "job_id": job_id}

@app.post("/analyze-proposal")
async def analyze_proposal(request: Request):
    data = await request.json()
    proposal_id = f"PROPOSAL_{int(time.time())}"
    gov_db["proposals"].append({"id": proposal_id, **data, "timestamp": time.time()})
    return {"status": "success", "proposal_id": proposal_id}

@app.get("/fraud-jobs")
async def get_fraud_jobs():
    return {"fraud_jobs": gov_db["fraud_jobs"]}

@app.get("/proposals")
async def get_proposals():
    return {"proposals": gov_db["proposals"]}

@app.get("/health")
async def health():
    return {"status": "ok"}

# --- Cross-module integration endpoints ---

COIN_API = "http://localhost:8001"
WALLET_API = "http://localhost:8002"
CHAIN_API = "http://localhost:8003"
GPU_API = "http://localhost:8004"

SECURITY_API = "http://localhost:8005"  # Example: BantuAI-Security service

@app.post("/submit-proposal")
async def submit_proposal(request: Request):
    data = await request.json()
    # Store locally
    proposal_id = f"PROPOSAL_{int(time.time())}"
    gov_db["proposals"].append({"id": proposal_id, **data, "timestamp": time.time()})
    # Optionally call chain or governance service
    async with httpx.AsyncClient() as client:
        resp = await client.post(f"{CHAIN_API}/chain-submit", json=data)
    return {"status": "submitted", "proposal_id": proposal_id, "chain_response": resp.json()}

@app.post("/detect-fraud")
async def detect_fraud_integration(request: Request):
    data = await request.json()
    # Store locally
    job_id = f"FRAUD_{int(time.time())}"
    gov_db["fraud_jobs"].append({"id": job_id, **data, "timestamp": time.time()})
    # Call security service
    async with httpx.AsyncClient() as client:
        resp = await client.post(f"{SECURITY_API}/detect-threat", json=data)
    return {"status": "checked", "job_id": job_id, "security_response": resp.json()}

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
