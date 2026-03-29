import uuid
import json
import threading
from datetime import datetime
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from database.db import init_db, get_connection
from agents.orchestrator import OrchestratorAgent

app = FastAPI(title="Agentic Enterprise Workflow API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

init_db()

class WorkflowRequest(BaseModel):
    item: str
    budget: float

def run_workflow_async(workflow_id: str, item: str, budget: float):
    agent = OrchestratorAgent(workflow_id, item, budget)
    agent.execute()

@app.post("/start-workflow")
def start_workflow(req: WorkflowRequest):
    workflow_id = str(uuid.uuid4())
    conn = get_connection()
    conn.execute(
        "INSERT INTO workflows (id, item, budget, status, created_at) VALUES (?, ?, ?, ?, ?)",
        (workflow_id, req.item, req.budget, "pending", datetime.utcnow().isoformat())
    )
    conn.commit()
    conn.close()

    thread = threading.Thread(target=run_workflow_async, args=(workflow_id, req.item, req.budget))
    thread.daemon = True
    thread.start()

    return {"workflow_id": workflow_id, "status": "pending", "message": "Workflow started"}

@app.get("/workflow/{workflow_id}")
def get_workflow(workflow_id: str):
    conn = get_connection()
    workflow = conn.execute("SELECT * FROM workflows WHERE id=?", (workflow_id,)).fetchone()
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")

    logs = conn.execute(
        "SELECT * FROM workflow_logs WHERE workflow_id=? ORDER BY id ASC",
        (workflow_id,)
    ).fetchall()
    conn.close()

    log_list = [dict(row) for row in logs]
    failures = json.loads(workflow["failures"]) if workflow["failures"] else []
    recovery_actions = json.loads(workflow["recovery_actions"]) if workflow["recovery_actions"] else []

    return {
        "workflow_id": workflow_id,
        "item": workflow["item"],
        "budget": workflow["budget"],
        "status": workflow["status"],
        "created_at": workflow["created_at"],
        "logs": log_list,
        "failures": failures,
        "recovery_actions": recovery_actions
    }

@app.get("/")
def root():
    return {"message": "Agentic Enterprise Workflow API is running"}
