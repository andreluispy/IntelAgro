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

    # Se houve custo de compra, cria automaticamente um gasto no rebanho
    if animal.purchase_cost and animal.purchase_cost > 0:
        db_cost = models.Cost(
            herd_id=db_animal.herd_id,
            animal_id=db_animal.id,
            description=f"Compra de animal: {db_animal.name}",
            category="animal",
            amount=animal.purchase_cost,
            date=animal.purchase_date or date.today(),
            notes="Custo automático gerado na compra do animal",
        )
        db.add(db_cost)
        db.commit()
        db.refresh(db_cost)

        # vincula o custo ao animal
        db_animal.related_cost_id = db_cost.id
        db.commit()
        db.refresh(db_animal)

    return db_animal


def update_animal(db: Session, animal_id: int, animal: schemas.AnimalUpdate):
    db_animal = get_animal(db, animal_id)
    if not db_animal:
        return None

    old_cost = None
    if db_animal.related_cost_id:
        old_cost = get_cost(db, db_animal.related_cost_id)

    for key, value in animal.model_dump(exclude_unset=True).items():
        setattr(db_animal, key, value)
    db.commit()
    db.refresh(db_animal)

    # Se mudou o custo de compra, atualiza ou cria o gasto relacionado
    new_cost = animal.purchase_cost if animal.purchase_cost is not None else db_animal.purchase_cost
    new_date = animal.purchase_date if animal.purchase_date is not None else db_animal.purchase_date

    if new_cost and new_cost > 0:
        if old_cost:
            old_cost.description = f"Compra de animal: {db_animal.name}"
            old_cost.category = "animal"
            old_cost.amount = new_cost
            old_cost.date = new_date
            db.commit()
            db.refresh(old_cost)
        else:
            db_cost = models.Cost(
                herd_id=db_animal.herd_id,
                animal_id=db_animal.id,
                description=f"Compra de animal: {db_animal.name}",
                category="animal",
                amount=new_cost,
                date=new_date,
                notes="Custo automático gerado na compra do animal",
            )
            db.add(db_cost)
            db.commit()
            db.refresh(db_cost)
            db_animal.related_cost_id = db_cost.id
            db.commit()
            db.refresh(db_animal)
    elif old_cost:
        # Se o custo virou zero, remove o gasto relacionado
        db.delete(old_cost)
        db_animal.related_cost_id = None
        db.commit()
        db.refresh(db_animal)

    return db_animal


def delete_animal(db: Session, animal_id: int):
    db_animal = get_animal(db, animal_id)
    if not db_animal:
        return False

    # remove o custo relacionado se existir
    if db_animal.related_cost_id:
        related_cost = get_cost(db, db_animal.related_cost_id)
        if related_cost:
            db.delete(related_cost)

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


# ---------- Horses (independentes de rebanho) ----------
def get_horses(db: Session):
    return db.query(models.Horse).all()


def get_horse(db: Session, horse_id: int):
    return db.query(models.Horse).filter(models.Horse.id == horse_id).first()


def create_horse(db: Session, horse: schemas.HorseCreate):
    db_horse = models.Horse(**horse.model_dump())
    db.add(db_horse)
    db.commit()
    db.refresh(db_horse)
    return db_horse


def update_horse(db: Session, horse_id: int, horse: schemas.HorseUpdate):
    db_horse = get_horse(db, horse_id)
    if not db_horse:
        return None
    for key, value in horse.model_dump(exclude_unset=True).items():
        setattr(db_horse, key, value)
    db.commit()
    db.refresh(db_horse)
    return db_horse


def delete_horse(db: Session, horse_id: int):
    db_horse = get_horse(db, horse_id)
    if not db_horse:
        return False
    db.delete(db_horse)
    db.commit()
    return True


# ---------- Horse Costs ----------
def get_horse_costs(db: Session, horse_id: int):
    return db.query(models.HorseCost).filter(models.HorseCost.horse_id == horse_id).all()


def create_horse_cost(db: Session, cost: schemas.HorseCostCreate):
    db_cost = models.HorseCost(**cost.model_dump())
    db.add(db_cost)
    db.commit()
    db.refresh(db_cost)
    return db_cost


def delete_horse_cost(db: Session, cost_id: int):
    db_cost = db.query(models.HorseCost).filter(models.HorseCost.id == cost_id).first()
    if not db_cost:
        return False
    db.delete(db_cost)
    db.commit()
    return True


# ---------- Horse Sales ----------
def get_horse_sales(db: Session):
    return db.query(models.HorseSale).all()


def create_horse_sale(db: Session, sale: schemas.HorseSaleCreate):
    db_sale = models.HorseSale(**sale.model_dump())
    horse = db.query(models.Horse).filter(models.Horse.id == sale.horse_id).first()
    if horse:
        horse.status = "sold"
        horse.sold_price = sale.amount
        horse.sold_date = sale.date
        horse.buyer = sale.buyer
    db.add(db_sale)
    db.commit()
    db.refresh(db_sale)
    return db_sale


def delete_horse_sale(db: Session, sale_id: int):
    db_sale = db.query(models.HorseSale).filter(models.HorseSale.id == sale_id).first()
    if not db_sale:
        return False
    horse = db.query(models.Horse).filter(models.Horse.id == db_sale.horse_id).first()
    if horse:
        horse.status = "active"
        horse.sold_price = None
        horse.sold_date = None
        horse.buyer = None
    db.delete(db_sale)
    db.commit()
    return True
