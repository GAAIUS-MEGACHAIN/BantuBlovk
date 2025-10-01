"""
Bantu Wallet
Robust, production-grade logic for web/mobile/AI-assisted wallets.
REST API, and integration.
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
API_KEY = os.getenv("BANTU_WALLET_API_KEY", "changeme")
RATE_LIMIT = int(os.getenv("BANTU_WALLET_RATE_LIMIT", 100))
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

app = FastAPI(title="Bantu Wallet API", version="1.0")
wallet_db = {}
tx_db = {}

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

def ai_wallet_name_suggestion(metadata):
	# Placeholder for AI model integration
	# TODO: Integrate with LLM for wallet name suggestion
	return f"AI_Wallet_{uuid.uuid4().hex[:6]}"

@app.post("/create-wallet")
async def create_wallet(request: Request, auth: bool = Depends(api_key_dependency)):
	data = await request.json()
	owner = data.get("owner")
	name = data.get("name")
	ai_suggest = data.get("ai_suggest", False)
	if ai_suggest or not name:
		name = ai_wallet_name_suggestion({"owner": owner})
	wallet_id = uuid.uuid4().hex
	wallet = {
		"id": wallet_id,
		"owner": owner,
		"name": name,
		"balance": 0,
		"created_at": time.time()
	}
	wallet_db[wallet_id] = wallet
	logging.info(f"Wallet created: {wallet}")
	return {"status": "success", "wallet": wallet}

@app.get("/wallets")
async def list_wallets(auth: bool = Depends(api_key_dependency)):
	return {"wallets": list(wallet_db.values())}

@app.get("/balance/{wallet_id}")
async def get_balance(wallet_id: str, auth: bool = Depends(api_key_dependency)):
	wallet = wallet_db.get(wallet_id)
	if not wallet:
		raise HTTPException(status_code=404, detail="Wallet not found.")
	return {"balance": wallet["balance"]}

@app.post("/transfer")
async def transfer(request: Request, auth: bool = Depends(api_key_dependency)):
	data = await request.json()
	from_wallet = data.get("from_wallet")
	to_wallet = data.get("to_wallet")
	amount = data.get("amount")
	tx_id = uuid.uuid4().hex
	if from_wallet not in wallet_db or to_wallet not in wallet_db:
		raise HTTPException(status_code=404, detail="Wallet not found.")
	if wallet_db[from_wallet]["balance"] < amount:
		raise HTTPException(status_code=400, detail="Insufficient balance.")
	wallet_db[from_wallet]["balance"] -= amount
	wallet_db[to_wallet]["balance"] += amount
	tx = {
		"id": tx_id,
		"from": from_wallet,
		"to": to_wallet,
		"amount": amount,
		"timestamp": time.time()
	}
	tx_db[tx_id] = tx
	logging.info(f"Transfer: {tx}")
	return {"status": "success", "tx": tx}

@app.get("/transactions")
async def list_transactions(auth: bool = Depends(api_key_dependency)):
	return {"transactions": list(tx_db.values())}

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
	uvicorn.run("main:app", host="0.0.0.0", port=int(os.getenv("BANTU_WALLET_PORT", 8093)), reload=False)

def _test_wallet():
	logging.info("Running Wallet tests...")
	from fastapi.testclient import TestClient
	client = TestClient(app)
	headers = {"x-api-key": API_KEY}
	# Test wallet creation
	resp = client.post("/create-wallet", json={"owner": "frank"}, headers=headers)
	assert resp.status_code == 200
	wallet = resp.json()["wallet"]
	assert wallet["owner"] == "frank"
	# Test transfer
	resp2 = client.post("/create-wallet", json={"owner": "alice"}, headers=headers)
	wallet2 = resp2.json()["wallet"]
	wallet_db[wallet["id"]]["balance"] = 100
	resp3 = client.post("/transfer", json={"from_wallet": wallet["id"], "to_wallet": wallet2["id"], "amount": 50}, headers=headers)
	assert resp3.status_code == 200
	tx = resp3.json()["tx"]
	assert tx["amount"] == 50
	logging.info("Wallet tests passed.")

if __name__ == "__main__":
	import sys
	if "test" in sys.argv:
		_test_wallet()
	else:
		run_server()
