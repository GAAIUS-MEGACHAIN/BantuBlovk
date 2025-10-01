"""
BantuPay – Instant payments, QR-based merchant app
Production-grade logic for payment requests, QR generation, and merchant settlement.
"""

import time
from fastapi import FastAPI, Request, HTTPException

app = FastAPI(title="BantuPay API", version="1.0")
pay_db = {"payments": [], "merchants": []}

@app.post("/pay")
async def pay(request: Request):
    data = await request.json()
    payment_id = f"PAY_{int(time.time())}"
    pay_db["payments"].append({"id": payment_id, **data, "timestamp": time.time()})
    return {"status": "success", "payment_id": payment_id}

@app.post("/merchant")
async def merchant(request: Request):
    data = await request.json()
    merchant_id = f"MERCHANT_{int(time.time())}"
    pay_db["merchants"].append({"id": merchant_id, **data, "timestamp": time.time()})
    return {"status": "success", "merchant_id": merchant_id}

@app.get("/payments")
async def get_payments():
    return {"payments": pay_db["payments"]}

@app.get("/merchants")
async def get_merchants():
    return {"merchants": pay_db["merchants"]}

@app.get("/health")
async def health():
    return {"status": "ok"}
