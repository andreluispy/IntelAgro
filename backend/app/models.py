from sqlalchemy import Column, Integer, String, Float, Date, ForeignKey, Text, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from datetime import date

from .database import Base


class Herd(Base):
    __tablename__ = "herds"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    animal_type = Column(String(50), nullable=False)  # cow, goat, sheep, pig, other
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    animals = relationship("Animal", back_populates="herd", cascade="all, delete-orphan")
    costs = relationship("Cost", back_populates="herd", cascade="all, delete-orphan")

    @property
    def animal_count(self) -> int:
        return len(self.animals)


class Animal(Base):
    __tablename__ = "animals"

    id = Column(Integer, primary_key=True, index=True)
    herd_id = Column(Integer, ForeignKey("herds.id"), nullable=False)
    name = Column(String(100), nullable=False)
    breed = Column(String(100), nullable=True)  # raça
    birth_date = Column(Date, nullable=True)
    purchase_date = Column(Date, nullable=True)
    purchase_cost = Column(Float, default=0.0)
    photo_path = Column(String(255), nullable=True)
    status = Column(String(20), default="active")  # active, sold, dead
    sold_price = Column(Float, nullable=True)
    sold_date = Column(Date, nullable=True)
    buyer = Column(String(100), nullable=True)
    notes = Column(Text, nullable=True)
    related_cost_id = Column(Integer, nullable=True)  # custo automático da compra
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    herd = relationship("Herd", back_populates="animals")
    costs = relationship("Cost", back_populates="animal", cascade="all, delete-orphan")
    sales = relationship("Sale", back_populates="animal", cascade="all, delete-orphan")
    weighings = relationship(
        "Weighing",
        back_populates="animal",
        cascade="all, delete-orphan",
        order_by="Weighing.date",
    )
    health_records = relationship(
        "HealthRecord", back_populates="animal", cascade="all, delete-orphan"
    )

    @property
    def herd_name(self):
        return self.herd.name if self.herd else None

    @property
    def latest_weight(self):
        if not self.weighings:
            return None
        return sorted(self.weighings, key=lambda w: w.date)[-1].weight_kg

    @property
    def age_months(self):
        if not self.birth_date:
            return None
        today = date.today()
        months = (today.year - self.birth_date.year) * 12 + (today.month - self.birth_date.month)
        if today.day < self.birth_date.day:
            months -= 1
        return max(months, 0)


class Cost(Base):
    __tablename__ = "costs"

    id = Column(Integer, primary_key=True, index=True)
    herd_id = Column(Integer, ForeignKey("herds.id"), nullable=False)
    animal_id = Column(Integer, ForeignKey("animals.id"), nullable=True)
    description = Column(String(200), nullable=False)
    category = Column(String(50), nullable=False)  # feed, vaccine, medicine, other, animal
    amount = Column(Float, nullable=False)
    date = Column(Date, nullable=False)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    herd = relationship("Herd", back_populates="costs")
    animal = relationship("Animal", back_populates="costs")


class Sale(Base):
    __tablename__ = "sales"

    id = Column(Integer, primary_key=True, index=True)
    animal_id = Column(Integer, ForeignKey("animals.id"), nullable=False)
    amount = Column(Float, nullable=False)
    date = Column(Date, nullable=False)
    buyer = Column(String(100), nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    animal = relationship("Animal", back_populates="sales")


class Weighing(Base):
    __tablename__ = "weighings"

    id = Column(Integer, primary_key=True, index=True)
    animal_id = Column(Integer, ForeignKey("animals.id"), nullable=True)
    horse_id = Column(Integer, ForeignKey("horses.id"), nullable=True)
    date = Column(Date, nullable=False)
    weight_kg = Column(Float, nullable=False)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    animal = relationship("Animal", back_populates="weighings")
    horse = relationship("Horse", back_populates="weighings")


class HealthRecord(Base):
    __tablename__ = "health_records"

    id = Column(Integer, primary_key=True, index=True)
    animal_id = Column(Integer, ForeignKey("animals.id"), nullable=True)
    horse_id = Column(Integer, ForeignKey("horses.id"), nullable=True)
    kind = Column(String(30), nullable=False)  # vaccine, deworming, treatment, checkup, other
    description = Column(String(200), nullable=False)
    product = Column(String(120), nullable=True)
    date = Column(Date, nullable=False)
    next_due = Column(Date, nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    animal = relationship("Animal", back_populates="health_records")
    horse = relationship("Horse", back_populates="health_records")

    @property
    def subject_name(self):
        if self.animal:
            return self.animal.name
        if self.horse:
            return self.horse.name
        return "—"

    @property
    def subject_type(self):
        return "horse" if self.horse_id else "animal"

    @property
    def herd_name(self):
        if self.animal and self.animal.herd:
            return self.animal.herd.name
        if self.horse:
            return "Cavalos"
        return None


class Horse(Base):
    __tablename__ = "horses"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    breed = Column(String(100), nullable=True)  # raça
    birth_date = Column(Date, nullable=True)
    purchase_date = Column(Date, nullable=True)
    purchase_cost = Column(Float, default=0.0)
    photo_path = Column(String(255), nullable=True)
    status = Column(String(20), default="active")  # active, sold, dead
    sold_price = Column(Float, nullable=True)
    sold_date = Column(Date, nullable=True)
    buyer = Column(String(100), nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    costs = relationship("HorseCost", back_populates="horse", cascade="all, delete-orphan")
    sales = relationship("HorseSale", back_populates="horse", cascade="all, delete-orphan")
    weighings = relationship(
        "Weighing",
        back_populates="horse",
        cascade="all, delete-orphan",
        order_by="Weighing.date",
    )
    health_records = relationship(
        "HealthRecord", back_populates="horse", cascade="all, delete-orphan"
    )

    @property
    def latest_weight(self):
        if not self.weighings:
            return None
        return sorted(self.weighings, key=lambda w: w.date)[-1].weight_kg

    @property
    def age_months(self):
        if not self.birth_date:
            return None
        today = date.today()
        months = (today.year - self.birth_date.year) * 12 + (today.month - self.birth_date.month)
        if today.day < self.birth_date.day:
            months -= 1
        return max(months, 0)


class HorseCost(Base):
    __tablename__ = "horse_costs"

    id = Column(Integer, primary_key=True, index=True)
    horse_id = Column(Integer, ForeignKey("horses.id"), nullable=False)
    description = Column(String(200), nullable=False)
    category = Column(String(50), nullable=False)  # feed, vaccine, medicine, other
    amount = Column(Float, nullable=False)
    date = Column(Date, nullable=False)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    horse = relationship("Horse", back_populates="costs")


class HorseSale(Base):
    __tablename__ = "horse_sales"

    id = Column(Integer, primary_key=True, index=True)
    horse_id = Column(Integer, ForeignKey("horses.id"), nullable=False)
    amount = Column(Float, nullable=False)
    date = Column(Date, nullable=False)
    buyer = Column(String(100), nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    horse = relationship("Horse", back_populates="sales")
