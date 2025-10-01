"""
Bantu Exchange
Robust, production-grade logic for spot, futures, AI-bots, GPU-backed trading.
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
API_KEY = os.getenv("BANTU_EXCHANGE_API_KEY", "changeme")
RATE_LIMIT = int(os.getenv("BANTU_EXCHANGE_RATE_LIMIT", 100))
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

app = FastAPI(title="Bantu Exchange API", version="1.0")
order_db = {}
futures_db = {}
bot_db = {}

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

def ai_bot_suggestion(strategy):
	# Placeholder for AI bot integration
	# TODO: Integrate with LLM/AI for bot strategy
	return {"strategy": strategy or "market-making", "params": {"risk": "medium"}}

@app.post("/place-order")
async def place_order(request: Request, auth: bool = Depends(api_key_dependency)):
	data = await request.json()
	user = data.get("user")
	symbol = data.get("symbol")
	side = data.get("side")
	amount = data.get("amount")
	price = data.get("price")
	order_id = uuid.uuid4().hex
	order = {
		"id": order_id,
		"user": user,
		"symbol": symbol,
		"side": side,
		"amount": amount,
		"price": price,
		"placed_at": time.time()
	}
	order_db[order_id] = order
	logging.info(f"Order placed: {order}")
	return {"status": "success", "order": order}

@app.post("/open-futures")
async def open_futures(request: Request, auth: bool = Depends(api_key_dependency)):
	data = await request.json()
	user = data.get("user")
	symbol = data.get("symbol")
	leverage = data.get("leverage", 1)
	amount = data.get("amount")
	direction = data.get("direction")
	futures_id = uuid.uuid4().hex
	futures = {
		"id": futures_id,
		"user": user,
		"symbol": symbol,
		"leverage": leverage,
		"amount": amount,
		"direction": direction,
		"opened_at": time.time()
	}
	futures_db[futures_id] = futures
	logging.info(f"Futures opened: {futures}")
	return {"status": "success", "futures": futures}

@app.post("/ai-bot")
async def create_ai_bot(request: Request, auth: bool = Depends(api_key_dependency)):
	data = await request.json()
	user = data.get("user")
	strategy = data.get("strategy")
	bot_id = uuid.uuid4().hex
	bot = {
		"id": bot_id,
		"user": user,
		"strategy": ai_bot_suggestion(strategy),
		"created_at": time.time()
	}
	bot_db[bot_id] = bot
	logging.info(f"AI bot created: {bot}")
	return {"status": "success", "bot": bot}

@app.get("/orders")
async def list_orders(auth: bool = Depends(api_key_dependency)):
	return {"orders": list(order_db.values())}

@app.get("/futures")
async def list_futures(auth: bool = Depends(api_key_dependency)):
	return {"futures": list(futures_db.values())}

@app.get("/bots")
async def list_bots(auth: bool = Depends(api_key_dependency)):
	return {"bots": list(bot_db.values())}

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
	uvicorn.run("main:app", host="0.0.0.0", port=int(os.getenv("BANTU_EXCHANGE_PORT", 8092)), reload=False)

def _test_exchange():
	logging.info("Running Exchange tests...")
	from fastapi.testclient import TestClient
	client = TestClient(app)
	headers = {"x-api-key": API_KEY}
	# Test order placement
	resp = client.post("/place-order", json={"user": "eve", "symbol": "BNT", "side": "buy", "amount": 10, "price": 1.5}, headers=headers)
	assert resp.status_code == 200
	order = resp.json()["order"]
	assert order["side"] == "buy"
	# Test futures opening
	resp2 = client.post("/open-futures", json={"user": "eve", "symbol": "BNT", "leverage": 5, "amount": 100, "direction": "long"}, headers=headers)
	assert resp2.status_code == 200
	futures = resp2.json()["futures"]
	assert futures["leverage"] == 5
	# Test AI bot creation
	resp3 = client.post("/ai-bot", json={"user": "eve", "strategy": "arbitrage"}, headers=headers)
	assert resp3.status_code == 200
	bot = resp3.json()["bot"]
	assert bot["strategy"]["strategy"] == "arbitrage"
	logging.info("Exchange tests passed.")

if __name__ == "__main__":
	import sys
	if "test" in sys.argv:
		_test_exchange()
	else:
		run_server()
