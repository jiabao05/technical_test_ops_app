"""HTTP routes for the Sales KPI Dashboard.

Thin handlers — they acquire a connection and delegate to `db`. The KPI math
lives in `db.summary()`.
"""

from datetime import date

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

import db

router = APIRouter()


class SaleIn(BaseModel):
    sale_date: date
    product: str
    category: str
    channel: str
    quantity: int
    unit_price: float
    discount_pct: float = 0
    status: str = "completed"


@router.get("/summary")
async def get_summary(month: str | None = None, category: str | None = None, channel: str | None = None):
    async with db.pool.acquire() as conn:
        return await db.summary(conn, month, category, channel)

@router.get("/pace")
async def get_pace(month: str):
    try:
        async with db.pool.acquire() as conn:
            return await db.pace_to_target(conn, month)

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc)
        )

@router.get("/sales")
async def get_sales(month: str | None = None, category: str | None = None, channel: str | None = None):
    async with db.pool.acquire() as conn:
        return await db.list_sales(conn, month, category, channel)


@router.post("/sales")
async def post_sale(sale: SaleIn):
    async with db.pool.acquire() as conn:
        return await db.create_sale(conn, sale.model_dump())


@router.delete("/sales/{sale_id}")
async def remove_sale(sale_id: int):
    async with db.pool.acquire() as conn:
        await db.delete_sale(conn, sale_id)
    return {"ok": True}


@router.get("/filters")
async def get_filters():
    async with db.pool.acquire() as conn:
        return await db.filters(conn)


@router.get("/targets")
async def get_targets():
    async with db.pool.acquire() as conn:
        return await db.list_targets(conn)
