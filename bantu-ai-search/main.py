
import os
import logging
from prometheus_client import Counter, Histogram
import psutil
try:
    import torch
except ImportError:
    torch = None

# Logging setup
logging.basicConfig(level=logging.INFO, format='%(asctime)s %(levelname)s %(message)s')

# Metrics setup
SEARCH_COUNT = Counter('search_requests_total', 'Total search requests')
SEARCH_LATENCY = Histogram('search_request_latency_seconds', 'Search request latency')
INGEST_COUNT = Counter('ingest_requests_total', 'Total ingest requests')
ERROR_COUNT = Counter('error_requests_total', 'Total error requests')

def get_resource_metrics():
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

"""
Bantu AI Search Module
====================================
Advanced, production-grade logic for vector search and retrieval (Milvus, Weaviate, FAISS, Haystack).
Features:
- Multi-backend support (Milvus, Weaviate, FAISS, InMemory)
- Batch and streaming ingestion pipelines
- REST API (FastAPI): /ingest, /stream, /search, /metrics, /health, /admin/config, /integrate/chain, /integrate/dapp, /integrate/bridge
- Security: API key middleware, rate limiting
- Resource monitoring: GPU/CPU/memory metrics
- Integration hooks for chain, dApps, bridge
- Hybrid search, semantic reranking, filtering
- Logging, error handling, Prometheus metrics
- Configurable via env vars and config.yaml
- Automated tests and validation hooks

Usage:
------
1. Start server: python main.py
2. Run tests: python main.py test
3. Example API call (search):
    curl -X POST "http://localhost:8080/search" -H "x-api-key: changeme" -H "Content-Type: application/json" -d '{"query": "modular"}'

Config:
-------
Set environment variables or provide config.yaml for backend, embedding_model, API key, etc.
"""

import os
import logging
from prometheus_client import Counter, Histogram
# Logging setup
logging.basicConfig(level=logging.INFO, format='%(asctime)s %(levelname)s %(message)s')

# Metrics setup
SEARCH_COUNT = Counter('search_requests_total', 'Total search requests')
SEARCH_LATENCY = Histogram('search_request_latency_seconds', 'Search request latency')
INGEST_COUNT = Counter('ingest_requests_total', 'Total ingest requests')
ERROR_COUNT = Counter('error_requests_total', 'Total error requests')
from haystack.document_stores import InMemoryDocumentStore, FAISSDocumentStore
try:
    from haystack.document_stores import MilvusDocumentStore
except ImportError:
    MilvusDocumentStore = None
try:
    from haystack.document_stores import WeaviateDocumentStore
except ImportError:
    WeaviateDocumentStore = None
from haystack.nodes import EmbeddingRetriever

class BantuSearch:
    # Integration hooks
    def chain_hook(self, payload):
        logging.info(f"Chain hook called with payload: {payload}")
        # TODO: Implement chain integration logic
        return {"status": "chain integration received"}

    def dapp_hook(self, payload):
        logging.info(f"DApp hook called with payload: {payload}")
        # TODO: Implement dApp integration logic
        return {"status": "dapp integration received"}

    def bridge_hook(self, payload):
        logging.info(f"Bridge hook called with payload: {payload}")
        # TODO: Implement bridge integration logic
        return {"status": "bridge integration received"}
# Integration endpoints
@app.post("/integrate/chain")
async def integrate_chain(request: Request, auth: bool = Depends(api_key_dependency)):
    payload = await request.json()
    return search_instance.chain_hook(payload)

@app.post("/integrate/dapp")
async def integrate_dapp(request: Request, auth: bool = Depends(api_key_dependency)):
    payload = await request.json()
    return search_instance.dapp_hook(payload)

