from pydantic import BaseModel
from typing import Optional
from datetime import date, datetime


# ---------- Herd ----------
class HerdBase(BaseModel):
    name: str
    animal_type: str
    notes: Optional[str] = None


class HerdCreate(HerdBase):
    pass


class HerdUpdate(BaseModel):
    name: Optional[str] = None
    animal_type: Optional[str] = None
    notes: Optional[str] = None


class HerdOut(HerdBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


# ---------- Animal ----------
class AnimalBase(BaseModel):
    name: str
    breed: Optional[str] = None
    birth_date: Optional[date] = None
    purchase_date: Optional[date] = None
    purchase_cost: float = 0.0
    status: str = "active"
    sold_price: Optional[float] = None
    sold_date: Optional[date] = None
    buyer: Optional[str] = None
    notes: Optional[str] = None


class AnimalCreate(AnimalBase):
    herd_id: int


class AnimalUpdate(BaseModel):
    name: Optional[str] = None
    breed: Optional[str] = None
    birth_date: Optional[date] = None
    purchase_date: Optional[date] = None
    purchase_cost: Optional[float] = None
    status: Optional[str] = None
    sold_price: Optional[float] = None
    sold_date: Optional[date] = None
    buyer: Optional[str] = None
    notes: Optional[str] = None


class AnimalOut(AnimalBase):
    id: int
    herd_id: int
    photo_path: Optional[str] = None
    related_cost_id: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True


# ---------- Cost ----------
class CostBase(BaseModel):
    description: str
    category: str  # feed, vaccine, medicine, other
    amount: float
    date: date
    notes: Optional[str] = None


class CostCreate(CostBase):
    herd_id: int
    animal_id: Optional[int] = None


class CostUpdate(BaseModel):
    description: Optional[str] = None
    category: Optional[str] = None
    amount: Optional[float] = None
    date: Optional[date] = None
    notes: Optional[str] = None


class CostOut(CostBase):
    id: int
    herd_id: int
    animal_id: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True


# ---------- Sale ----------
class SaleBase(BaseModel):
    amount: float
    date: date
    buyer: Optional[str] = None
    notes: Optional[str] = None


class SaleCreate(SaleBase):
    animal_id: int


class SaleOut(SaleBase):
    id: int
    animal_id: int
    created_at: datetime

    class Config:
        from_attributes = True


# ---------- Financial Summary ----------
class FinancialSummary(BaseModel):
    herd_id: int
    herd_name: str
    total_expenses: float
    total_revenue: float
    profit: float
    animal_count: int
    sold_count: int
    active_count: int


# ---------- Horse (independente de rebanho) ----------
class HorseBase(BaseModel):
    name: str
    breed: Optional[str] = None
    birth_date: Optional[date] = None
    purchase_date: Optional[date] = None
    purchase_cost: float = 0.0
    status: str = "active"
    sold_price: Optional[float] = None
    sold_date: Optional[date] = None
    buyer: Optional[str] = None
    notes: Optional[str] = None


class HorseCreate(HorseBase):
    pass


class HorseUpdate(BaseModel):
    name: Optional[str] = None
    breed: Optional[str] = None
    birth_date: Optional[date] = None
    purchase_date: Optional[date] = None
    purchase_cost: Optional[float] = None
    status: Optional[str] = None
    sold_price: Optional[float] = None
    sold_date: Optional[date] = None
    buyer: Optional[str] = None
    notes: Optional[str] = None


class HorseOut(HorseBase):
    id: int
    photo_path: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


# ---------- Horse Cost ----------
class HorseCostBase(BaseModel):
    description: str
    category: str  # feed, vaccine, medicine, other
    amount: float
    date: date
    notes: Optional[str] = None


class HorseCostCreate(HorseCostBase):
    horse_id: int


class HorseCostOut(HorseCostBase):
    id: int
    horse_id: int
    created_at: datetime

    class Config:
        from_attributes = True


# ---------- Horse Sale ----------
class HorseSaleBase(BaseModel):
    amount: float
    date: date
    buyer: Optional[str] = None
    notes: Optional[str] = None


class HorseSaleCreate(HorseSaleBase):
    horse_id: int


class HorseSaleOut(HorseSaleBase):
    id: int
    horse_id: int
    created_at: datetime

    class Config:
        from_attributes = True
