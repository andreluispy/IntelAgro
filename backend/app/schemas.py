from pydantic import BaseModel, Field
from typing import List, Optional
# OBS: o tipo `date` é importado com outro nome porque, em Python 3.14+ (PEP 649),
# um campo chamado `date` com default `None` no corpo da classe sombrearia o tipo
# ao avaliar anotações como `Optional[date]`, virando NoneType.
from datetime import date as date_type, datetime


# ---------- Herd ----------
class HerdBase(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    animal_type: str
    notes: Optional[str] = None


class HerdCreate(HerdBase):
    pass


class HerdUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    animal_type: Optional[str] = None
    notes: Optional[str] = None


class HerdOut(HerdBase):
    id: int
    animal_count: int = 0
    created_at: datetime

    class Config:
        from_attributes = True


# ---------- Animal ----------
class AnimalBase(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    breed: Optional[str] = None
    birth_date: Optional[date_type] = None
    purchase_date: Optional[date_type] = None
    purchase_cost: float = Field(default=0.0, ge=0)
    status: str = "active"
    sold_price: Optional[float] = None
    sold_date: Optional[date_type] = None
    buyer: Optional[str] = None
    notes: Optional[str] = None


class AnimalCreate(AnimalBase):
    herd_id: int


class AnimalUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    breed: Optional[str] = None
    birth_date: Optional[date_type] = None
    purchase_date: Optional[date_type] = None
    purchase_cost: Optional[float] = Field(default=None, ge=0)
    status: Optional[str] = None
    sold_price: Optional[float] = None
    sold_date: Optional[date_type] = None
    buyer: Optional[str] = None
    notes: Optional[str] = None


class AnimalOut(AnimalBase):
    id: int
    herd_id: int
    herd_name: Optional[str] = None
    photo_path: Optional[str] = None
    related_cost_id: Optional[int] = None
    latest_weight: Optional[float] = None
    age_months: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True


# ---------- Cost ----------
class CostBase(BaseModel):
    description: str = Field(min_length=1, max_length=200)
    category: str
    amount: float = Field(gt=0)
    date: date_type
    notes: Optional[str] = None


class CostCreate(CostBase):
    herd_id: int
    animal_id: Optional[int] = None


class CostUpdate(BaseModel):
    description: Optional[str] = Field(default=None, min_length=1, max_length=200)
    category: Optional[str] = None
    amount: Optional[float] = Field(default=None, gt=0)
    date: Optional[date_type] = None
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
    amount: float = Field(gt=0)
    date: date_type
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


# ---------- Weighing ----------
class WeighingBase(BaseModel):
    date: date_type
    weight_kg: float = Field(gt=0)
    notes: Optional[str] = None


class WeighingCreate(WeighingBase):
    pass


class WeighingOut(WeighingBase):
    id: int
    animal_id: Optional[int] = None
    horse_id: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True


# ---------- Health Record ----------
class HealthRecordBase(BaseModel):
    kind: str
    description: str = Field(min_length=1, max_length=200)
    product: Optional[str] = None
    date: date_type
    next_due: Optional[date_type] = None
    notes: Optional[str] = None


class HealthRecordCreate(HealthRecordBase):
    animal_id: Optional[int] = None
    horse_id: Optional[int] = None


class HealthRecordUpdate(BaseModel):
    kind: Optional[str] = None
    description: Optional[str] = Field(default=None, min_length=1, max_length=200)
    product: Optional[str] = None
    date: Optional[date_type] = None
    next_due: Optional[date_type] = None
    notes: Optional[str] = None


class HealthRecordOut(HealthRecordBase):
    id: int
    animal_id: Optional[int] = None
    horse_id: Optional[int] = None
    subject_name: Optional[str] = None
    subject_type: Optional[str] = None
    herd_name: Optional[str] = None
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
    name: str = Field(min_length=1, max_length=100)
    breed: Optional[str] = None
    birth_date: Optional[date_type] = None
    purchase_date: Optional[date_type] = None
    purchase_cost: float = Field(default=0.0, ge=0)
    status: str = "active"
    sold_price: Optional[float] = None
    sold_date: Optional[date_type] = None
    buyer: Optional[str] = None
    notes: Optional[str] = None


class HorseCreate(HorseBase):
    pass


class HorseUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    breed: Optional[str] = None
    birth_date: Optional[date_type] = None
    purchase_date: Optional[date_type] = None
    purchase_cost: Optional[float] = Field(default=None, ge=0)
    status: Optional[str] = None
    sold_price: Optional[float] = None
    sold_date: Optional[date_type] = None
    buyer: Optional[str] = None
    notes: Optional[str] = None


class HorseOut(HorseBase):
    id: int
    photo_path: Optional[str] = None
    latest_weight: Optional[float] = None
    age_months: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True


# ---------- Horse Cost ----------
class HorseCostBase(BaseModel):
    description: str = Field(min_length=1, max_length=200)
    category: str
    amount: float = Field(gt=0)
    date: date_type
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
    amount: float = Field(gt=0)
    date: date_type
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


# ---------- Overview / Dashboard ----------
class HerdFinance(BaseModel):
    id: int
    name: str
    animal_type: str
    notes: Optional[str] = None
    animal_count: int
    active_count: int
    sold_count: int
    expenses: float
    revenue: float
    profit: float


class MonthPoint(BaseModel):
    month: str
    expenses: float
    revenue: float


class TypeCount(BaseModel):
    animal_type: str
    count: int


class HealthAlert(BaseModel):
    id: int
    subject_name: str
    subject_type: str
    herd_name: Optional[str] = None
    kind: str
    description: str
    next_due: date_type
    days_left: int


class RecentItem(BaseModel):
    kind: str  # cost | sale
    description: str
    amount: float
    date: date_type
    context: Optional[str] = None
    ref_id: int
    ref_kind: str


class OverviewOut(BaseModel):
    herd_count: int
    animal_count: int
    active_animal_count: int
    sold_animal_count: int
    horse_count: int
    active_horse_count: int
    herd_expenses: float
    herd_revenue: float
    herd_profit: float
    horse_expenses: float
    horse_revenue: float
    horse_profit: float
    total_expenses: float
    total_revenue: float
    total_profit: float
    herds: List[HerdFinance]
    monthly: List[MonthPoint]
    types: List[TypeCount]
    alerts: List[HealthAlert]
    recent: List[RecentItem]


class SearchOut(BaseModel):
    herds: List[HerdOut]
    animals: List[AnimalOut]
    horses: List[HorseOut]
