from sqlalchemy.orm import Session
from sqlalchemy import func, or_
from datetime import date, timedelta
from typing import Optional

from . import models, schemas


# ---------- Herds ----------
def get_herds(db: Session):
    return db.query(models.Herd).order_by(models.Herd.name).all()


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
    return query.order_by(models.Animal.name).all()


def get_animal(db: Session, animal_id: int):
    return db.query(models.Animal).filter(models.Animal.id == animal_id).first()


def create_animal(db: Session, animal: schemas.AnimalCreate):
    db_animal = models.Animal(**animal.model_dump())
    db.add(db_animal)
    db.commit()
    db.refresh(db_animal)

    # Custo de compra vira despesa automática do rebanho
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

    new_cost = animal.purchase_cost if animal.purchase_cost is not None else db_animal.purchase_cost
    new_date = animal.purchase_date if animal.purchase_date is not None else db_animal.purchase_date

    if new_cost and new_cost > 0:
        if old_cost:
            old_cost.description = f"Compra de animal: {db_animal.name}"
            old_cost.category = "animal"
            old_cost.amount = new_cost
            old_cost.date = new_date or date.today()
            db.commit()
            db.refresh(old_cost)
        else:
            db_cost = models.Cost(
                herd_id=db_animal.herd_id,
                animal_id=db_animal.id,
                description=f"Compra de animal: {db_animal.name}",
                category="animal",
                amount=new_cost,
                date=new_date or date.today(),
                notes="Custo automático gerado na compra do animal",
            )
            db.add(db_cost)
            db.commit()
            db.refresh(db_cost)
            db_animal.related_cost_id = db_cost.id
            db.commit()
            db.refresh(db_animal)
    elif old_cost:
        db.delete(old_cost)
        db_animal.related_cost_id = None
        db.commit()
        db.refresh(db_animal)

    return db_animal


def delete_animal(db: Session, animal_id: int):
    db_animal = get_animal(db, animal_id)
    if not db_animal:
        return False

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
    return query.order_by(models.Cost.date.desc(), models.Cost.id.desc()).all()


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


def cost_is_linked_to_animal(db: Session, cost_id: int):
    return db.query(models.Animal).filter(models.Animal.related_cost_id == cost_id).first()


# ---------- Sales ----------
def get_sales(db: Session):
    return db.query(models.Sale).order_by(models.Sale.date.desc(), models.Sale.id.desc()).all()


def get_sale(db: Session, sale_id: int):
    return db.query(models.Sale).filter(models.Sale.id == sale_id).first()


def create_sale(db: Session, sale: schemas.SaleCreate):
    db_sale = models.Sale(**sale.model_dump())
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
    animal_id = db_sale.animal_id
    db.delete(db_sale)
    db.flush()
    remaining = db.query(models.Sale).filter(models.Sale.animal_id == animal_id).count()
    if remaining == 0:
        animal = db.query(models.Animal).filter(models.Animal.id == animal_id).first()
        if animal:
            animal.status = "active"
            animal.sold_price = None
            animal.sold_date = None
            animal.buyer = None
    db.commit()
    return True


# ---------- Weighings ----------
def get_weighings(db: Session, animal_id: Optional[int] = None, horse_id: Optional[int] = None):
    query = db.query(models.Weighing)
    if animal_id is not None:
        query = query.filter(models.Weighing.animal_id == animal_id)
    if horse_id is not None:
        query = query.filter(models.Weighing.horse_id == horse_id)
    return query.order_by(models.Weighing.date.asc()).all()


def create_weighing(
    db: Session,
    weighing: schemas.WeighingCreate,
    animal_id: Optional[int] = None,
    horse_id: Optional[int] = None,
):
    db_weighing = models.Weighing(
        **weighing.model_dump(), animal_id=animal_id, horse_id=horse_id
    )
    db.add(db_weighing)
    db.commit()
    db.refresh(db_weighing)
    return db_weighing


def delete_weighing(db: Session, weighing_id: int):
    db_weighing = (
        db.query(models.Weighing).filter(models.Weighing.id == weighing_id).first()
    )
    if not db_weighing:
        return False
    db.delete(db_weighing)
    db.commit()
    return True


# ---------- Health Records ----------
def get_health_records(
    db: Session,
    animal_id: Optional[int] = None,
    horse_id: Optional[int] = None,
    status: Optional[str] = None,
):
    query = db.query(models.HealthRecord)
    if animal_id is not None:
        query = query.filter(models.HealthRecord.animal_id == animal_id)
    if horse_id is not None:
        query = query.filter(models.HealthRecord.horse_id == horse_id)
    records = query.order_by(models.HealthRecord.date.desc(), models.HealthRecord.id.desc()).all()

    if status:
        today = date.today()
        if status == "overdue":
            records = [r for r in records if r.next_due and r.next_due < today]
        elif status == "upcoming":
            records = [
                r
                for r in records
                if r.next_due and today <= r.next_due <= today + timedelta(days=30)
            ]
        elif status == "pending":
            records = [r for r in records if r.next_due]
        elif status == "done":
            records = [r for r in records if not r.next_due]
    return records


