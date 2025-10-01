"""
BantuExplorer – View all transactions, blocks, mining, GPU rentals
Production-grade logic for chain data indexing, explorer API, and GPU rental tracking.
"""

import time
from fastapi import FastAPI, Request, HTTPException

app = FastAPI(title="BantuExplorer API", version="1.0")
explorer_db = {"blocks": [], "transactions": [], "gpu_rentals": []}

@app.post("/add-block")
async def add_block(request: Request):
    data = await request.json()
    block_id = f"BLOCK_{int(time.time())}"
    explorer_db["blocks"].append({"id": block_id, **data, "timestamp": time.time()})
    return {"status": "success", "block_id": block_id}

@app.post("/add-transaction")
async def add_transaction(request: Request):
    data = await request.json()
    tx_id = f"TX_{int(time.time())}"
    explorer_db["transactions"].append({"id": tx_id, **data, "timestamp": time.time()})
    return {"status": "success", "tx_id": tx_id}

@app.post("/rent-gpu")
async def rent_gpu(request: Request):
    data = await request.json()
    rental_id = f"RENT_{int(time.time())}"
    explorer_db["gpu_rentals"].append({"id": rental_id, **data, "timestamp": time.time()})
    return {"status": "success", "rental_id": rental_id}

@app.get("/blocks")
async def get_blocks():
    return {"blocks": explorer_db["blocks"]}

@app.get("/transactions")
async def get_transactions():
    return {"transactions": explorer_db["transactions"]}

@app.get("/gpu-rentals")
async def get_gpu_rentals():
    return {"gpu_rentals": explorer_db["gpu_rentals"]}

@app.get("/health")
async def health():
    return {"status": "ok"}
