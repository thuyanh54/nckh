import numpy as np
from fastapi import FastAPI
from pydantic import BaseModel, Field

from pricing_core import MIN_DAYS, recommend

app = FastAPI(title="ShopMart Pricing API (Model V4-G)")


class Day(BaseModel):
    discount: float = Field(ge=0.5, le=1.0, description="price / list price")
    sold: int = Field(ge=0)
    stocked: int = Field(ge=1)


class ProductIn(BaseModel):
    id: str
    list_price: float = Field(gt=0)
    cost_ratio: float = Field(0.5, gt=0, lt=0.7, description="unit cost / list price")
    history: list[Day] = Field(min_length=MIN_DAYS, description="oldest day first")


class ProductOut(BaseModel):
    id: str
    price: int
    discount: float
    order_qty: int
    elasticity: float
    expected_demand: float
    window_days: int


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/recommend")
def recommend_prices(products: list[ProductIn]) -> list[ProductOut]:
    out = []
    for p in products:
        d = np.array([h.discount for h in p.history])
        s = np.array([h.sold for h in p.history], dtype=float)
        q = np.array([h.stocked for h in p.history], dtype=float)
        r = recommend(d, s, s >= q, q, p.cost_ratio)
        r["order_qty"] = int(r["order_qty"])
        out.append(ProductOut(id=p.id, price=round(p.list_price * r["discount"]), **r))
    return out
