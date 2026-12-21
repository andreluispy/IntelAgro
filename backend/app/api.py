import csv
import io
import mimetypes
import os
import shutil
from datetime import date, datetime
from typing import List, Optional

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.responses import FileResponse, StreamingResponse
from sqlalchemy.orm import Session

from . import crud, icons, models, schemas
from .database import engine, get_db

router = APIRouter()

# cria tabelas e ícones padrão
models.Base.metadata.create_all(bind=engine)
icons.ensure_default_icons()

PASTA_FOTOS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static", "photos")
os.makedirs(PASTA_FOTOS, exist_ok=True)

EXTENSOES_FOTO = {".jpg", ".jpeg", ".png", ".webp", ".gif"}

TIPO_LABEL = {
    "cow": "Vaca",
    "goat": "Cabra",
    "sheep": "Ovelha",
    "pig": "Porco",
    "horse": "Cavalo",
    "other": "Outro",
}
STATUS_LABEL = {"active": "Ativo", "sold": "Vendido", "dead": "Morto"}
CATEGORIA_LABEL = {
    "feed": "Ração/Alimento",
    "vaccine": "Vacina",
    "medicine": "Remédio",
    "animal": "Compra de animal",
    "other": "Outro",
}
SAUDE_LABEL = {
    "vaccine": "Vacina",
    "deworming": "Vermifugação",
    "treatment": "Tratamento",
    "checkup": "Exame/Check-up",
    "other": "Outro",
}


def _data_br(valor) -> str:
    return valor.strftime("%d/%m/%Y") if valor else ""


def _valor_br(valor) -> str:
    return f"{float(valor or 0):.2f}".replace(".", ",")