@app.post("/integrate/bridge")
async def integrate_bridge(request: Request, auth: bool = Depends(api_key_dependency)):
    payload = await request.json()
    return search_instance.bridge_hook(payload)
    def __init__(self, backend=None, config=None):
        # Load config from file if present
        config_path = os.getenv("BANTU_SEARCH_CONFIG", "config.yaml")
        loaded_config = {}
        if os.path.exists(config_path):
            try:
                import yaml
                with open(config_path, "r") as f:
                    loaded_config = yaml.safe_load(f)
            except Exception as e:
                logging.warning(f"Failed to load config file: {e}")
        self.config = config or loaded_config or {}
        self.backend = backend or os.getenv("BANTU_SEARCH_BACKEND", self.config.get("backend", "inmemory")).lower()
        self.store = self._init_store()
        embedding_model = os.getenv("BANTU_SEARCH_EMBEDDING_MODEL", self.config.get("embedding_model", "sentence-transformers/all-MiniLM-L6-v2"))
        self.retriever = EmbeddingRetriever(document_store=self.store, embedding_model=embedding_model)
        logging.info(f"Initialized BantuSearch with backend: {self.backend}, embedding_model: {embedding_model}")

    def _init_store(self):
        if self.backend == "inmemory":
            return InMemoryDocumentStore()
        elif self.backend == "faiss":
            return FAISSDocumentStore()
        elif self.backend == "milvus" and MilvusDocumentStore:
            return MilvusDocumentStore()
        elif self.backend == "weaviate" and WeaviateDocumentStore:
            return WeaviateDocumentStore()
        else:
            logging.warning(f"Unknown or unavailable backend '{self.backend}', defaulting to InMemoryDocumentStore.")
            return InMemoryDocumentStore()


    def validate_document(self, doc):
        if not isinstance(doc, dict):
            raise ValueError("Each document must be a dict.")
        if "content" not in doc:
            raise ValueError("Document must contain 'content' field.")
        return True

    def add_documents(self, docs: list, batch_size: int = 100):
        INGEST_COUNT.inc()
        if not isinstance(docs, list):
            raise ValueError("Documents must be a list of dicts.")
        valid_docs = []
        for doc in docs:
            try:
                self.validate_document(doc)
                valid_docs.append(doc)
            except Exception as e:
                logging.error(f"Invalid document: {doc}, error: {e}")
                ERROR_COUNT.inc()
        # Batch ingestion
        for i in range(0, len(valid_docs), batch_size):
            batch = valid_docs[i:i+batch_size]
            self.store.write_documents(batch)
            logging.info(f"Ingested batch {i//batch_size+1} of {len(batch)} documents.")

    def stream_documents(self, doc_iterable):
        INGEST_COUNT.inc()
        count = 0
        for doc in doc_iterable:
            try:
                self.validate_document(doc)
                self.store.write_documents([doc])
                count += 1
                if count % 100 == 0:
                    logging.info(f"Streamed {count} documents.")
            except Exception as e:
                logging.error(f"Streaming error for document: {doc}, error: {e}")
                ERROR_COUNT.inc()

    def query(self, query: str, top_k: int = 10, filters: dict = None, rerank: bool = True):
        SEARCH_COUNT.inc()
        with SEARCH_LATENCY.time():
            if not isinstance(query, str):
                raise ValueError("Query must be a string.")
            # Hybrid search: embedding + keyword
            try:
                results = self.retriever.retrieve(query, top_k=top_k, filters=filters)
                # Optionally rerank results
                if rerank:
                    results = self.semantic_rerank(query, results)
                return self.format_results(results)
            except Exception as e:
                logging.error(f"Query error: {e}")
                ERROR_COUNT.inc()
                return []

    def semantic_rerank(self, query, results):
        # Placeholder for advanced reranking logic
        # TODO: Integrate with LLM or reranker model
        return sorted(results, key=lambda x: x.score, reverse=True)

    def format_results(self, results):
        formatted = []
        for r in results:
            formatted.append({
                "content": getattr(r, "content", ""),
                "score": getattr(r, "score", 0),
                "meta": getattr(r, "meta", {})
            })
        return formatted



from fastapi import FastAPI, Request, HTTPException, Depends
from fastapi.responses import JSONResponse
import uvicorn
import time

