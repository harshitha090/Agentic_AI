import random

MOCK_VENDORS = [
    {"name": "TechSupply Co", "price_multiplier": 0.85, "reliability": 0.95, "delivery_days": 3},
    {"name": "GlobalParts Ltd", "price_multiplier": 0.90, "reliability": 0.88, "delivery_days": 5},
    {"name": "QuickSource Inc", "price_multiplier": 1.05, "reliability": 0.99, "delivery_days": 1},
]

class DataAgent:
    def __init__(self, workflow_id: str):
        self.workflow_id = workflow_id

    def validate_request(self, item: str, budget: float):
        if not item or len(item.strip()) < 2:
            return {"success": False, "reasoning": "Item name is too short or empty", "result": "validation_failed"}
        if budget <= 0:
            return {"success": False, "reasoning": "Budget must be positive", "result": "validation_failed"}
        if budget < 1000:
            return {"success": False, "reasoning": "Budget below minimum threshold of 1000", "result": "validation_failed"}
        return {"success": True, "reasoning": f"Request for '{item}' with budget {budget} passed all validation checks", "result": "valid"}

    def fetch_vendors(self, item: str, budget: float):
        vendors = []
        for v in MOCK_VENDORS:
            price = round(budget * v["price_multiplier"], 2)
            vendors.append({
                "name": v["name"],
                "price": price,
                "reliability": v["reliability"],
                "delivery_days": v["delivery_days"]
            })
        return {
            "success": True,
            "vendors": vendors,
            "reasoning": f"Fetched {len(vendors)} vendors for '{item}'. Prices range from {min(v['price'] for v in vendors)} to {max(v['price'] for v in vendors)}",
            "result": f"{len(vendors)} vendors retrieved"
        }
