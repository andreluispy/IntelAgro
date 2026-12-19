import os

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

from . import api

APP_DIR = os.path.dirname(os.path.abspath(__file__))     # backend/app/
BASE_DIR = os.path.dirname(APP_DIR)                      # backend/
FRONTEND_DIR = os.path.join(BASE_DIR, "..", "frontend")  # IntelAgro/frontend/
STATIC_DIR = os.path.join(APP_DIR, "static")             # backend/app/static

app = FastAPI(title="IntelAgro - Gestão de Rebanhos", version="1.0.0")

# CORS — em produção, restrinja allow_origins ao seu domínio
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 1) Rotas da API têm prioridade
app.include_router(api.router)

# 2) Arquivos estáticos (ícones gerados e fotos dos animais)
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

# 3) Frontend estático na raiz — serve index.html e assets
app.mount(
    "/",
    StaticFiles(directory=FRONTEND_DIR, html=True),
    name="frontend",
)

if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