def _csv_response(filename: str, headers, rows):
    buffer = io.StringIO()
    buffer.write("\ufeff")  # BOM para Excel
    writer = csv.writer(buffer, delimiter=";", lineterminator="\r\n")
    writer.writerow(headers)
    writer.writerows(rows)
    return StreamingResponse(
        iter([buffer.getvalue()]),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


def _salvar_foto(file: UploadFile, prefixo: str) -> str:
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in EXTENSOES_FOTO:
        ext = ".jpg"
    filename = f"{prefixo}{ext}"
    path = os.path.join(PASTA_FOTOS, filename)
    with open(path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    return f"/static/photos/{filename}"


def _remover_foto(photo_path: Optional[str]) -> None:
    """Remove o arquivo de foto antigo (ao substituir ou excluir o cadastro)."""
    if not photo_path:
        return
    filename = os.path.basename(photo_path)
    path = os.path.join(PASTA_FOTOS, filename)
    try:
        if os.path.isfile(path) and os.path.commonpath([os.path.abspath(path), os.path.abspath(PASTA_FOTOS)]) == os.path.abspath(PASTA_FOTOS):
            os.remove(path)
    except OSError:
        pass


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
    if not crud.get_herd(db, animal.herd_id):
        raise HTTPException(status_code=404, detail="Rebanho não encontrado")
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
    animal = crud.get_animal(db, animal_id)
    if not animal:
        raise HTTPException(status_code=404, detail="Animal não encontrado")
    photo_path = animal.photo_path
    crud.delete_animal(db, animal_id)
    _remover_foto(photo_path)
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
    old_photo = animal.photo_path
    animal.photo_path = _salvar_foto(file, f"animal_{animal_id}")
    db.commit()
    db.refresh(animal)
    if old_photo and old_photo != animal.photo_path:
        _remover_foto(old_photo)
    return {"photo_path": animal.photo_path}


@router.get("/icons/{animal_type}")
def get_icon(animal_type: str):
    path = icons.get_icon_path(animal_type)
    media_type = mimetypes.guess_type(path)[0] or "image/svg+xml"
    return FileResponse(path, media_type=media_type)


# ---------- Costs ----------
@router.get("/costs", response_model=List[schemas.CostOut])
def list_costs(herd_id: Optional[int] = None, db: Session = Depends(get_db)):
    return crud.get_costs(db, herd_id)


@router.post("/costs", response_model=schemas.CostOut)
def create_cost(cost: schemas.CostCreate, db: Session = Depends(get_db)):
    if not crud.get_herd(db, cost.herd_id):
        raise HTTPException(status_code=404, detail="Rebanho não encontrado")
    if cost.animal_id is not None:
        animal = crud.get_animal(db, cost.animal_id)
        if not animal or animal.herd_id != cost.herd_id:
            raise HTTPException(status_code=400, detail="Animal não pertence a este rebanho")
    return crud.create_cost(db, cost)


@router.put("/costs/{cost_id}", response_model=schemas.CostOut)
def update_cost(cost_id: int, cost: schemas.CostUpdate, db: Session = Depends(get_db)):
    updated = crud.update_cost(db, cost_id, cost)
    if not updated:
        raise HTTPException(status_code=404, detail="Custo não encontrado")
    return updated


@router.delete("/costs/{cost_id}")
def delete_cost(cost_id: int, db: Session = Depends(get_db)):
    cost = crud.get_cost(db, cost_id)
    if not cost:
        raise HTTPException(status_code=404, detail="Custo não encontrado")
    if crud.cost_is_linked_to_animal(db, cost_id):
        raise HTTPException(
            status_code=400,
            detail="Este gasto é gerado automaticamente pela compra do animal. Altere o custo de compra na ficha do animal.",
        )
    crud.delete_cost(db, cost_id)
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
    if animal.status == "sold":
        raise HTTPException(
            status_code=400,
            detail="Este animal já está vendido. Exclua a venda anterior para registrar outra.",
        )
    if animal.status != "active":
        raise HTTPException(status_code=400, detail="Somente animais ativos podem ser vendidos.")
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


@router.get("/overview", response_model=schemas.OverviewOut)
def overview(db: Session = Depends(get_db)):
    return crud.get_overview(db)


@router.get("/search", response_model=schemas.SearchOut)
def search(q: str = "", db: Session = Depends(get_db)):
    return crud.search(db, q)


# ---------- Weighings ----------
@router.get("/animals/{animal_id}/weighings", response_model=List[schemas.WeighingOut])
def list_animal_weighings(animal_id: int, db: Session = Depends(get_db)):
    if not crud.get_animal(db, animal_id):
        raise HTTPException(status_code=404, detail="Animal não encontrado")
    return crud.get_weighings(db, animal_id=animal_id)


@router.post("/animals/{animal_id}/weighings", response_model=schemas.WeighingOut)
def create_animal_weighing(
    animal_id: int, weighing: schemas.WeighingCreate, db: Session = Depends(get_db)
):
    if not crud.get_animal(db, animal_id):
        raise HTTPException(status_code=404, detail="Animal não encontrado")
    return crud.create_weighing(db, weighing, animal_id=animal_id)


@router.get("/horses/{horse_id}/weighings", response_model=List[schemas.WeighingOut])
def list_horse_weighings(horse_id: int, db: Session = Depends(get_db)):
    if not crud.get_horse(db, horse_id):
        raise HTTPException(status_code=404, detail="Cavalo não encontrado")
    return crud.get_weighings(db, horse_id=horse_id)


@router.post("/horses/{horse_id}/weighings", response_model=schemas.WeighingOut)
def create_horse_weighing(
    horse_id: int, weighing: schemas.WeighingCreate, db: Session = Depends(get_db)
):
    if not crud.get_horse(db, horse_id):
        raise HTTPException(status_code=404, detail="Cavalo não encontrado")
    return crud.create_weighing(db, weighing, horse_id=horse_id)


@router.delete("/weighings/{weighing_id}")
def delete_weighing(weighing_id: int, db: Session = Depends(get_db)):
    ok = crud.delete_weighing(db, weighing_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Pesagem não encontrada")
    return {"ok": True}


# ---------- Health Records ----------
@router.get("/health-records", response_model=List[schemas.HealthRecordOut])
def list_health_records(
    animal_id: Optional[int] = None,
    horse_id: Optional[int] = None,
    status: Optional[str] = None,
    db: Session = Depends(get_db),
):
    return crud.get_health_records(db, animal_id=animal_id, horse_id=horse_id, status=status)


@router.post("/health-records", response_model=schemas.HealthRecordOut)
def create_health_record(record: schemas.HealthRecordCreate, db: Session = Depends(get_db)):
    if (record.animal_id is None) == (record.horse_id is None):
        raise HTTPException(status_code=400, detail="Informe o animal ou o cavalo do evento")
    if record.animal_id is not None and not crud.get_animal(db, record.animal_id):
        raise HTTPException(status_code=404, detail="Animal não encontrado")
    if record.horse_id is not None and not crud.get_horse(db, record.horse_id):
        raise HTTPException(status_code=404, detail="Cavalo não encontrado")
    return crud.create_health_record(db, record)


@router.put("/health-records/{record_id}", response_model=schemas.HealthRecordOut)
def update_health_record(
    record_id: int, record: schemas.HealthRecordUpdate, db: Session = Depends(get_db)
):
    updated = crud.update_health_record(db, record_id, record)
    if not updated:
        raise HTTPException(status_code=404, detail="Registro sanitário não encontrado")
    return updated


@router.delete("/health-records/{record_id}")
def delete_health_record(record_id: int, db: Session = Depends(get_db)):
    ok = crud.delete_health_record(db, record_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Registro sanitário não encontrado")
    return {"ok": True}


# ---------- Horses (independentes de rebanho) ----------
@router.get("/horses", response_model=List[schemas.HorseOut])
def list_horses(db: Session = Depends(get_db)):
    return crud.get_horses(db)


@router.post("/horses", response_model=schemas.HorseOut)
def create_horse(horse: schemas.HorseCreate, db: Session = Depends(get_db)):
    return crud.create_horse(db, horse)


@router.get("/horses/{horse_id}", response_model=schemas.HorseOut)
def get_horse(horse_id: int, db: Session = Depends(get_db)):
    horse = crud.get_horse(db, horse_id)
    if not horse:
        raise HTTPException(status_code=404, detail="Cavalo não encontrado")
    return horse


@router.put("/horses/{horse_id}", response_model=schemas.HorseOut)
def update_horse(horse_id: int, horse: schemas.HorseUpdate, db: Session = Depends(get_db)):
    updated = crud.update_horse(db, horse_id, horse)
    if not updated:
        raise HTTPException(status_code=404, detail="Cavalo não encontrado")
    return updated


@router.delete("/horses/{horse_id}")
def delete_horse(horse_id: int, db: Session = Depends(get_db)):
    horse = crud.get_horse(db, horse_id)
    if not horse:
        raise HTTPException(status_code=404, detail="Cavalo não encontrado")
    photo_path = horse.photo_path
    crud.delete_horse(db, horse_id)
    _remover_foto(photo_path)
    return {"ok": True}


@router.post("/horses/{horse_id}/photo")
async def upload_horse_photo(
    horse_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    horse = crud.get_horse(db, horse_id)
    if not horse:
        raise HTTPException(status_code=404, detail="Cavalo não encontrado")
    old_photo = horse.photo_path
    horse.photo_path = _salvar_foto(file, f"horse_{horse_id}")
    db.commit()
    db.refresh(horse)
    if old_photo and old_photo != horse.photo_path:
        _remover_foto(old_photo)
    return {"photo_path": horse.photo_path}


# ---------- Horse Costs ----------
@router.get("/horses/{horse_id}/costs", response_model=List[schemas.HorseCostOut])
def list_horse_costs(horse_id: int, db: Session = Depends(get_db)):
    if not crud.get_horse(db, horse_id):
        raise HTTPException(status_code=404, detail="Cavalo não encontrado")
    return crud.get_horse_costs(db, horse_id)


@router.post("/horses/{horse_id}/costs", response_model=schemas.HorseCostOut)
def create_horse_cost(horse_id: int, cost: schemas.HorseCostCreate, db: Session = Depends(get_db)):
    horse = crud.get_horse(db, horse_id)
    if not horse:
        raise HTTPException(status_code=404, detail="Cavalo não encontrado")
    data = cost.model_dump()
    data["horse_id"] = horse_id
    return crud.create_horse_cost(db, schemas.HorseCostCreate(**data))


@router.delete("/horse-costs/{cost_id}")
def delete_horse_cost(cost_id: int, db: Session = Depends(get_db)):
    ok = crud.delete_horse_cost(db, cost_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Custo não encontrado")
    return {"ok": True}


# ---------- Horse Sales ----------
@router.get("/horses/{horse_id}/sales", response_model=List[schemas.HorseSaleOut])
def list_horse_sales(horse_id: int, db: Session = Depends(get_db)):
    if not crud.get_horse(db, horse_id):
        raise HTTPException(status_code=404, detail="Cavalo não encontrado")
    return crud.get_horse_sales(db, horse_id)


@router.post("/horses/{horse_id}/sales", response_model=schemas.HorseSaleOut)
def create_horse_sale(horse_id: int, sale: schemas.HorseSaleCreate, db: Session = Depends(get_db)):
    horse = crud.get_horse(db, horse_id)
    if not horse:
        raise HTTPException(status_code=404, detail="Cavalo não encontrado")
    if horse.status == "sold":
        raise HTTPException(
            status_code=400,
            detail="Este cavalo já está vendido. Exclua a venda anterior para registrar outra.",
        )
    if horse.status != "active":
        raise HTTPException(status_code=400, detail="Somente cavalos ativos podem ser vendidos.")
    data = sale.model_dump()
    data["horse_id"] = horse_id
    return crud.create_horse_sale(db, schemas.HorseSaleCreate(**data))


@router.delete("/horse-sales/{sale_id}")
def delete_horse_sale(sale_id: int, db: Session = Depends(get_db)):
    ok = crud.delete_horse_sale(db, sale_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Venda não encontrada")
    return {"ok": True}


# ---------- Exportações ----------
@router.get("/export/animals.csv")
def export_animals(db: Session = Depends(get_db)):
    herds = {h.id: h for h in crud.get_herds(db)}
    rows = []
    for a in crud.get_animals(db):
        herd = herds.get(a.herd_id)
        rows.append(
            [
                a.id,
                a.name,
                herd.name if herd else "",
                TIPO_LABEL.get(herd.animal_type, herd.animal_type) if herd else "",
                a.breed or "",
                _data_br(a.birth_date),
                a.age_months if a.age_months is not None else "",
                _valor_br(a.latest_weight) if a.latest_weight is not None else "",
                _data_br(a.purchase_date),
                _valor_br(a.purchase_cost),
                STATUS_LABEL.get(a.status, a.status),
                _valor_br(a.sold_price) if a.sold_price is not None else "",
                _data_br(a.sold_date),
                a.buyer or "",
            ]
        )
    headers = [
        "ID", "Nome", "Rebanho", "Tipo", "Raça", "Nascimento", "Idade (meses)",
        "Peso atual (kg)", "Data compra", "Custo compra (R$)", "Status",
        "Valor venda (R$)", "Data venda", "Comprador",
    ]
    return _csv_response("intelagro_animais.csv", headers, rows)


@router.get("/export/horses.csv")
def export_horses(db: Session = Depends(get_db)):
    rows = []
    for h in crud.get_horses(db):
        rows.append(
            [
                h.id,
                h.name,
                h.breed or "",
                _data_br(h.birth_date),
                h.age_months if h.age_months is not None else "",
                _valor_br(h.latest_weight) if h.latest_weight is not None else "",
                _data_br(h.purchase_date),
                _valor_br(h.purchase_cost),
                STATUS_LABEL.get(h.status, h.status),
                _valor_br(h.sold_price) if h.sold_price is not None else "",
                _data_br(h.sold_date),
                h.buyer or "",
            ]
        )
    headers = [
        "ID", "Nome", "Raça", "Nascimento", "Idade (meses)", "Peso atual (kg)",
        "Data compra", "Custo compra (R$)", "Status", "Valor venda (R$)",
        "Data venda", "Comprador",
    ]
    return _csv_response("intelagro_cavalos.csv", headers, rows)


@router.get("/export/costs.csv")
def export_costs(db: Session = Depends(get_db)):
    herds = {h.id: h for h in crud.get_herds(db)}
    rows = []
    for c in crud.get_costs(db):
        herd = herds.get(c.herd_id)
        rows.append(
            [
                c.id,
                "Rebanho",
                herd.name if herd else "",
                c.description,
                CATEGORIA_LABEL.get(c.category, c.category),
                _valor_br(c.amount),
                _data_br(c.date),
                c.notes or "",
            ]
        )
    for c in db.query(models.HorseCost).order_by(models.HorseCost.date.desc()).all():
        horse = crud.get_horse(db, c.horse_id)
        rows.append(
            [
                c.id,
                "Cavalo",
                horse.name if horse else "",
                c.description,
                CATEGORIA_LABEL.get(c.category, c.category),
                _valor_br(c.amount),
                _data_br(c.date),
                c.notes or "",
            ]
        )
    rows.sort(key=lambda r: r[6].split("/")[::-1], reverse=True)
    headers = ["ID", "Origem", "Rebanho/Cavalo", "Descrição", "Categoria", "Valor (R$)", "Data", "Observações"]
    return _csv_response("intelagro_despesas.csv", headers, rows)


@router.get("/export/sales.csv")
def export_sales(db: Session = Depends(get_db)):
    rows = []
    for s in crud.get_sales(db):
        animal = crud.get_animal(db, s.animal_id)
        herd = crud.get_herd(db, animal.herd_id) if animal else None
        rows.append(
            [
                s.id,
                "Rebanho",
                herd.name if herd else "",
                animal.name if animal else "",
                _valor_br(s.amount),
                _data_br(s.date),
                s.buyer or "",
                s.notes or "",
            ]
        )
    for s in db.query(models.HorseSale).order_by(models.HorseSale.date.desc()).all():
        horse = crud.get_horse(db, s.horse_id)
        rows.append(
            [
                s.id,
                "Cavalo",
                "Cavalos",
                horse.name if horse else "",
                _valor_br(s.amount),
                _data_br(s.date),
                s.buyer or "",
                s.notes or "",
            ]
        )
    rows.sort(key=lambda r: r[5].split("/")[::-1], reverse=True)
    headers = ["ID", "Origem", "Rebanho", "Animal", "Valor (R$)", "Data", "Comprador", "Observações"]
    return _csv_response("intelagro_vendas.csv", headers, rows)


@router.get("/export/backup.json")
def export_backup(db: Session = Depends(get_db)):
    def dump(items, schema):
        return [schema.model_validate(item).model_dump(mode="json") for item in items]

    data = {
        "exported_at": datetime.now().isoformat(),
        "herds": dump(crud.get_herds(db), schemas.HerdOut),
        "animals": dump(crud.get_animals(db), schemas.AnimalOut),
        "costs": dump(crud.get_costs(db), schemas.CostOut),
        "sales": dump(crud.get_sales(db), schemas.SaleOut),
        "horses": dump(crud.get_horses(db), schemas.HorseOut),
        "horse_costs": dump(db.query(models.HorseCost).all(), schemas.HorseCostOut),
        "horse_sales": dump(db.query(models.HorseSale).all(), schemas.HorseSaleOut),
        "weighings": dump(db.query(models.Weighing).all(), schemas.WeighingOut),
        "health_records": dump(db.query(models.HealthRecord).all(), schemas.HealthRecordOut),
    }
    import json as _json

    payload = _json.dumps(data, ensure_ascii=False, indent=2)
    return StreamingResponse(
        iter([payload]),
        media_type="application/json; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="intelagro_backup.json"'},
    )
