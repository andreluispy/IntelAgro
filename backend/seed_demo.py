"""Popula o IntelAgro com dados demonstrativos realistas.

Uso:
    python seed_demo.py          # só popula se o banco estiver vazio
    python seed_demo.py --force  # apaga tudo (inclusive fotos) e recria a demo

As datas são relativas ao dia de hoje para que gráficos, idades e alertas
sanitários (doses atrasadas / próximas) fiquem sempre "vivos".
"""
import os
import sys
from datetime import date, timedelta

from app import crud, models, schemas
from app.database import Base, SessionLocal, engine

PASTA_FOTOS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "app", "static", "photos")

HOJE = date.today()


def d(dias_atras: int) -> date:
    return HOJE - timedelta(days=dias_atras)


def meses(anos: int = 0, meses_: int = 0) -> date:
    total = anos * 12 + meses_
    y = HOJE.year
    m = HOJE.month - total
    while m <= 0:
        m += 12
        y -= 1
    return date(y, m, min(HOJE.day, 28))


def popular(db):
    # ------------------------------------------------------------------ Rebanhos
    gado = crud.create_herd(db, schemas.HerdCreate(
        name="Gado Nelore — Sede", animal_type="cow",
        notes="Cria e recria para corte em pasto rotacionado de 42 ha.",
    ))
    ovelhas = crud.create_herd(db, schemas.HerdCreate(
        name="Ovelhas Santa Inês", animal_type="sheep",
        notes="Plantel de ovinos de corte — matrizes e borregos.",
    ))
    cabras = crud.create_herd(db, schemas.HerdCreate(
        name="Caprinos Leiteiros", animal_type="goat",
        notes="Leite e queijos artesanais para venda na feira local.",
    ))
    suinos = crud.create_herd(db, schemas.HerdCreate(
        name="Suínos — Chiqueiro", animal_type="pig",
        notes="Ciclo de engorda para venda direta e consumo.",
    ))

    # ------------------------------------------------------------------ Gado Nelore
    mimosa = crud.create_animal(db, schemas.AnimalCreate(
        herd_id=gado.id, name="Mimosa", breed="Nelore",
        birth_date=meses(4, 2), purchase_date=d(540), purchase_cost=2500,
        notes="Matriz dócil, ótima habilidade materna.",
    ))
    trovao = crud.create_animal(db, schemas.AnimalCreate(
        herd_id=gado.id, name="Trovão", breed="Nelore",
        birth_date=meses(2, 8), purchase_date=d(360), purchase_cost=1900,
        notes="Garrote em terminação para abate.",
    ))
    estrela = crud.create_animal(db, schemas.AnimalCreate(
        herd_id=gado.id, name="Estrela", breed="Nelore",
        birth_date=meses(3, 1), purchase_date=d(300), purchase_cost=2200,
        notes="Vendida para abate.",
    ))
    for dias, peso, nota in [(125, 438, "Pesagem de entrada no lote"), (62, 452, None), (9, 466, "Boa evolução no pasto")]:
        crud.create_weighing(db, schemas.WeighingCreate(date=d(dias), weight_kg=peso, notes=nota), animal_id=mimosa.id)
    for dias, peso, nota in [(96, 412, None), (48, 448, None), (6, 472, "Pronto para venda")]:
        crud.create_weighing(db, schemas.WeighingCreate(date=d(dias), weight_kg=peso, notes=nota), animal_id=trovao.id)
    crud.create_cost(db, schemas.CostCreate(
        herd_id=gado.id, description="Ração proteinada — silo 1", category="feed",
        amount=860, date=d(15), notes="Saco de 30 kg, lote de 12 unidades.",
    ))
    crud.create_cost(db, schemas.CostCreate(
        herd_id=gado.id, description="Sal mineral e mistura", category="feed",
        amount=240, date=d(8), animal_id=trovao.id,
    ))
    crud.create_cost(db, schemas.CostCreate(
        herd_id=gado.id, description="Vacina aftosa — campanha", category="vaccine",
        amount=320, date=d(72),
    ))
    crud.create_cost(db, schemas.CostCreate(
        herd_id=gado.id, description="Vermífugo e carrapaticida", category="medicine",
        amount=265, date=d(112),
    ))
    crud.create_sale(db, schemas.SaleCreate(
        animal_id=estrela.id, amount=5400, date=d(20),
        buyer="Frigorífico Boi Bom", notes="Pagamento à vista via PIX.",
    ))
    crud.create_health_record(db, schemas.HealthRecordCreate(
        animal_id=mimosa.id, kind="vaccine", description="Vacina aftosa — reforço anual",
        product="Aftovax", date=d(190), next_due=d(4),
        notes="Dose vencida: agendar aplicação na próxima semana.",
    ))
    crud.create_health_record(db, schemas.HealthRecordCreate(
        animal_id=trovao.id, kind="deworming", description="Vermifugação estratégica",
        product="Ivermectina 1%", date=d(170), next_due=d(-12),
    ))
    crud.create_health_record(db, schemas.HealthRecordCreate(
        animal_id=trovao.id, kind="checkup", description="Exame de brucelose",
        date=d(60), notes="Resultado negativo.",
    ))
    crud.create_health_record(db, schemas.HealthRecordCreate(
        animal_id=estrela.id, kind="vaccine", description="Vacina clostridiose",
        product="Polivac", date=d(200), next_due=d(-50),
    ))

    # ------------------------------------------------------------------ Ovelhas
    dona_flor = crud.create_animal(db, schemas.AnimalCreate(
        herd_id=ovelhas.id, name="Dona Flor", breed="Santa Inês",
        birth_date=meses(3, 1), purchase_date=d(420), purchase_cost=650,
        notes="Matriz líder do lote.",
    ))
    bolinha = crud.create_animal(db, schemas.AnimalCreate(
        herd_id=ovelhas.id, name="Bolinha", breed="Santa Inês",
        birth_date=meses(1, 2), purchase_date=d(180), purchase_cost=420,
    ))
    crud.create_weighing(db, schemas.WeighingCreate(date=d(90), weight_kg=58), animal_id=dona_flor.id)
    crud.create_weighing(db, schemas.WeighingCreate(date=d(15), weight_kg=63), animal_id=dona_flor.id)
    crud.create_weighing(db, schemas.WeighingCreate(date=d(30), weight_kg=34), animal_id=bolinha.id)
    crud.create_cost(db, schemas.CostCreate(
        herd_id=ovelhas.id, description="Ração e suplemento para ovelhas", category="feed",
        amount=380, date=d(10),
    ))
    crud.create_cost(db, schemas.CostCreate(
        herd_id=ovelhas.id, description="Vermífugo — lote de outono", category="medicine",
        amount=210, date=d(105),
    ))
    crud.create_cost(db, schemas.CostCreate(
        herd_id=ovelhas.id, description="Sal mineral ovino", category="feed",
        amount=120, date=d(40),
    ))
    crud.create_health_record(db, schemas.HealthRecordCreate(
        animal_id=dona_flor.id, kind="deworming", description="Vermifugação semestral",
        product="Albendazol", date=d(175), next_due=d(-8),
    ))
    crud.create_health_record(db, schemas.HealthRecordCreate(
        animal_id=bolinha.id, kind="vaccine", description="Vacina raiva",
        date=d(30), next_due=d(-335),
    ))

    # ------------------------------------------------------------------ Caprinos
    luna = crud.create_animal(db, schemas.AnimalCreate(
        herd_id=cabras.id, name="Cabrita Luna", breed="Saanen",
        birth_date=meses(2, 2), purchase_date=d(270), purchase_cost=900,
        notes="Alta produção de leite.",
    ))
    crud.create_animal(db, schemas.AnimalCreate(
        herd_id=cabras.id, name="Cabrito Nino", breed="Saanen",
        birth_date=meses(0, 7), purchase_date=d(120), purchase_cost=380,
    ))
    crud.create_weighing(db, schemas.WeighingCreate(date=d(60), weight_kg=44.5), animal_id=luna.id)
    crud.create_weighing(db, schemas.WeighingCreate(date=d(12), weight_kg=47), animal_id=luna.id)
    crud.create_cost(db, schemas.CostCreate(
        herd_id=cabras.id, description="Ração de lactação", category="feed",
        amount=290, date=d(6),
    ))
    crud.create_cost(db, schemas.CostCreate(
        herd_id=cabras.id, description="Vacinas e vermífugo do plantel", category="vaccine",
        amount=160, date=d(78),
    ))
    crud.create_health_record(db, schemas.HealthRecordCreate(
        animal_id=luna.id, kind="vaccine", description="Vacina clostridiose",
        product="Polivac", date=d(30), next_due=d(-152),
    ))

    # ------------------------------------------------------------------ Suínos
    pipo = crud.create_animal(db, schemas.AnimalCreate(
        herd_id=suinos.id, name="Pipo", breed="Duroc x Landrace",
        birth_date=meses(0, 7), purchase_date=d(120), purchase_cost=300,
    ))
    crud.create_weighing(db, schemas.WeighingCreate(date=d(60), weight_kg=52), animal_id=pipo.id)
    crud.create_weighing(db, schemas.WeighingCreate(date=d(20), weight_kg=81), animal_id=pipo.id)
    crud.create_cost(db, schemas.CostCreate(
        herd_id=suinos.id, description="Ração de engorda", category="feed",
        amount=540, date=d(12),
    ))
    crud.create_cost(db, schemas.CostCreate(
        herd_id=suinos.id, description="Vacina peste suína", category="vaccine",
        amount=120, date=d(85),
    ))
    crud.create_health_record(db, schemas.HealthRecordCreate(
        animal_id=pipo.id, kind="deworming", description="Vermifugação do chiqueiro",
        product="Ivermectina", date=d(100), next_due=d(-80),
    ))

    # ------------------------------------------------------------------ Cavalos (independentes)
    relampago = crud.create_horse(db, schemas.HorseCreate(
        name="Relâmpago", breed="Mangalarga Marchador",
        birth_date=meses(8, 0), purchase_date=d(900), purchase_cost=15000,
        notes="Cavalo de lida, muito dócil com o gado.",
    ))
    estrela_sul = crud.create_horse(db, schemas.HorseCreate(
        name="Estrela do Sul", breed="Quarto de Milha",
        birth_date=meses(4, 6), purchase_date=d(430), purchase_cost=9500,
        notes="Égua de tambor e trabalho leve.",
    ))

    sereno = crud.create_horse(db, schemas.HorseCreate(
        name="Sereno", breed="Mangalarga Marchador",
        birth_date=meses(7, 0), purchase_date=d(1080), purchase_cost=11000,
        notes="Vendido para apartação.",
    ))
    for dias, peso in [(180, 420), (90, 428), (20, 435)]:
        crud.create_weighing(db, schemas.WeighingCreate(date=d(dias), weight_kg=peso), horse_id=relampago.id)
    for dias, peso in [(120, 380), (25, 392)]:
        crud.create_weighing(db, schemas.WeighingCreate(date=d(dias), weight_kg=peso), horse_id=estrela_sul.id)
    crud.create_horse_cost(db, schemas.HorseCostCreate(
        horse_id=relampago.id, description="Ração, ferrageamento e veterinário",
        category="feed", amount=480, date=d(22),
    ))
    crud.create_horse_cost(db, schemas.HorseCostCreate(
        horse_id=relampago.id, description="Vacina influenza equina",
        category="vaccine", amount=260, date=d(160),
    ))
    crud.create_horse_cost(db, schemas.HorseCostCreate(
        horse_id=estrela_sul.id, description="Vacina e vermifugação",
        category="vaccine", amount=220, date=d(68),
    ))
    crud.create_horse_cost(db, schemas.HorseCostCreate(
        horse_id=sereno.id, description="Ração e cuidados antes da venda",
        category="feed", amount=390, date=d(42),
    ))
    crud.create_horse_sale(db, schemas.HorseSaleCreate(
        horse_id=sereno.id, amount=16500, date=d(12),
        buyer="Haras Sol Nascente", notes="Vendido para apartação.",
    ))
    crud.create_health_record(db, schemas.HealthRecordCreate(
        horse_id=relampago.id, kind="vaccine", description="Vacina influenza equina",
        product="Equi-Flu", date=d(160), next_due=d(-6),
    ))
    crud.create_health_record(db, schemas.HealthRecordCreate(
        horse_id=estrela_sul.id, kind="checkup", description="Avaliação odontológica",
        date=d(70), next_due=d(-110),
    ))
def main():
    forcar = "--force" in sys.argv
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        ja_tem = db.query(models.Herd).count() or db.query(models.Horse).count()
        if ja_tem and not forcar:
            print("Banco já possui dados. Use --force para recriar a demonstração.")
            return
        if forcar:
            Base.metadata.drop_all(bind=engine)
            Base.metadata.create_all(bind=engine)
            if os.path.isdir(PASTA_FOTOS):
                for nome in os.listdir(PASTA_FOTOS):
                    caminho = os.path.join(PASTA_FOTOS, nome)
                    if os.path.isfile(caminho):
                        os.remove(caminho)
        popular(db)
        print("Dados demonstrativos criados com sucesso.")
        print(f"Rebanhos: {db.query(models.Herd).count()} | Animais: {db.query(models.Animal).count()} | Cavalos: {db.query(models.Horse).count()}")
    finally:
        db.close()


if __name__ == "__main__":
    main()
