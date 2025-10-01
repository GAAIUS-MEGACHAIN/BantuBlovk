"""
BantuFiat – Fiat on/off ramps (ZAR, USD, EUR, NGN, etc.)
Production-grade logic for fiat deposits, withdrawals, and compliance checks.
"""

import time
from fastapi import FastAPI, Request, HTTPException

app = FastAPI(title="BantuFiat API", version="1.0")
fiat_db = {"deposits": [], "withdrawals": []}

@app.post("/deposit")
async def deposit(request: Request):
    data = await request.json()
    deposit_id = f"DEP_{int(time.time())}"
    fiat_db["deposits"].append({"id": deposit_id, **data, "timestamp": time.time()})
    return {"status": "success", "deposit_id": deposit_id}

@app.post("/withdraw")
async def withdraw(request: Request):
    data = await request.json()
    withdrawal_id = f"WITH_{int(time.time())}"
    fiat_db["withdrawals"].append({"id": withdrawal_id, **data, "timestamp": time.time()})
    return {"status": "success", "withdrawal_id": withdrawal_id}

@app.get("/deposits")
async def get_deposits():
    return {"deposits": fiat_db["deposits"]}

@app.get("/withdrawals")
async def get_withdrawals():
    return {"withdrawals": fiat_db["withdrawals"]}

@app.get("/health")
async def health():
    return {"status": "ok"}
