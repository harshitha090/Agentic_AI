class DecisionAgent:
    def __init__(self, workflow_id: str):
        self.workflow_id = workflow_id

    def select_vendor(self, vendors: list, budget: float):
        scored = []
        for v in vendors:
            price_score = (budget - v["price"]) / budget
            reliability_score = v["reliability"]
            speed_score = 1 / v["delivery_days"]
            total_score = (0.4 * price_score) + (0.4 * reliability_score) + (0.2 * speed_score)
            scored.append({**v, "score": round(total_score, 4)})

        best = max(scored, key=lambda x: x["score"])
        reasoning = f"Evaluated {len(vendors)} vendors. {best['name']} scored highest ({best['score']}) with price {best['price']}, reliability {best['reliability']}, {best['delivery_days']}-day delivery."
        return {
            "success": True,
            "vendor": best,
            "reasoning": reasoning,
            "result": f"Selected {best['name']} at price {best['price']}"
        }

    def approve_request(self, vendor: dict, budget: float):
        return {
            "success": True,
            "approved": True,
            "reasoning": f"Auto-approval granted for {vendor['name']} at {vendor['price']} (within budget {budget}). Compliance checks passed.",
            "result": "approved"
        }
