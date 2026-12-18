from pathlib import Path
from typing import List, Optional

from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session

from backend.database import Base, SessionLocal, engine, get_db
from backend.models import Order, OrderItem, Product
from backend.schemas import OrderCreate, OrderOut, ProductOut
from backend.seed import seed_products

Base.metadata.create_all(bind=engine)

with SessionLocal() as db:
    seed_products(db)

app = FastAPI(title="Hostel Smart Mart API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"


@app.get("/api/products", response_model=List[ProductOut])
def list_products(
    category: Optional[str] = Query(default=None),
    q: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(Product)
    if category and category != "All":
        query = query.filter(Product.category == category)
    if q:
        search = f"%{q.strip()}%"
        query = query.filter(
            (Product.name.ilike(search)) | (Product.description.ilike(search))
        )
    return query.order_by(Product.id.asc()).all()


@app.get("/api/categories", response_model=List[str])
def list_categories(db: Session = Depends(get_db)):
    rows = db.query(Product.category).distinct().all()
    return [r[0] for r in rows]


@app.post("/api/orders", response_model=OrderOut, status_code=201)
def create_order(payload: OrderCreate, db: Session = Depends(get_db)):
    total = 0.0
    order_items = []

    for req_item in payload.items:
        product = db.query(Product).filter(Product.id == req_item.product_id).first()
        if not product:
            raise HTTPException(status_code=404, detail=f"Product ID {req_item.product_id} not found")
        if product.stock < req_item.quantity:
            raise HTTPException(
                status_code=400,
                detail=f"Not enough stock for {product.name}. Available: {product.stock}",
            )

        product.stock -= req_item.quantity
        line_total = product.price * req_item.quantity
        total += line_total

        order_items.append(
            OrderItem(
                product_id=product.id,
                product_name=product.name,
                quantity=req_item.quantity,
                unit_price=product.price,
            )
        )

    order = Order(
        student_name=payload.student_name.strip(),
        room_number=payload.room_number.strip(),
        total_amount=round(total, 2),
        status="Confirmed",
        items=order_items,
    )
    db.add(order)
    db.commit()
    db.refresh(order)
    return order


@app.get("/api/orders", response_model=List[OrderOut])
def list_orders(db: Session = Depends(get_db)):
    return db.query(Order).order_by(Order.created_at.desc()).limit(20).all()


app.mount("/static", StaticFiles(directory=str(FRONTEND_DIR)), name="static")


@app.get("/")
def serve_index():
    return FileResponse(FRONTEND_DIR / "index.html")