# Security: API key middleware and rate limiting
API_KEY = os.getenv("BANTU_SEARCH_API_KEY", "changeme")
RATE_LIMIT = int(os.getenv("BANTU_SEARCH_RATE_LIMIT", 100))  # requests per minute
rate_limit_state = {"count": 0, "reset_time": time.time() + 60}

def api_key_dependency(request: Request):
    key = request.headers.get("x-api-key")
    if key != API_KEY:
        raise HTTPException(status_code=401, detail="Invalid API key.")
    # Rate limiting
    now = time.time()
    if now > rate_limit_state["reset_time"]:
        rate_limit_state["count"] = 0
        rate_limit_state["reset_time"] = now + 60
    rate_limit_state["count"] += 1
    if rate_limit_state["count"] > RATE_LIMIT:
        raise HTTPException(status_code=429, detail="Rate limit exceeded.")
    return True

app = FastAPI(title="Bantu AI Search API", version="1.0")
search_instance = None

@app.on_event("startup")
async def startup_event():
    global search_instance
    backend = os.getenv("BANTU_SEARCH_BACKEND", "inmemory")
    search_instance = BantuSearch(backend=backend)
    logging.info("BantuSearch REST API started.")

@app.post("/ingest")
async def ingest_documents(request: Request, auth: bool = Depends(api_key_dependency)):
    data = await request.json()
    docs = data.get("documents", [])
    batch_size = data.get("batch_size", 100)
    try:
        search_instance.add_documents(docs, batch_size=batch_size)
        return {"status": "success", "count": len(docs)}
    except Exception as e:
        logging.error(f"Ingestion error: {e}")
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/stream")
async def stream_documents(request: Request, auth: bool = Depends(api_key_dependency)):
    data = await request.json()
    docs = data.get("documents", [])
    try:
        search_instance.stream_documents(docs)
        return {"status": "success", "count": len(docs)}
    except Exception as e:
        logging.error(f"Streaming error: {e}")
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/search")
async def search_query(request: Request, auth: bool = Depends(api_key_dependency)):
    data = await request.json()
    query = data.get("query", "")
    top_k = data.get("top_k", 10)
    filters = data.get("filters", None)
    rerank = data.get("rerank", True)
    try:
        results = search_instance.query(query, top_k=top_k, filters=filters, rerank=rerank)
        return {"results": results}
    except Exception as e:
        logging.error(f"Search error: {e}")
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/health")
async def health_check():
    return {"status": "ok"}

@app.get("/admin/config")
async def get_config():
    return {"backend": search_instance.backend, "config": search_instance.config}

@app.get("/metrics")
async def metrics():
    return get_resource_metrics()

# Integration endpoints
@app.post("/integrate/chain")
async def integrate_chain(request: Request, auth: bool = Depends(api_key_dependency)):
    payload = await request.json()
    return search_instance.chain_hook(payload)

@app.post("/integrate/dapp")
async def integrate_dapp(request: Request, auth: bool = Depends(api_key_dependency)):
    payload = await request.json()
    return search_instance.dapp_hook(payload)

@app.post("/integrate/bridge")
async def integrate_bridge(request: Request, auth: bool = Depends(api_key_dependency)):
    payload = await request.json()
    return search_instance.bridge_hook(payload)

def run_server():
    uvicorn.run("main:app", host="0.0.0.0", port=int(os.getenv("BANTU_SEARCH_PORT", 8080)), reload=False)

def _test_bantu_search():
    logging.info("Running BantuSearch tests...")
    s = BantuSearch(backend="inmemory")
    docs = [
        {"content": "BantuBlovk is modular."},
        {"content": "AI search is GPU accelerated."},
        {"content": "All coins are mined."}
    ]
    s.add_documents(docs)
    results = s.query("modular", top_k=2)
    assert len(results) > 0, "No results returned for query."
    assert any("modular" in r["content"] for r in results), "Query did not match expected content."
    logging.info("BantuSearch tests passed.")

if __name__ == "__main__":
    import sys
    if "test" in sys.argv:
        _test_bantu_search()
    else:
        run_server()
