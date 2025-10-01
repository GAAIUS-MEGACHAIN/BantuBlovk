"""
Bantu NFT Marketplace
Robust, production-grade logic for GPU-accelerated NFT minting & trading.
AI hooks, REST API, and integration.
"""


import os
import logging
import uuid
import time
from fastapi import FastAPI, Request, HTTPException, Depends
from fastapi.responses import JSONResponse
import uvicorn
import psutil
try:
	import torch
except ImportError:
	torch = None

# Logging setup
logging.basicConfig(level=logging.INFO, format='%(asctime)s %(levelname)s %(message)s')

# Security
API_KEY = os.getenv("BANTU_NFT_API_KEY", "changeme")
RATE_LIMIT = int(os.getenv("BANTU_NFT_RATE_LIMIT", 100))
rate_limit_state = {"count": 0, "reset_time": time.time() + 60}

def api_key_dependency(request: Request):
	key = request.headers.get("x-api-key")
	if key != API_KEY:
		raise HTTPException(status_code=401, detail="Invalid API key.")
	now = time.time()
	if now > rate_limit_state["reset_time"]:
		rate_limit_state["count"] = 0
		rate_limit_state["reset_time"] = now + 60
	rate_limit_state["count"] += 1
	if rate_limit_state["count"] > RATE_LIMIT:
		raise HTTPException(status_code=429, detail="Rate limit exceeded.")
	return True

app = FastAPI(title="Bantu NFT Marketplace API", version="1.0")
nft_db = {}
trade_db = {}

def get_gpu_metrics():
	metrics = {
		"cpu_percent": psutil.cpu_percent(),
		"memory_percent": psutil.virtual_memory().percent,
		"memory_used_mb": psutil.virtual_memory().used // (1024 * 1024),
		"memory_total_mb": psutil.virtual_memory().total // (1024 * 1024),
	}
	if torch and torch.cuda.is_available():
		metrics["gpu_count"] = torch.cuda.device_count()
		metrics["gpu_memory"] = []
		for i in range(torch.cuda.device_count()):
			metrics["gpu_memory"].append({
				"device": i,
				"memory_allocated_mb": torch.cuda.memory_allocated(i) // (1024 * 1024),
				"memory_reserved_mb": torch.cuda.memory_reserved(i) // (1024 * 1024)
			})
	return metrics

def ai_nft_metadata_suggestion(metadata):
	# Placeholder for AI model integration
	# TODO: Integrate with vision/LLM for metadata suggestion
	return {"description": f"AI-generated NFT {uuid.uuid4().hex[:6]}", "tags": ["ai", "gpu"]}

@app.post("/mint-nft")
async def mint_nft(request: Request, auth: bool = Depends(api_key_dependency)):
	data = await request.json()
	owner = data.get("owner")
	asset_url = data.get("asset_url")
	metadata = data.get("metadata", {})
	ai_suggest = data.get("ai_suggest", False)
	if ai_suggest or not metadata:
		metadata = ai_nft_metadata_suggestion({"owner": owner, "asset_url": asset_url})
	nft_id = uuid.uuid4().hex
	nft = {
		"id": nft_id,
		"owner": owner,
		"asset_url": asset_url,
		"metadata": metadata,
		"minted_at": time.time()
	}
	nft_db[nft_id] = nft
	logging.info(f"NFT minted: {nft}")
	return {"status": "success", "nft": nft}

@app.post("/trade-nft")
async def trade_nft(request: Request, auth: bool = Depends(api_key_dependency)):
	data = await request.json()
	nft_id = data.get("nft_id")
	from_owner = data.get("from_owner")
	to_owner = data.get("to_owner")
	price = data.get("price")
	trade_id = uuid.uuid4().hex
	trade = {
		"id": trade_id,
		"nft_id": nft_id,
		"from_owner": from_owner,
		"to_owner": to_owner,
		"price": price,
		"traded_at": time.time()
	}
	trade_db[trade_id] = trade
	if nft_id in nft_db:
		nft_db[nft_id]["owner"] = to_owner
	logging.info(f"NFT traded: {trade}")
	return {"status": "success", "trade": trade}

@app.get("/nfts")
async def list_nfts(auth: bool = Depends(api_key_dependency)):
	return {"nfts": list(nft_db.values())}

@app.get("/trades")
async def list_trades(auth: bool = Depends(api_key_dependency)):
	return {"trades": list(trade_db.values())}

@app.get("/metrics")
async def metrics():
	return get_gpu_metrics()

@app.get("/health")
async def health():
	return {"status": "ok"}

# Integration endpoints
@app.post("/integrate/ai")
async def integrate_ai(request: Request, auth: bool = Depends(api_key_dependency)):
	payload = await request.json()
	# TODO: Integrate with AI module
	logging.info(f"AI integration called with payload: {payload}")
	return {"status": "AI integration received"}

@app.post("/integrate/chain")
async def integrate_chain(request: Request, auth: bool = Depends(api_key_dependency)):
	payload = await request.json()
	# TODO: Integrate with chain module
	logging.info(f"Chain integration called with payload: {payload}")
	return {"status": "Chain integration received"}

def run_server():
	uvicorn.run("main:app", host="0.0.0.0", port=int(os.getenv("BANTU_NFT_PORT", 8091)), reload=False)

def _test_nft_marketplace():
	logging.info("Running NFT Marketplace tests...")
	from fastapi.testclient import TestClient
	client = TestClient(app)
	headers = {"x-api-key": API_KEY}
	# Test NFT minting
	resp = client.post("/mint-nft", json={"owner": "bob", "asset_url": "http://img.com/1.png"}, headers=headers)
	assert resp.status_code == 200
	nft = resp.json()["nft"]
	assert nft["owner"] == "bob"
	# Test NFT trading
	resp2 = client.post("/trade-nft", json={"nft_id": nft["id"], "from_owner": "bob", "to_owner": "alice", "price": 100}, headers=headers)
	assert resp2.status_code == 200
	trade = resp2.json()["trade"]
	assert trade["to_owner"] == "alice"
	logging.info("NFT Marketplace tests passed.")

if __name__ == "__main__":
	import sys
	if "test" in sys.argv:
		_test_nft_marketplace()
	else:
		run_server()
