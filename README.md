# IntelAgro — SaaS de Gestão Pecuária

Sistema profissional para gestão de fazendas de pecuária, com **FastAPI (Python) + SQLite** no backend e um frontend estático próprio (HTML + CSS + JavaScript, sem dependências de CDN) servido pelo mesmo processo.

## Funcionalidades

- **Visão geral (dashboard)**: KPIs de animais ativos, cavalos ativos, receitas, despesas e resultado líquido; fluxo de caixa dos últimos 6 meses; composição do rebanho por espécie; alertas sanitários; últimos lançamentos financeiros.
- **Rebanhos**: CRUD completo por espécie (bovinos, caprinos, ovinos, suínos, outros), com ficha dedicada, busca e filtros por tipo.
- **Animais**: cadastro dentro do rebanho com raça, datas de nascimento/compra, custo de compra, observações e foto (upload com validação de extensão). Ícones vetoriais (SVG) desenhados para cada espécie.
  - O custo de compra gera, atualiza e remove automaticamente uma despesa vinculada no financeiro do rebanho (categoria "Compra de animal"), que não pode ser excluída manualmente enquanto o animal existir.
  - Peso atual calculado pela última pesagem; idade calculada em anos/meses.
- **Cavalos (módulo independente)**: cadastro próprio, **fora dos rebanhos**. Cada cavalo tem ficha, foto, pesagens, gastos, sanidade e vendas próprias. O custo de compra do cavalo **não** gera despesa automática — apenas os gastos lançados no cavalo entram no financeiro.
- **Pesagens**: histórico com gráfico de evolução de peso para animais e cavalos, atualizando automaticamente o peso atual.
- **Sanidade**: vacinas, vermifugações, tratamentos e exames com controle de próxima dose, situação (atrasado / próximos 30 dias / pendente / sem pendência) e ação "concluir dose" que remove o alerta da agenda.
- **Financeiro**: gestão de gastos por rebanho e por cavalo, vendas de animais e de cavalos, filtros por tipo de lançamento, resultado por rebanho e visão consolidada dos cavalos.
- **Vendas**: registro e exclusão de vendas; o animal/cavalo é marcado como vendido e, ao excluir a venda, volta ao status ativo.
- **Busca global** (`Ctrl K`): rebanhos, animais e cavalos, ignorando acentos.
- **Exportações**: CSV de animais, cavalos, despesas e vendas + backup completo em JSON.
- **Dados demonstrativos**: script `backend/seed_demo.py` popula o banco com rebanhos, animais, cavalos, pesagens, gastos, vendas e registros sanitários realistas (datas relativas ao dia atual).

## Arquitetura

```
IntelAgro/
├── backend/
│   ├── app/
│   │   ├── main.py         # FastAPI: API + frontend estático
│   │   ├── database.py     # Conexão SQLite (WAL + synchronous=NORMAL)
│   │   ├── models.py       # Models SQLAlchemy
│   │   ├── schemas.py      # Schemas Pydantic
│   │   ├── crud.py         # Regras de negócio e agregações
│   │   ├── icons.py        # Ícone SVG genérico (other.svg) para todos os tipos
│   │   ├── api.py          # Endpoints REST, uploads e exportações
│   │   └── static/
│   │       ├── icons/      # Ícones SVG (other.svg usado para todos os animais + logo)
│   │       └── photos/     # Fotos enviadas de animais e cavalos
│   ├── seed_demo.py        # Dados demonstrativos
│   └── requirements.txt
├── frontend/
│   ├── index.html          # Estrutura da SPA
│   ├── style.css           # Design system (paleta verde-floresta, creme e terra)
│   └── app.js              # Lógica da SPA (fetch API, mesma origem)
├── Dockerfile
├── docker-compose.yml
└── README.md
```

## Executando em desenvolvimento

### Pré-requisitos
- Python 3.10+

