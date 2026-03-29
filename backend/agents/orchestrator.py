import uuid
import json
from datetime import datetime
from database.db import get_connection
from agents.data_agent import DataAgent
from agents.decision_agent import DecisionAgent
from agents.execution_agent import ExecutionAgent
from agents.verification_agent import VerificationAgent
from agents.monitoring_agent import MonitoringAgent

class OrchestratorAgent:
    def __init__(self, workflow_id: str, item: str, budget: float):
        self.workflow_id = workflow_id
        self.item = item
        self.budget = budget
        self.failures = []
        self.recovery_actions = []
        self.data_agent = DataAgent(workflow_id)
        self.decision_agent = DecisionAgent(workflow_id)
        self.execution_agent = ExecutionAgent(workflow_id)
        self.verification_agent = VerificationAgent(workflow_id)
        self.monitoring_agent = MonitoringAgent(workflow_id)

    def log(self, agent, action, reasoning, result):
        conn = get_connection()
        conn.execute(
            "INSERT INTO workflow_logs (workflow_id, timestamp, agent, action, reasoning, result) VALUES (?, ?, ?, ?, ?, ?)",
            (self.workflow_id, datetime.utcnow().isoformat(), agent, action, reasoning, result)
        )
        conn.commit()
        conn.close()

    def update_workflow_status(self, status):
        conn = get_connection()
        conn.execute(
            "UPDATE workflows SET status=?, failures=?, recovery_actions=? WHERE id=?",
            (status, json.dumps(self.failures), json.dumps(self.recovery_actions), self.workflow_id)
        )
        conn.commit()
        conn.close()

    def run_with_retry(self, step_fn, step_name, max_retries=2):
        for attempt in range(max_retries + 1):
            result = step_fn()
            if result["success"]:
                return result
            self.failures.append({"step": step_name, "attempt": attempt + 1, "error": result.get("error", "Unknown error")})
            if attempt < max_retries:
                self.recovery_actions.append(f"Retrying '{step_name}' (attempt {attempt + 2})")
                self.monitoring_agent.flag_sla_risk(step_name, attempt + 1)
                self.log("MonitoringAgent", "SLA Risk Flagged", f"Step '{step_name}' failed on attempt {attempt + 1}", "SLA risk logged")
        self.recovery_actions.append(f"Escalating '{step_name}' after max retries")
        self.log("OrchestratorAgent", "Escalation", f"Step '{step_name}' failed after {max_retries + 1} attempts", "escalated")
        return {"success": False, "escalated": True, "error": result.get("error")}

    def execute(self):
        self.log("OrchestratorAgent", "Workflow Initiated", f"Starting procurement workflow for {self.item} with budget {self.budget}", "started")
        self.update_workflow_status("running")

        validation = self.data_agent.validate_request(self.item, self.budget)
        self.log("DataAgent", "Request Validation", validation["reasoning"], validation["result"])
        if not validation["success"]:
            self.update_workflow_status("failed")
            return

        vendors_result = self.data_agent.fetch_vendors(self.item, self.budget)
        self.log("DataAgent", "Vendor Fetch", vendors_result["reasoning"], vendors_result["result"])
        if not vendors_result["success"]:
            self.update_workflow_status("failed")
            return

        decision = self.decision_agent.select_vendor(vendors_result["vendors"], self.budget)
        self.log("DecisionAgent", "Vendor Selection", decision["reasoning"], decision["result"])

        approval = self.decision_agent.approve_request(decision["vendor"], self.budget)
        self.log("DecisionAgent", "Auto Approval", approval["reasoning"], approval["result"])

        payment_result = self.run_with_retry(
            lambda: self.execution_agent.execute_payment(decision["vendor"], self.budget),
            "Payment Execution"
        )
        self.log("ExecutionAgent", "Payment Execution", payment_result.get("reasoning", "Retry exhausted"), payment_result.get("result", "escalated"))

        if payment_result.get("escalated"):
            self.update_workflow_status("escalated")
            return

        verification = self.verification_agent.verify_completion(payment_result)
        self.log("VerificationAgent", "Completion Verification", verification["reasoning"], verification["result"])

        self.monitoring_agent.log_completion(self.item, self.budget, decision["vendor"])
        self.log("MonitoringAgent", "Workflow Monitoring", "Workflow completed successfully, all SLAs met", "completed")

        self.update_workflow_status("completed")
