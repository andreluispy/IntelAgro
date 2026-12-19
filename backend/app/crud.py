from sqlalchemy.orm import Session
from sqlalchemy import func
from . import models, schemas
from datetime import date


# ---------- Herds ----------
def get_herds(db: Session):
    return db.query(models.Herd).all()


def get_herd(db: Session, herd_id: int):
    return db.query(models.Herd).filter(models.Herd.id == herd_id).first()


def create_herd(db: Session, herd: schemas.HerdCreate):
    db_herd = models.Herd(**herd.model_dump())
    db.add(db_herd)
    db.commit()
    db.refresh(db_herd)
    return db_herd


def update_herd(db: Session, herd_id: int, herd: schemas.HerdUpdate):
    db_herd = get_herd(db, herd_id)
    if not db_herd:
        return None
    for key, value in herd.model_dump(exclude_unset=True).items():
        setattr(db_herd, key, value)
    db.commit()
    db.refresh(db_herd)
    return db_herd


def delete_herd(db: Session, herd_id: int):
    db_herd = get_herd(db, herd_id)
    if not db_herd:
        return False
    db.delete(db_herd)
    db.commit()
    return True


# ---------- Animals ----------
def get_animals(db: Session, herd_id: int = None):
    query = db.query(models.Animal)
    if herd_id is not None:
        query = query.filter(models.Animal.herd_id == herd_id)
    return query.all()


def get_animal(db: Session, animal_id: int):
    return db.query(models.Animal).filter(models.Animal.id == animal_id).first()


def create_animal(db: Session, animal: schemas.AnimalCreate):
    db_animal = models.Animal(**animal.model_dump())
    db.add(db_animal)
    db.commit()
    db.refresh(db_animal)
    return db_animal


def update_animal(db: Session, animal_id: int, animal: schemas.AnimalUpdate):
    db_animal = get_animal(db, animal_id)
    if not db_animal:
        return None
    for key, value in animal.model_dump(exclude_unset=True).items():
        setattr(db_animal, key, value)
    db.commit()
    db.refresh(db_animal)
    return db_animal


def delete_animal(db: Session, animal_id: int):
    db_animal = get_animal(db, animal_id)
    if not db_animal:
        return False
    db.delete(db_animal)
    db.commit()
    return True


# ---------- Costs ----------
def get_costs(db: Session, herd_id: int = None):
    query = db.query(models.Cost)
    if herd_id is not None:
        query = query.filter(models.Cost.herd_id == herd_id)
    return query.all()


def get_cost(db: Session, cost_id: int):
    return db.query(models.Cost).filter(models.Cost.id == cost_id).first()


def create_cost(db: Session, cost: schemas.CostCreate):
    db_cost = models.Cost(**cost.model_dump())
    db.add(db_cost)
    db.commit()
    db.refresh(db_cost)
    return db_cost


def update_cost(db: Session, cost_id: int, cost: schemas.CostUpdate):
    db_cost = get_cost(db, cost_id)
    if not db_cost:
        return None
    for key, value in cost.model_dump(exclude_unset=True).items():
        setattr(db_cost, key, value)
    db.commit()
    db.refresh(db_cost)
    return db_cost


def delete_cost(db: Session, cost_id: int):
    db_cost = get_cost(db, cost_id)
    if not db_cost:
        return False
    db.delete(db_cost)
    db.commit()
    return True


# ---------- Sales ----------
def get_sales(db: Session):
    return db.query(models.Sale).all()


def get_sale(db: Session, sale_id: int):
    return db.query(models.Sale).filter(models.Sale.id == sale_id).first()


def create_sale(db: Session, sale: schemas.SaleCreate):
    db_sale = models.Sale(**sale.model_dump())
    # marca o animal como vendido
    animal = db.query(models.Animal).filter(models.Animal.id == sale.animal_id).first()
    if animal:
        animal.status = "sold"
        animal.sold_price = sale.amount
        animal.sold_date = sale.date
        animal.buyer = sale.buyer
    db.add(db_sale)
    db.commit()
    db.refresh(db_sale)
    return db_sale


def delete_sale(db: Session, sale_id: int):
    db_sale = get_sale(db, sale_id)
    if not db_sale:
        return False
    animal = db.query(models.Animal).filter(models.Animal.id == db_sale.animal_id).first()
    if animal:
        animal.status = "active"
        animal.sold_price = None
        animal.sold_date = None
        animal.buyer = None
    db.delete(db_sale)
    db.commit()
    return True


# ---------- Financial Summary ----------
def get_financial_summary(db: Session, herd_id: int):
    herd = get_herd(db, herd_id)
    if not herd:
        return None

    total_expenses = (
        db.query(func.coalesce(func.sum(models.Cost.amount), 0.0))
        .filter(models.Cost.herd_id == herd_id)
        .scalar()
    )

    total_revenue = (
        db.query(func.coalesce(func.sum(models.Sale.amount), 0.0))
        .join(models.Animal, models.Sale.animal_id == models.Animal.id)
        .filter(models.Animal.herd_id == herd_id)
        .scalar()
    )

    animal_count = (
        db.query(func.count(models.Animal.id))
        .filter(models.Animal.herd_id == herd_id)
        .scalar()
    )

    sold_count = (
        db.query(func.count(models.Animal.id))
        .filter(models.Animal.herd_id == herd_id, models.Animal.status == "sold")
        .scalar()
    )

    active_count = (
        db.query(func.count(models.Animal.id))
        .filter(models.Animal.herd_id == herd_id, models.Animal.status == "active")
        .scalar()
    )

    profit = (total_revenue or 0.0) - (total_expenses or 0.0)

    return schemas.FinancialSummary(
        herd_id=herd.id,
        herd_name=herd.name,
        total_expenses=round(total_expenses or 0.0, 2),
        total_revenue=round(total_revenue or 0.0, 2),
        profit=round(profit, 2),
        animal_count=animal_count or 0,
        sold_count=sold_count or 0,
        active_count=active_count or 0,
    )
