"""Simulate 60 days of sales per product so the UI has input for the model (demo data only)."""
import json
import re
import sys

import numpy as np

DAYS = 60
# Assumed price elasticity per category, not estimated from data
ELASTICITY = {"Nội thất": -2.8, "Thời trang": -2.4, "Gia dụng": -2.0, "Văn phòng": -1.6, "Khác": -2.2}
PATTERN = re.compile(r"id: '(SM-\d+)',\s+name: '[^']*',\s+category: '([^']+)',.*?base: (\d+)", re.S)


def simulate(rng, gamma):
    base = rng.uniform(8, 30)
    weeks = np.round(rng.uniform(0.70, 1.0, DAYS // 7 + 1), 2)
    history = []
    for t in range(DAYS):
        disc = float(weeks[t // 7])
        mean = base * disc**gamma
        stocked = max(int(mean * rng.uniform(0.9, 1.5)), 1)
        history.append(dict(discount=disc, sold=min(int(rng.poisson(mean)), stocked), stocked=stocked))
    return history


def main(mock_data_path, out_path):
    with open(mock_data_path, encoding="utf-8") as f:
        products = PATTERN.findall(f.read())
    rng = np.random.default_rng(42)
    data = [dict(id=pid, list_price=int(price), history=simulate(rng, ELASTICITY[cat])) for pid, cat, price in products]
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(data, f)
    print(f"{len(data)} products -> {out_path}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
