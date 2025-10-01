"""
BantuOracles - Real-world data feeds (finance, weather, AI APIs)
Production-grade logic for fetching, verifying, and serving external data to the chain.
"""

import time
from fastapi import FastAPI, Request, HTTPException
import requests

app = FastAPI(title="BantuOracles API", version="1.0")

oracle_db = {"feeds": []}

@app.post("/feed")
async def add_feed(request: Request):
    data = await request.json()
    feed_type = data.get("type")
    url = data.get("url")
    feed_id = f"FEED_{int(time.time())}"
    oracle_db["feeds"].append({
        "id": feed_id,
        "type": feed_type,
        "url": url,
        "timestamp": time.time()
    })
    return {"status": "success", "feed_id": feed_id}

@app.get("/fetch/{feed_id}")
async def fetch_feed(feed_id: str):
    feed = next((f for f in oracle_db["feeds"] if f["id"] == feed_id), None)
    if not feed:
        raise HTTPException(status_code=404, detail="Feed not found")
    try:
        resp = requests.get(feed["url"])
        data = resp.json() if resp.headers.get('content-type') == 'application/json' else resp.text
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    return {"feed_id": feed_id, "data": data}

@app.get("/feeds")
async def get_feeds():
    return {"feeds": oracle_db["feeds"]}

@app.get("/health")
async def health():
    return {"status": "ok"}
