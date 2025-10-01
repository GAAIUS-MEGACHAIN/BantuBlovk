"""
BantuAI-Chain - Marketplace for AI models (text, vision, speech)
Production-grade logic for model listing, purchase, and usage tracking.
"""

import time
from fastapi import FastAPI, Request, HTTPException

app = FastAPI(title="BantuAI-Chain API", version="1.0")
ai_chain_db = {"models": [], "purchases": []}

@app.post("/list-model")
async def list_model(request: Request):
    data = await request.json()
    name = data.get("name")
    category = data.get("category")
    price = data.get("price")
    owner = data.get("owner")
    model_id = f"MODEL_{int(time.time())}"
    ai_chain_db["models"].append({
        "id": model_id,
        "name": name,
        "category": category,
        "price": price,
        "owner": owner,
        "timestamp": time.time()
    })
    return {"status": "success", "model_id": model_id}

@app.post("/purchase")
async def purchase(request: Request):
    data = await request.json()
    model_id = data.get("model_id")
    buyer = data.get("buyer")
    ai_chain_db["purchases"].append({
        "model_id": model_id,
        "buyer": buyer,
        "timestamp": time.time()
    })
    return {"status": "success"}

@app.get("/models")
async def get_models():
    return {"models": ai_chain_db["models"]}

@app.get("/purchases")
async def get_purchases():
    return {"purchases": ai_chain_db["purchases"]}

@app.get("/health")
async def health():
    return {"status": "ok"}
