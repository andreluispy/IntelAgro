"""Gera ícones simples desenhados para cada raça/tipo de animal quando não há foto."""
import os
from PIL import Image, ImageDraw, ImageFont

ICON_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static", "icons")
SIZE = (200, 200)

# Cores por tipo de animal (paleta terrosa / do agro)
TYPE_COLORS = {
    "cow": ("#FFFFFF", "#1F2937"),        # branco com manchas pretas
    "goat": ("#D97706", "#92400E"),       # marrom/âmbar
    "sheep": ("#F3F4F6", "#9CA3AF"),      # branco cinza (ovelha)
    "pig": ("#FBBF24", "#B45309"),        # rosa/suave
    "horse": ("#78350F", "#451A03"),      # marrom escuro
    "other": ("#6B7280", "#374151"),      # cinza
}


def _ensure_dir():
    os.makedirs(ICON_DIR, exist_ok=True)


def _draw_cow(draw, cx, cy, r):
    # Corpo branco com manchas pretas simples
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=TYPE_COLORS["cow"][0])
    # manchas
    draw.ellipse([cx - r * 0.5, cy - r * 0.4, cx + r * 0.2, cy + r * 0.2], fill=TYPE_COLORS["cow"][1])
    draw.ellipse([cx + r * 0.2, cy - r * 0.6, cx + r * 0.7, cy - r * 0.1], fill=TYPE_COLORS["cow"][1])
    # focinho
    draw.ellipse([cx - r * 0.25, cy + r * 0.35, cx + r * 0.25, cy + r * 0.65], fill="#4B5563")
    # chifres pequenos
    draw.line([cx - r * 0.55, cy - r * 0.6, cx - r * 0.85, cy - r * 1.0], fill=TYPE_COLORS["cow"][1], width=4)
    draw.line([cx + r * 0.55, cy - r * 0.6, cx + r * 0.85, cy - r * 1.0], fill=TYPE_COLORS["cow"][1], width=4)


def _draw_goat(draw, cx, cy, r):
    cor, escura = TYPE_COLORS["goat"]
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=cor)
    # barba
    draw.ellipse([cx - r * 0.2, cy + r * 0.55, cx + r * 0.2, cy + r * 0.85], fill=escura)
    # chifres curvos
    draw.arc([cx - r * 0.7, cy - r * 0.9, cx - r * 0.1, cy - r * 0.1], start=200, end=320, fill=escura, width=5)
    draw.arc([cx + r * 0.1, cy - r * 0.9, cx + r * 0.7, cy - r * 0.1], start=40, end=160, fill=escura, width=5)
    # focinho
    draw.ellipse([cx - r * 0.25, cy + r * 0.2, cx + r * 0.25, cy + r * 0.5], fill="#FCD34D")


def _draw_sheep(draw, cx, cy, r):
    cor, escura = TYPE_COLORS["sheep"]
    # corpo fofo (múltiplos círculos)
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=cor)
    draw.ellipse([cx - r * 0.6, cy + r * 0.2, cx + r * 0.6, cy + r * 1.0], fill=cor)
    draw.ellipse([cx - r * 0.5, cy - r * 0.5, cx + r * 0.5, cy + r * 0.5], fill="#FFFFFF")
    # rosto
    draw.ellipse([cx - r * 0.25, cy + r * 0.25, cx + r * 0.25, cy + r * 0.7], fill="#E5E7EB")
    # pernas simples
    draw.rectangle([cx - r * 0.35, cy + r * 0.9, cx - r * 0.2, cy + r * 1.0], fill=escura)
    draw.rectangle([cx + r * 0.2, cy + r * 0.9, cx + r * 0.35, cy + r * 1.0], fill=escura)


def _draw_pig(draw, cx, cy, r):
    cor, escura = TYPE_COLORS["pig"]
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill="#FB923C")
    # focinho rosado grande
    draw.ellipse([cx - r * 0.4, cy + r * 0.1, cx + r * 0.4, cy + r * 0.6], fill="#FCD34D")
    draw.ellipse([cx - r * 0.2, cy + r * 0.25, cx - r * 0.05, cy + r * 0.4], fill="#B45309")
    draw.ellipse([cx + r * 0.05, cy + r * 0.25, cx + r * 0.2, cy + r * 0.4], fill="#B45309")
    # orelhas
    draw.ellipse([cx - r * 0.9, cy - r * 0.6, cx - r * 0.2, cy], fill="#FB923C")
    draw.ellipse([cx + r * 0.2, cy - r * 0.6, cx + r * 0.9, cy], fill="#FB923C")


def _draw_horse(draw, cx, cy, r):
    cor, escura = TYPE_COLORS["horse"]
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=cor)
    # crina
    draw.ellipse([cx - r * 0.8, cy - r * 0.9, cx - r * 0.1, cy + r * 0.2], fill=escura)
    # focinho
    draw.ellipse([cx - r * 0.3, cy + r * 0.3, cx + r * 0.3, cy + r * 0.8], fill="#D97706")
    # orelha
    draw.line([cx - r * 0.4, cy - r * 0.8, cx - r * 0.6, cy - r * 1.2], fill=cor, width=6)
    draw.line([cx + r * 0.4, cy - r * 0.8, cx + r * 0.6, cy - r * 1.2], fill=cor, width=6)


def _draw_generic(draw, cx, cy, r):
    cor, escura = TYPE_COLORS["other"]
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=cor)
    draw.rectangle([cx - r * 0.3, cy - r * 0.6, cx + r * 0.3, cy + r * 0.2], fill=escura)


DRAWERS = {
    "cow": _draw_cow,
    "goat": _draw_goat,
    "sheep": _draw_sheep,
    "pig": _draw_pig,
    "horse": _draw_horse,
}


def generate_icon(animal_type: str, filename: str = None) -> str:
    """Gera um ícone PNG para o tipo de animal e retorna o caminho do arquivo."""
    _ensure_dir()
    drawer = DRAWERS.get(animal_type, _draw_generic)

    img = Image.new("RGBA", SIZE, (255, 255, 255, 0))
    draw = ImageDraw.Draw(img)

    cx, cy = SIZE[0] // 2, SIZE[1] // 2
    r = 70
    drawer(draw, cx, cy, r)

    # borda sutil
    draw.ellipse([10, 10, SIZE[0] - 10, SIZE[1] - 10], outline="#9CA3AF", width=3)

    if filename is None:
        filename = f"{animal_type}.png"
    path = os.path.join(ICON_DIR, filename)
    img.save(path, "PNG")
    return path


def get_icon_path(animal_type: str) -> str:
    """Retorna o caminho do ícone, gerando se não existir."""
    path = os.path.join(ICON_DIR, f"{animal_type}.png")
    if not os.path.exists(path):
        path = generate_icon(animal_type, f"{animal_type}.png")
    return path


def ensure_default_icons():
    """Gera todos os ícones padrão ao iniciar."""
    _ensure_dir()
    for animal_type in TYPE_COLORS:
        generate_icon(animal_type, f"{animal_type}.png")
