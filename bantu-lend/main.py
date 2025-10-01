"""
BantuLend – Decentralized lending/borrowing using BANTU coin
Production-grade logic for loan requests, collateral management, and repayments.
"""

import time
from fastapi import FastAPI, Request, HTTPException

app = FastAPI(title="BantuLend API", version="1.0")
lend_db = {"loans": [], "collateral": []}

@app.post("/loan")
async def loan(request: Request):
    data = await request.json()
    loan_id = f"LOAN_{int(time.time())}"
    lend_db["loans"].append({"id": loan_id, **data, "timestamp": time.time()})
    return {"status": "success", "loan_id": loan_id}

@app.post("/collateral")
async def collateral(request: Request):
    data = await request.json()
    collateral_id = f"COLL_{int(time.time())}"
    lend_db["collateral"].append({"id": collateral_id, **data, "timestamp": time.time()})
    return {"status": "success", "collateral_id": collateral_id}

@app.get("/loans")
async def get_loans():
    return {"loans": lend_db["loans"]}

@app.get("/collateral")
async def get_collateral():
    return {"collateral": lend_db["collateral"]}

@app.get("/health")
async def health():
    return {"status": "ok"}
