"""
BantuDAO - Decentralized governance for proposals + voting
Production-grade logic for proposal submission, voting, and result tallying.
"""

import time
from fastapi import FastAPI, Request, HTTPException
from fastapi.responses import JSONResponse

app = FastAPI(title="BantuDAO API", version="1.0")

dao_db = {"proposals": [], "votes": {}}

@app.post("/propose")
async def propose(request: Request):
    data = await request.json()
    title = data.get("title")
    description = data.get("description")
    proposer = data.get("proposer")
    proposal_id = f"PRO_{int(time.time())}"
    dao_db["proposals"].append({
        "id": proposal_id,
        "title": title,
        "description": description,
        "proposer": proposer,
        "timestamp": time.time()
    })
    dao_db["votes"][proposal_id] = {}
    return {"status": "success", "proposal_id": proposal_id}

@app.post("/vote")
async def vote(request: Request):
    data = await request.json()
    proposal_id = data.get("proposal_id")
    voter = data.get("voter")
    vote = data.get("vote")
    if proposal_id not in dao_db["votes"]:
        raise HTTPException(status_code=404, detail="Proposal not found")
    dao_db["votes"][proposal_id][voter] = vote
    return {"status": "success"}

@app.get("/results/{proposal_id}")
async def results(proposal_id: str):
    votes = dao_db["votes"].get(proposal_id, {})
    tally = {"yes": 0, "no": 0}
    for v in votes.values():
        if v == "yes":
            tally["yes"] += 1
        elif v == "no":
            tally["no"] += 1
    return {"proposal_id": proposal_id, "results": tally}

@app.get("/proposals")
async def get_proposals():
    return {"proposals": dao_db["proposals"]}

@app.get("/health")
async def health():
    return {"status": "ok"}
