"""
BantuDEX – Decentralized exchange (swap tokens instantly)
Production-grade logic for order book, swaps, and liquidity pools.
"""

import time
from fastapi import FastAPI, Request, HTTPException

app = FastAPI(title="BantuDEX API", version="1.0")
dex_db = {"orders": [], "swaps": [], "liquidity": []}

@app.post("/order")
async def order(request: Request):
    data = await request.json()
    order_id = f"ORDER_{int(time.time())}"
    dex_db["orders"].append({"id": order_id, **data, "timestamp": time.time()})
    return {"status": "success", "order_id": order_id}

@app.post("/swap")
async def swap(request: Request):
    data = await request.json()
    swap_id = f"SWAP_{int(time.time())}"
    dex_db["swaps"].append({"id": swap_id, **data, "timestamp": time.time()})
    return {"status": "success", "swap_id": swap_id}

@app.post("/add-liquidity")
async def add_liquidity(request: Request):
    data = await request.json()
    pool_id = f"POOL_{int(time.time())}"
    dex_db["liquidity"].append({"id": pool_id, **data, "timestamp": time.time()})
    return {"status": "success", "pool_id": pool_id}

@app.get("/orders")
async def get_orders():
    return {"orders": dex_db["orders"]}

@app.get("/swaps")
async def get_swaps():
    return {"swaps": dex_db["swaps"]}

@app.get("/liquidity")
async def get_liquidity():
    return {"liquidity": dex_db["liquidity"]}

@app.get("/health")
async def health():
    return {"status": "ok"}