def create_health_record(db: Session, record: schemas.HealthRecordCreate):
    db_record = models.HealthRecord(**record.model_dump())
    db.add(db_record)
    db.commit()
    db.refresh(db_record)
    return db_record


def update_health_record(db: Session, record_id: int, record: schemas.HealthRecordUpdate):
    db_record = (
        db.query(models.HealthRecord).filter(models.HealthRecord.id == record_id).first()
    )
    if not db_record:
        return None
    for key, value in record.model_dump(exclude_unset=True).items():
        setattr(db_record, key, value)
    db.commit()
    db.refresh(db_record)
    return db_record


def delete_health_record(db: Session, record_id: int):
    db_record = (
        db.query(models.HealthRecord).filter(models.HealthRecord.id == record_id).first()
    )
    if not db_record:
        return False
    db.delete(db_record)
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


# ---------- Overview (dashboard + financeiro) ----------
def _last_months(n: int = 6):
    today = date.today()
    year, month = today.year, today.month
    months = []
    for _ in range(n):
        months.append(f"{year:04d}-{month:02d}")
        month -= 1
        if month == 0:
            month = 12
            year -= 1
    return list(reversed(months))


def _month_key(d: date) -> str:
    return f"{d.year:04d}-{d.month:02d}"


def get_overview(db: Session):
    today = date.today()
    herds = db.query(models.Herd).order_by(models.Herd.name).all()
    animals = db.query(models.Animal).all()
    horses = db.query(models.Horse).all()
    costs = db.query(models.Cost).all()
    sales = db.query(models.Sale).all()
    horse_costs = db.query(models.HorseCost).all()
    horse_sales = db.query(models.HorseSale).all()

    herd_by_id = {h.id: h for h in herds}
    animal_by_id = {a.id: a for a in animals}
    horse_by_id = {h.id: h for h in horses}

    herd_finance = {
        h.id: {
            "id": h.id,
            "name": h.name,
            "animal_type": h.animal_type,
            "notes": h.notes,
            "animal_count": 0,
            "active_count": 0,
            "sold_count": 0,
            "expenses": 0.0,
            "revenue": 0.0,
            "profit": 0.0,
        }
        for h in herds
    }

    for a in animals:
        f = herd_finance.get(a.herd_id)
        if not f:
            continue
        f["animal_count"] += 1
        if a.status == "sold":
            f["sold_count"] += 1
        if a.status == "active":
            f["active_count"] += 1

    for c in costs:
        if c.herd_id in herd_finance:
            herd_finance[c.herd_id]["expenses"] += c.amount

    for s in sales:
        a = animal_by_id.get(s.animal_id)
        if a and a.herd_id in herd_finance:
            herd_finance[a.herd_id]["revenue"] += s.amount

    for f in herd_finance.values():
        f["expenses"] = round(f["expenses"], 2)
        f["revenue"] = round(f["revenue"], 2)
        f["profit"] = round(f["revenue"] - f["expenses"], 2)

    herd_expenses = round(sum(c.amount for c in costs), 2)
    herd_revenue = round(sum(s.amount for s in sales), 2)
    horse_expenses = round(sum(c.amount for c in horse_costs), 2)
    horse_revenue = round(sum(s.amount for s in horse_sales), 2)

    # Série mensal (últimos 6 meses)
    month_keys = _last_months(6)
    monthly = {k: {"month": k, "expenses": 0.0, "revenue": 0.0} for k in month_keys}
    for c in list(costs) + list(horse_costs):
        key = _month_key(c.date)
        if key in monthly:
            monthly[key]["expenses"] += c.amount
    for s in list(sales) + list(horse_sales):
        key = _month_key(s.date)
        if key in monthly:
            monthly[key]["revenue"] += s.amount
    for point in monthly.values():
        point["expenses"] = round(point["expenses"], 2)
        point["revenue"] = round(point["revenue"], 2)

    # Composição por tipo (animais ativos)
    type_counts = {}
    for a in animals:
        if a.status != "active":
            continue
        herd = herd_by_id.get(a.herd_id)
        animal_type = herd.animal_type if herd else "other"
        type_counts[animal_type] = type_counts.get(animal_type, 0) + 1
    types = [
        {"animal_type": t, "count": c}
        for t, c in sorted(type_counts.items(), key=lambda item: item[1], reverse=True)
    ]

    # Alertas sanitários (atrasados + próximos 30 dias)
    health_records = (
        db.query(models.HealthRecord)
        .filter(models.HealthRecord.next_due.isnot(None))
        .order_by(models.HealthRecord.next_due.asc())
        .all()
    )
    alerts = []
    for r in health_records:
        days_left = (r.next_due - today).days
        if days_left <= 30:
            alerts.append(
                {
                    "id": r.id,
                    "subject_name": r.subject_name,
                    "subject_type": r.subject_type,
                    "herd_name": r.herd_name,
                    "kind": r.kind,
                    "description": r.description,
                    "next_due": r.next_due,
                    "days_left": days_left,
                }
            )

    # Lançamentos recentes (rebanhos + cavalos)
    recent = []
    for c in costs:
        herd = herd_by_id.get(c.herd_id)
        recent.append(
            {
                "kind": "cost",
                "description": c.description,
                "amount": c.amount,
                "date": c.date,
                "context": herd.name if herd else None,
                "ref_id": c.id,
                "ref_kind": "cost",
            }
        )
    for s in sales:
        animal = animal_by_id.get(s.animal_id)
        herd = herd_by_id.get(animal.herd_id) if animal else None
        recent.append(
            {
                "kind": "sale",
                "description": f"Venda de {animal.name}" if animal else "Venda de animal",
                "amount": s.amount,
                "date": s.date,
                "context": herd.name if herd else None,
                "ref_id": s.id,
                "ref_kind": "sale",
            }
        )
    for c in horse_costs:
        horse = horse_by_id.get(c.horse_id)
        recent.append(
            {
                "kind": "cost",
                "description": c.description,
                "amount": c.amount,
                "date": c.date,
                "context": f"Cavalo {horse.name}" if horse else "Cavalos",
                "ref_id": c.id,
                "ref_kind": "horse-cost",
            }
        )
    for s in horse_sales:
        horse = horse_by_id.get(s.horse_id)
        recent.append(
            {
                "kind": "sale",
                "description": f"Venda de {horse.name}" if horse else "Venda de cavalo",
                "amount": s.amount,
                "date": s.date,
                "context": "Cavalos",
                "ref_id": s.id,
                "ref_kind": "horse-sale",
            }
        )
    recent.sort(key=lambda item: (item["date"], item["ref_id"]), reverse=True)

    return {
        "herd_count": len(herds),
        "animal_count": len(animals),
        "active_animal_count": sum(1 for a in animals if a.status == "active"),
        "sold_animal_count": sum(1 for a in animals if a.status == "sold"),
        "horse_count": len(horses),
        "active_horse_count": sum(1 for h in horses if h.status == "active"),
        "herd_expenses": herd_expenses,
        "herd_revenue": herd_revenue,
        "herd_profit": round(herd_revenue - herd_expenses, 2),
        "horse_expenses": horse_expenses,
        "horse_revenue": horse_revenue,
        "horse_profit": round(horse_revenue - horse_expenses, 2),
        "total_expenses": round(herd_expenses + horse_expenses, 2),
        "total_revenue": round(herd_revenue + horse_revenue, 2),
        "total_profit": round(herd_revenue + horse_revenue - herd_expenses - horse_expenses, 2),
        "herds": list(herd_finance.values()),
        "monthly": list(monthly.values()),
        "types": types,
        "alerts": alerts,
        "recent": recent[:10],
    }


