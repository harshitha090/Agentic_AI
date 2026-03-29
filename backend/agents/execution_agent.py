import random
import uuid

class ExecutionAgent:
    def __init__(self, workflow_id: str):
        self.workflow_id = workflow_id

    def execute_payment(self, vendor: dict, amount: float):
        success = random.random() > 0.4
        transaction_id = str(uuid.uuid4())[:8].upper()

        if success:
            return {
                "success": True,
                "transaction_id": transaction_id,
                "vendor": vendor["name"],
                "amount": amount,
                "reasoning": f"Payment of {amount} to {vendor['name']} processed via banking API. Transaction ID: {transaction_id}",
                "result": f"payment_success:{transaction_id}"
            }
        return {
            "success": False,
            "error": "Payment gateway timeout",
            "reasoning": f"Payment of {amount} to {vendor['name']} failed due to gateway timeout. Will retry.",
            "result": "payment_failed"
        }