```powershell
# 1. Crie e ative um ambiente virtual (recomendado)
python -m venv venv
venv\Scripts\Activate.ps1

# 2. Instale as dependências
pip install -r backend/requirements.txt

# 3. (Opcional) Popule dados demonstrativos
cd backend
python seed_demo.py            # apenas se o banco estiver vazio
# python seed_demo.py --force  # recria a demo do zero (apaga o banco e as fotos)

# 4. Rode o servidor
python -m uvicorn app.main:app --reload

# 5. Acesse no navegador
# http://localhost:8000
```

O banco SQLite (`backend/app/intelagro.db`) é criado automaticamente na primeira execução. O SQLite roda em modo WAL para gravações rápidas.

## API (resumo)

| Recurso | Endpoints |
| --- | --- |
| Rebanhos | `GET/POST /herds`, `GET/PUT/DELETE /herds/{id}` |
| Animais | `GET/POST /animals`, `GET/PUT/DELETE /animals/{id}`, `POST /animals/{id}/photo` |
| Cavalos | `GET/POST /horses`, `GET/PUT/DELETE /horses/{id}`, `POST /horses/{id}/photo` |
| Pesagens | `GET/POST /animals/{id}/weighings`, `GET/POST /horses/{id}/weighings`, `DELETE /weighings/{id}` |
| Gastos | `GET/POST /costs`, `PUT/DELETE /costs/{id}`, `GET/POST /horses/{id}/costs`, `DELETE /horse-costs/{id}` |
| Vendas | `GET/POST /sales`, `DELETE /sales/{id}`, `GET/POST /horses/{id}/sales`, `DELETE /horse-sales/{id}` |
| Sanidade | `GET/POST /health-records`, `PUT/DELETE /health-records/{id}` |
| Financeiro | `GET /financial/{herd_id}`, `GET /overview` |
| Busca | `GET /search?q=` |
| Exportação | `GET /export/animals.csv`, `/export/horses.csv`, `/export/costs.csv`, `/export/sales.csv`, `/export/backup.json` |

## Hospedagem em produção (VPS / Servidor)

### Opção A: Docker Compose

```bash
git clone <seu-repo>
cd IntelAgro
docker-compose up -d --build
# http://seu-dominio:8000
```

### Opção B: Direto no servidor (Ubuntu)

```bash
sudo apt update && sudo apt install -y python3 python3-pip git
git clone <seu-repo>
cd IntelAgro
python3 -m venv venv
source venv/bin/activate
pip install -r backend/requirements.txt
pip install gunicorn
cd backend
gunicorn -w 1 -k uvicorn.workers.UvicornWorker -b 0.0.0.0:8000 app.main:app
```

> Com SQLite, use **1 worker** (ou troque para PostgreSQL) para evitar disputa de escrita no arquivo do banco.

### Proxy reverso com Nginx (recomendado)

```nginx
server {
    listen 80;
    server_name seu-dominio.com;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /static/ {
        alias /caminho/para/IntelAgro/backend/app/static/;
    }
}
```

Para HTTPS, use **Certbot (Let's Encrypt)**:

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d seu-dominio.com
```

## Banco de dados

Por padrão o sistema usa **SQLite** (arquivo `backend/app/intelagro.db` com WAL), ideal para uso individual ou pequeno time. Para escalar, troque a string de conexão em `backend/app/database.py` para PostgreSQL:

```python
SQLALCHEMY_DATABASE_URL = "postgresql+psycopg2://usuario:senha@localhost:5432/intelagro"
```

E instale o driver: `pip install psycopg2-binary`.

## Estrutura de arquivos gerados

- `backend/app/intelagro.db` — banco SQLite local
- `backend/app/static/icons/` — ícones SVG (o genérico `other.svg` é usado para todos os tipos de animal)
- `backend/app/static/photos/` — fotos enviadas de animais e cavalos

## Licença

Livre para uso e modificação.
