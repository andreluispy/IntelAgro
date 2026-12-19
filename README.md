# IntelAgro — SAAS de Gestão de Rebanhos

Sistema profissional para gestão de fazendas de pecuária, construído com **FastAPI (Python)** + **SQLite** no backend e **HTML/Tailwind CSS/JS** no frontend, servido por um único processo.

## Funcionalidades

- **Rebanhos**: criar, editar e excluir rebanhos por tipo (vaca, cabra, ovelha, porco, cavalo, outro).
- **Animais**: cadastro dentro de cada rebanho com nome, raça, datas, custo de compra e foto. Ícone automático desenhado por raça quando não há foto.
- **Custos**: registro de despesas (ração, vacina, remédio, outro) vinculadas ao rebanho e/ou animal.
- **Vendas**: declaração de venda de animal, atualizando automaticamente status e faturamento.
- **Financeiro**: resumo por rebanho com despesas, faturamento, lucro líquido e contagem de animais (ativos/vendidos).
- **Dashboard**: visão geral com totais de rebanhos, animais e lucro.

## Arquitetura

```
IntelAgro/
├── backend/
│   ├── app/
│   │   ├── main.py         # FastAPI: rotas API + serve frontend estático
│   │   ├── database.py     # Conexão SQLite
│   │   ├── models.py       # SQLAlchemy models
│   │   ├── schemas.py      # Pydantic schemas
│   │   ├── crud.py         # Lógica de banco e resumo financeiro
│   │   ├── icons.py        # Geração de ícones por raça (Pillow)
│   │   └── api.py          # Endpoints REST
│   │   └── static/         # Ícones e fotos
│   └── requirements.txt
├── frontend/
│   ├── index.html          # Interface (Tailwind CSS)
│   ├── style.css           # Estilos customizados
│   └── app.js              # Lógica frontend (fetch API, mesma origem)
├── Dockerfile              # Imagem para produção
├── docker-compose.yml      # Orquestração simples
├── .gitignore
└── README.md
```

## Executando em desenvolvimento

### Pré-requisitos
- Python 3.10+

### Passos

```powershell
# 1. Crie e ative um ambiente virtual (recomendado)
python -m venv venv
venv\Scripts\Activate.ps1

# 2. Instale as dependências
pip install -r backend/requirements.txt

# 3. Rode o servidor
cd backend
python -m uvicorn app.main:app --reload

# 4. Acesse no navegador
# http://localhost:8000
```

O banco SQLite (`intelagro.db`) é criado automaticamente na primeira execução.

## Hospedagem em produção (VPS / Servidor)

### Opção A: Docker Compose (recomendado)

```bash
# Clone o repositório
git clone <seu-repo>
cd IntelAgro

# Suba o container
docker-compose up -d --build

# Acesse
# http://seu-dominio:8000
```

### Opção B: Direto no servidor (Ubuntu)

```bash
# 1. Instale Python e git
sudo apt update && sudo apt install -y python3 python3-pip git

# 2. Clone o projeto
git clone <seu-repo>
cd IntelAgro

# 3. Crie ambiente virtual e instale dependências
python3 -m venv venv
source venv/bin/activate
pip install -r backend/requirements.txt

# 4. Rode com Gunicorn + Uvicorn worker (produção)
pip install gunicorn
cd backend
gunicorn -w 4 -k uvicorn.workers.UvicornWorker -b 0.0.0.0:8000 app.main:app
```

### Proxy reverso com Nginx (recomendado)

Instale o Nginx e configure um site disponível:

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

Por padrão o sistema usa **SQLite** (arquivo `intelagro.db`), ideal para uso individual ou pequeno time. Se precisar escalar para múltiplos usuários simultâneos, troque a string de conexão em `backend/app/database.py` para **PostgreSQL**:

```python
SQLALCHEMY_DATABASE_URL = "postgresql+psycopg2://usuario:senha@localhost:5432/intelagro"
```

E instale o driver: `pip install psycopg2-binary`.

## Estrutura de pastas geradas

- `backend/app/intelagro.db` — banco SQLite local
- `backend/app/static/icons/` — ícones automáticos por raça
- `backend/app/static/photos/` — fotos dos animais enviadas

## Licença

Livre para uso e modificação.