# ---------- Search ----------
def search(db: Session, q: str):
    term = (q or "").strip()
    if len(term) < 2:
        return {"herds": [], "animals": [], "horses": []}
    like = f"%{term}%"
    herds = (
        db.query(models.Herd)
        .filter(models.Herd.name.ilike(like))
        .order_by(models.Herd.name)
        .limit(5)
        .all()
    )
    animals = (
        db.query(models.Animal)
        .filter(or_(models.Animal.name.ilike(like), models.Animal.breed.ilike(like)))
        .order_by(models.Animal.name)
        .limit(8)
        .all()
    )
    horses = (
        db.query(models.Horse)
        .filter(or_(models.Horse.name.ilike(like), models.Horse.breed.ilike(like)))
        .order_by(models.Horse.name)
        .limit(5)
        .all()
    )
    return {"herds": herds, "animals": animals, "horses": horses}


# ---------- Horses (independentes de rebanho) ----------
def get_horses(db: Session):
    return db.query(models.Horse).order_by(models.Horse.name).all()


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
    return (
        db.query(models.HorseCost)
        .filter(models.HorseCost.horse_id == horse_id)
        .order_by(models.HorseCost.date.desc(), models.HorseCost.id.desc())
        .all()
    )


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
def get_horse_sales(db: Session, horse_id: int = None):
    query = db.query(models.HorseSale)
    if horse_id is not None:
        query = query.filter(models.HorseSale.horse_id == horse_id)
    return query.order_by(models.HorseSale.date.desc(), models.HorseSale.id.desc()).all()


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
    horse_id = db_sale.horse_id
    db.delete(db_sale)
    db.flush()
    remaining = db.query(models.HorseSale).filter(models.HorseSale.horse_id == horse_id).count()
    if remaining == 0:
        horse = db.query(models.Horse).filter(models.Horse.id == horse_id).first()
        if horse:
            horse.status = "active"
            horse.sold_price = None
            horse.sold_date = None
            horse.buyer = None
    db.commit()
    return True
