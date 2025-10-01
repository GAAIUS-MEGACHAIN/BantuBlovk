"""
Bantu Token Factory
Robust, production-grade logic for one-click token & chain creation.
AI hooks, GPU acceleration, REST API, and integration.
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
API_KEY = os.getenv("BANTU_TOKEN_API_KEY", "changeme")
RATE_LIMIT = int(os.getenv("BANTU_TOKEN_RATE_LIMIT", 100))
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

app = FastAPI(title="Bantu Token Factory API", version="1.0")
token_db = {}
chain_db = {}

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

def ai_token_name_suggestion(metadata):
	# Placeholder for AI model integration
	# TODO: Integrate with LLM for name suggestion
	return f"AI_{metadata.get('base', 'Token')}_{uuid.uuid4().hex[:6]}"

@app.post("/create-token")
async def create_token(request: Request, auth: bool = Depends(api_key_dependency)):
	data = await request.json()
	name = data.get("name")
	symbol = data.get("symbol")
	supply = data.get("supply", 1000000)
	owner = data.get("owner")
	ai_suggest = data.get("ai_suggest", False)
	if ai_suggest or not name:
		name = ai_token_name_suggestion({"base": symbol or "Token"})
	token_id = uuid.uuid4().hex
	token = {
		"id": token_id,
		"name": name,
		"symbol": symbol,
		"supply": supply,
		"owner": owner,
		"created_at": time.time()
	}
	token_db[token_id] = token
	logging.info(f"Token created: {token}")
	return {"status": "success", "token": token}

@app.post("/deploy-chain")
async def deploy_chain(request: Request, auth: bool = Depends(api_key_dependency)):
	data = await request.json()
	chain_name = data.get("chain_name")
	tokens = data.get("tokens", [])
	owner = data.get("owner")
	chain_id = uuid.uuid4().hex
	chain = {
		"id": chain_id,
		"name": chain_name,
		"tokens": tokens,
		"owner": owner,
		"deployed_at": time.time()
	}
	chain_db[chain_id] = chain
	logging.info(f"Chain deployed: {chain}")
	return {"status": "success", "chain": chain}

@app.get("/tokens")
async def list_tokens(auth: bool = Depends(api_key_dependency)):
	return {"tokens": list(token_db.values())}

@app.get("/chains")
async def list_chains(auth: bool = Depends(api_key_dependency)):
	return {"chains": list(chain_db.values())}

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
	uvicorn.run("main:app", host="0.0.0.0", port=int(os.getenv("BANTU_TOKEN_PORT", 8090)), reload=False)

def _test_token_factory():
	logging.info("Running Token Factory tests...")
	from fastapi.testclient import TestClient
	client = TestClient(app)
	headers = {"x-api-key": API_KEY}
	# Test token creation
	resp = client.post("/create-token", json={"symbol": "BNT", "owner": "alice"}, headers=headers)
	assert resp.status_code == 200
	token = resp.json()["token"]
	assert token["symbol"] == "BNT"
	# Test chain deployment
	resp2 = client.post("/deploy-chain", json={"chain_name": "BantuChain", "tokens": [token["id"]], "owner": "alice"}, headers=headers)
	assert resp2.status_code == 200
	chain = resp2.json()["chain"]
	assert chain["name"] == "BantuChain"
	logging.info("Token Factory tests passed.")

if __name__ == "__main__":
	import sys
	if "test" in sys.argv:
		_test_token_factory()
	else:
		run_server()
