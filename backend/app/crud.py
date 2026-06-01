from sqlalchemy.orm import Session
from sqlalchemy import func
from fastapi import HTTPException, status
from typing import List, Optional
from . import models, schemas


# ═══════════════════════════════════════════════════════
# PRODUCT CRUD
# ═══════════════════════════════════════════════════════

def create_product(db: Session, product: schemas.ProductCreate) -> models.Product:
    existing = db.query(models.Product).filter(models.Product.sku == product.sku).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="SKU already exists",
        )
    db_product = models.Product(**product.model_dump())
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product


def get_products(db: Session) -> List[models.Product]:
    return db.query(models.Product).all()


def get_product(db: Session, product_id: int) -> models.Product:
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found",
        )
    return product


def update_product(db: Session, product_id: int, product: schemas.ProductUpdate) -> models.Product:
    db_product = get_product(db, product_id)
    update_data = product.model_dump(exclude_unset=True)
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")
    if "sku" in update_data:
        conflicting = db.query(models.Product).filter(
            models.Product.sku == update_data["sku"],
            models.Product.id != product_id,
        ).first()
        if conflicting:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="SKU already exists",
            )
    for key, val in update_data.items():
        setattr(db_product, key, val)
    db.commit()
    db.refresh(db_product)
    return db_product


def delete_product(db: Session, product_id: int) -> None:
    product = get_product(db, product_id)
    db.delete(product)
    db.commit()


# ═══════════════════════════════════════════════════════
# CUSTOMER CRUD
# ═══════════════════════════════════════════════════════

def create_customer(db: Session, customer: schemas.CustomerCreate) -> models.Customer:
    existing = db.query(models.Customer).filter(models.Customer.email == customer.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered",
        )
    db_customer = models.Customer(**customer.model_dump())
    db.add(db_customer)
    db.commit()
    db.refresh(db_customer)
    return db_customer


def get_customers(db: Session) -> List[models.Customer]:
    return db.query(models.Customer).all()


def get_customer(db: Session, customer_id: int) -> models.Customer:
    customer = db.query(models.Customer).filter(models.Customer.id == customer_id).first()
    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Customer not found",
        )
    return customer


def delete_customer(db: Session, customer_id: int) -> None:
    customer = get_customer(db, customer_id)
    db.delete(customer)
    db.commit()


# ═══════════════════════════════════════════════════════
# ORDER CRUD
# ═══════════════════════════════════════════════════════

def create_order(db: Session, order: schemas.OrderCreate) -> models.Order:
    customer = get_customer(db, order.customer_id)
    product_ids = [item.product_id for item in order.items]
    products = db.query(models.Product).filter(models.Product.id.in_(product_ids)).all()
    if len(products) != len(set(product_ids)):
        raise HTTPException(status_code=400, detail="One or more products not found")
    product_map = {p.id: p for p in products}
    total_amount = 0.0
    db_order_items = []
    for item in order.items:
        product = product_map[item.product_id]
        if product.quantity_in_stock < item.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Insufficient stock for product '{product.name}': requested {item.quantity}, available {product.quantity_in_stock}",
            )
        subtotal = product.price * item.quantity
        total_amount += subtotal
        product.quantity_in_stock -= item.quantity
        db_order_items.append(models.OrderItem(
            product_id=item.product_id,
            quantity=item.quantity,
        ))
    db_order = models.Order(
        customer_id=order.customer_id,
        total_amount=total_amount,
        items=db_order_items,
    )
    db.add(db_order)
    db.commit()
    db.refresh(db_order)
    return db_order


def get_orders(db: Session) -> List[models.Order]:
    return db.query(models.Order).order_by(models.Order.created_at.desc()).all()


def get_order(db: Session, order_id: int) -> models.Order:
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found",
        )
    return order


def delete_order(db: Session, order_id: int) -> None:
    order = get_order(db, order_id)
    db.delete(order)
    db.commit()
