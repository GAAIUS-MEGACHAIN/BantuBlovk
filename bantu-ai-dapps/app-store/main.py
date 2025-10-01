"""
Bantu App Store
Robust, production-grade logic for Web3 + AI App Store.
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
API_KEY = os.getenv("BANTU_APPSTORE_API_KEY", "changeme")
RATE_LIMIT = int(os.getenv("BANTU_APPSTORE_RATE_LIMIT", 100))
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

app = FastAPI(title="Bantu App Store API", version="1.0")
app_db = {}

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

def ai_app_metadata_suggestion(metadata):
	# Placeholder for AI model integration
	# TODO: Integrate with LLM for app metadata suggestion
	return {"description": f"AI-generated App {uuid.uuid4().hex[:6]}", "tags": ["ai", "web3"]}

@app.post("/register-app")
async def register_app(request: Request, auth: bool = Depends(api_key_dependency)):
	data = await request.json()
	owner = data.get("owner")
	name = data.get("name")
	metadata = data.get("metadata", {})
	ai_suggest = data.get("ai_suggest", False)
	if ai_suggest or not metadata:
		metadata = ai_app_metadata_suggestion({"owner": owner, "name": name})
	app_id = uuid.uuid4().hex
	app_entry = {
		"id": app_id,
		"owner": owner,
		"name": name,
		"metadata": metadata,
		"registered_at": time.time()
	}
	app_db[app_id] = app_entry
	logging.info(f"App registered: {app_entry}")
	return {"status": "success", "app": app_entry}

@app.get("/apps")
async def list_apps(auth: bool = Depends(api_key_dependency)):
	return {"apps": list(app_db.values())}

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
	uvicorn.run("main:app", host="0.0.0.0", port=int(os.getenv("BANTU_APPSTORE_PORT", 8094)), reload=False)

def _test_app_store():
	logging.info("Running App Store tests...")
	from fastapi.testclient import TestClient
	client = TestClient(app)
	headers = {"x-api-key": API_KEY}
	# Test app registration
	resp = client.post("/register-app", json={"owner": "gina", "name": "SuperApp"}, headers=headers)
	assert resp.status_code == 200
	app_entry = resp.json()["app"]
	assert app_entry["owner"] == "gina"
	# Test app listing
	resp2 = client.get("/apps", headers=headers)
	assert resp2.status_code == 200
	apps = resp2.json()["apps"]
	assert any(a["name"] == "SuperApp" for a in apps)
	logging.info("App Store tests passed.")

if __name__ == "__main__":
	import sys
	if "test" in sys.argv:
		_test_app_store()
	else:
		run_server()
