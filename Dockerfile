FROM python:3.11-slim

WORKDIR /app

# Instala dependências do sistema para compilar Pillow e outras
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    libjpeg-dev \
    zlib1g-dev \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Copia requirements e instala dependências Python
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copia o código da aplicação
COPY backend/ ./backend/
COPY frontend/ ./frontend/

# Expõe a porta da aplicação
EXPOSE 8000

# Comando de inicialização (produção: sem reload)
CMD ["python", "-m", "uvicorn", "backend.app.main:app", "--host", "0.0.0.0", "--port", "8000"]
