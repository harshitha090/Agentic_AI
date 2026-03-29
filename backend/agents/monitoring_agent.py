class MonitoringAgent:
    def __init__(self, workflow_id: str):
        self.workflow_id = workflow_id

    def flag_sla_risk(self, step_name: str, attempt: int):
        print(f"[MonitoringAgent] SLA RISK: Step '{step_name}' failed on attempt {attempt}. Workflow: {self.workflow_id}")

    def log_completion(self, item: str, budget: float, vendor: dict):
        print(f"[MonitoringAgent] Workflow {self.workflow_id} completed. Item: {item}, Budget: {budget}, Vendor: {vendor['name']}")
