from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import List, Optional
import shutil
import os

from . import models, schemas, crud, icons
from .database import get_db, engine

router = APIRouter()

# cria tabelas e ícones padrão
models.Base.metadata.create_all(bind=engine)
icons.ensure_default_icons()

PASTA_FOTOS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static", "photos")
os.makedirs(PASTA_FOTOS, exist_ok=True)


# ---------- Herds ----------
@router.get("/herds", response_model=List[schemas.HerdOut])
def list_herds(db: Session = Depends(get_db)):
    return crud.get_herds(db)


@router.post("/herds", response_model=schemas.HerdOut)
def create_herd(herd: schemas.HerdCreate, db: Session = Depends(get_db)):
    return crud.create_herd(db, herd)


@router.get("/herds/{herd_id}", response_model=schemas.HerdOut)
def get_herd(herd_id: int, db: Session = Depends(get_db)):
    herd = crud.get_herd(db, herd_id)
    if not herd:
        raise HTTPException(status_code=404, detail="Rebanho não encontrado")
    return herd


@router.put("/herds/{herd_id}", response_model=schemas.HerdOut)
def update_herd(herd_id: int, herd: schemas.HerdUpdate, db: Session = Depends(get_db)):
    updated = crud.update_herd(db, herd_id, herd)
    if not updated:
        raise HTTPException(status_code=404, detail="Rebanho não encontrado")
    return updated


@router.delete("/herds/{herd_id}")
def delete_herd(herd_id: int, db: Session = Depends(get_db)):
    ok = crud.delete_herd(db, herd_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Rebanho não encontrado")
    return {"ok": True}


# ---------- Animals ----------
@router.get("/animals", response_model=List[schemas.AnimalOut])
def list_animals(herd_id: Optional[int] = None, db: Session = Depends(get_db)):
    return crud.get_animals(db, herd_id)


@router.post("/animals", response_model=schemas.AnimalOut)
def create_animal(animal: schemas.AnimalCreate, db: Session = Depends(get_db)):
    return crud.create_animal(db, animal)


@router.get("/animals/{animal_id}", response_model=schemas.AnimalOut)
def get_animal(animal_id: int, db: Session = Depends(get_db)):
    animal = crud.get_animal(db, animal_id)
    if not animal:
        raise HTTPException(status_code=404, detail="Animal não encontrado")
    return animal


@router.put("/animals/{animal_id}", response_model=schemas.AnimalOut)
def update_animal(animal_id: int, animal: schemas.AnimalUpdate, db: Session = Depends(get_db)):
    updated = crud.update_animal(db, animal_id, animal)
    if not updated:
        raise HTTPException(status_code=404, detail="Animal não encontrado")
    return updated


@router.delete("/animals/{animal_id}")
def delete_animal(animal_id: int, db: Session = Depends(get_db)):
    ok = crud.delete_animal(db, animal_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Animal não encontrado")
    return {"ok": True}


@router.post("/animals/{animal_id}/photo")
async def upload_photo(
    animal_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    animal = crud.get_animal(db, animal_id)
    if not animal:
        raise HTTPException(status_code=404, detail="Animal não encontrado")

    ext = os.path.splitext(file.filename)[1]
    filename = f"animal_{animal_id}{ext}"
    path = os.path.join(PASTA_FOTOS, filename)

    with open(path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # guarda caminho relativo para servir depois
    animal.photo_path = f"/static/photos/{filename}"
    db.commit()
    db.refresh(animal)
    return {"photo_path": animal.photo_path}


@router.get("/icons/{animal_type}")
def get_icon(animal_type: str):
    path = icons.get_icon_path(animal_type)
    return FileResponse(path, media_type="image/png")


# ---------- Costs ----------
@router.get("/costs", response_model=List[schemas.CostOut])
def list_costs(herd_id: Optional[int] = None, db: Session = Depends(get_db)):
    return crud.get_costs(db, herd_id)


@router.post("/costs", response_model=schemas.CostOut)
def create_cost(cost: schemas.CostCreate, db: Session = Depends(get_db)):
    return crud.create_cost(db, cost)


@router.put("/costs/{cost_id}", response_model=schemas.CostOut)
def update_cost(cost_id: int, cost: schemas.CostUpdate, db: Session = Depends(get_db)):
    updated = crud.update_cost(db, cost_id, cost)
    if not updated:
        raise HTTPException(status_code=404, detail="Custo não encontrado")
    return updated


@router.delete("/costs/{cost_id}")
def delete_cost(cost_id: int, db: Session = Depends(get_db)):
    ok = crud.delete_cost(db, cost_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Custo não encontrado")
    return {"ok": True}


# ---------- Sales ----------
@router.get("/sales", response_model=List[schemas.SaleOut])
def list_sales(db: Session = Depends(get_db)):
    return crud.get_sales(db)


@router.post("/sales", response_model=schemas.SaleOut)
def create_sale(sale: schemas.SaleCreate, db: Session = Depends(get_db)):
    animal = crud.get_animal(db, sale.animal_id)
    if not animal:
        raise HTTPException(status_code=404, detail="Animal não encontrado")
    return crud.create_sale(db, sale)


@router.delete("/sales/{sale_id}")
def delete_sale(sale_id: int, db: Session = Depends(get_db)):
    ok = crud.delete_sale(db, sale_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Venda não encontrada")
    return {"ok": True}


# ---------- Financial ----------
@router.get("/financial/{herd_id}", response_model=schemas.FinancialSummary)
def financial_summary(herd_id: int, db: Session = Depends(get_db)):
    summary = crud.get_financial_summary(db, herd_id)
    if not summary:
        raise HTTPException(status_code=404, detail="Rebanho não encontrado")
    return summary
