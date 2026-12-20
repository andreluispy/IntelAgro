"""Gera ícones profissionais e bonitos para cada tipo de animal quando não há foto."""
import os
from PIL import Image, ImageDraw, ImageFont

ICON_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static", "icons")
SIZE = (300, 300)

# Paleta de cores do agro - tons terrosos, verdes e amarelos
PALETTE = {
    "cow": {"main": "#F8FAFC", "dark": "#0F172A", "accent": "#10B981", "snout": "#6B7280", "horn": "#94A3B8"},
    "goat": {"main": "#D97706", "dark": "#78350F", "accent": "#B45309", "snout": "#FCD34D", "horn": "#451A03"},
    "sheep": {"main": "#F1F5F9", "dark": "#64748B", "accent": "#0EA5E9", "snout": "#CBD5E1", "horn": "#374151"},
    "pig": {"main": "#FCD34D", "dark": "#B45309", "accent": "#FB923C", "snout": "#FDE68A", "horn": "#78350F"},
    "horse": {"main": "#78350F", "dark": "#451A03", "accent": "#D97706", "snout": "#FBBF24", "horn": "#1E1B1B"},
    "other": {"main": "#6B7280", "dark": "#374151", "accent": "#10B981", "snout": "#9CA3AF", "horn": "#1F2937"},
}


def _ensure_dir():
    os.makedirs(ICON_DIR, exist_ok=True)


def _draw_background(draw, color_dict):
    """Desenha um fundo em forma de escudo/medalha com gradiente simulado."""
    main = color_dict["main"]
    dark = color_dict["dark"]
    accent = color_dict["accent"]

    # Círculo externo (fundo do ícone)
    draw.ellipse([20, 20, SIZE[0] - 20, SIZE[1] - 20], fill=main)

    # Anel interno decorativo
    draw.ellipse([40, 40, SIZE[0] - 40, SIZE[1] - 40], outline=accent, width=6)

    # Círculo central onde fica o animal
    draw.ellipse([65, 65, SIZE[0] - 65, SIZE[1] - 65], fill=dark)


def _draw_eye(draw, x, y, color_dict, size=10):
    """Desenha um olho brilhante."""
    draw.ellipse([x - size, y - size, x + size, y + size], fill="#FFFFFF")
    draw.ellipse([x - size * 0.5, y - size * 0.5, x + size * 0.5, y + size * 0.5], fill=color_dict["dark"])


def _draw_cow(draw, cx, cy, r, color_dict):
    """Vaca - desenho estilizado com manchas."""
    dark = color_dict["dark"]
    snout = color_dict["snout"]
    horn = color_dict["horn"]

    # Corpo/base da cabeça (ovo branco)
    draw.ellipse([cx - r * 0.85, cy - r * 0.4, cx + r * 0.85, cy + r * 0.8], fill=color_dict["main"])

    # Manchas pretas características
    draw.ellipse([cx - r * 0.55, cy - r * 0.2, cx - r * 0.1, cy + r * 0.3], fill=dark)
    draw.ellipse([cx + r * 0.1, cy - r * 0.4, cx + r * 0.55, cy + r * 0.2], fill=dark)
    draw.ellipse([cx - r * 0.3, cy + r * 0.55, cx + r * 0.3, cy + r * 0.75], fill=dark)

    # Orelhas
    draw.ellipse([cx - r * 1.0, cy - r * 0.1, cx - r * 0.2, cy + r * 0.5], fill=color_dict["main"])
    draw.ellipse([cx + r * 0.2, cy - r * 0.1, cx + r * 1.0, cy + r * 0.5], fill=color_dict["main"])

    # Chifres
    draw.pieslice([cx - r * 0.9, cy - r * 0.9, cx - r * 0.2, cy], start=180, end=270, fill=horn)
    draw.pieslice([cx + r * 0.2, cy - r * 0.9, cx + r * 0.9, cy], start=270, end=360, fill=horn)

    # Focinho grande rosa/cinza
    draw.ellipse([cx - r * 0.45, cy + r * 0.35, cx + r * 0.45, cy + r * 0.85], fill=snout)
    # Narinas
    draw.ellipse([cx - r * 0.2, cy + r * 0.55, cx - r * 0.05, cy + r * 0.7], fill=dark)
    draw.ellipse([cx + r * 0.05, cy + r * 0.55, cx + r * 0.2, cy + r * 0.7], fill=dark)

    # Olhos
    _draw_eye(draw, cx - r * 0.35, cy - r * 0.1, color_dict)
    _draw_eye(draw, cx + r * 0.35, cy - r * 0.1, color_dict)


def _draw_goat(draw, cx, cy, r, color_dict):
    """Cabra - chifres curvos e barba."""
    main = color_dict["main"]
    dark = color_dict["dark"]
    snout = color_dict["snout"]
    horn = color_dict["horn"]

    # Cabeça
    draw.ellipse([cx - r * 0.75, cy - r * 0.75, cx + r * 0.75, cy + r * 0.6], fill=main)

    # Chifres longos e curvos
    draw.arc([cx - r * 0.95, cy - r * 1.1, cx - r * 0.05, cy - r * 0.1], start=190, end=310, fill=horn, width=8)
    draw.arc([cx + r * 0.05, cy - r * 1.1, cx + r * 0.95, cy - r * 0.1], start=50, end=170, fill=horn, width=8)

    # Orelhas pontudas
    draw.polygon([(cx - r * 0.9, cy - r * 0.2), (cx - r * 0.3, cy - r * 0.9), (cx - r * 0.1, cy + r * 0.1)], fill=main)
    draw.polygon([(cx + r * 0.9, cy - r * 0.2), (cx + r * 0.3, cy - r * 0.9), (cx + r * 0.1, cy + r * 0.1)], fill=main)

    # Barba
    draw.ellipse([cx - r * 0.25, cy + r * 0.55, cx + r * 0.25, cy + r * 0.9], fill=dark)

    # Focinho
    draw.ellipse([cx - r * 0.35, cy + r * 0.25, cx + r * 0.35, cy + r * 0.65], fill=snout)
    draw.ellipse([cx - r * 0.15, cy + r * 0.45, cx - r * 0.02, cy + r * 0.55], fill=dark)
    draw.ellipse([cx + r * 0.02, cy + r * 0.45, cx + r * 0.15, cy + r * 0.55], fill=dark)

    # Olhos
    _draw_eye(draw, cx - r * 0.3, cy - r * 0.15, color_dict, size=8)
    _draw_eye(draw, cx + r * 0.3, cy - r * 0.15, color_dict, size=8)


def _draw_sheep(draw, cx, cy, r, color_dict):
    """Ovelha - corpo fofo com lã."""
    main = color_dict["main"]
    dark = color_dict["dark"]
    snout = color_dict["snout"]

    # Corpo de lã (vários círculos sobrepostos)
    draw.ellipse([cx - r * 0.9, cy - r * 0.3, cx + r * 0.9, cy + r * 0.8], fill="#FFFFFF")
    draw.ellipse([cx - r * 0.6, cy + r * 0.2, cx + r * 0.6, cy + r * 1.1], fill="#FFFFFF")
    draw.ellipse([cx - r * 0.5, cy - r * 0.6, cx + r * 0.5, cy + r * 0.4], fill="#FFFFFF")

    # Rosto
    draw.ellipse([cx - r * 0.4, cy + r * 0.15, cx + r * 0.4, cy + r * 0.75], fill=snout)

    # Orelhas de lã
    draw.ellipse([cx - r * 0.85, cy - r * 0.1, cx - r * 0.3, cy + r * 0.4], fill="#FFFFFF")
    draw.ellipse([cx + r * 0.3, cy - r * 0.1, cx + r * 0.85, cy + r * 0.4], fill="#FFFFFF")

    # Pernas curtas
    draw.rectangle([cx - r * 0.35, cy + r * 0.85, cx - r * 0.2, cy + r * 1.0], fill=dark)
    draw.rectangle([cx + r * 0.2, cy + r * 0.85, cx + r * 0.35, cy + r * 1.0], fill=dark)

    # Olhos
    _draw_eye(draw, cx - r * 0.15, cy + r * 0.35, color_dict, size=6)
    _draw_eye(draw, cx + r * 0.15, cy + r * 0.35, color_dict, size=6)


def _draw_pig(draw, cx, cy, r, color_dict):
    """Porco - focinho grande e orelhas caídas."""
    main = color_dict["main"]
    dark = color_dict["dark"]
    snout = color_dict["snout"]

    # Cabeça
    draw.ellipse([cx - r * 0.8, cy - r * 0.6, cx + r * 0.8, cy + r * 0.7], fill=main)

    # Orelhas grandes e caídas
    draw.ellipse([cx - r * 1.1, cy - r * 0.4, cx - r * 0.2, cy + r * 0.3], fill=main)
    draw.ellipse([cx + r * 0.2, cy - r * 0.4, cx + r * 1.1, cy + r * 0.3], fill=main)

    # Focinho grande e rosado
    draw.ellipse([cx - r * 0.5, cy + r * 0.2, cx + r * 0.5, cy + r * 0.8], fill=snout)
    # Narinas
    draw.ellipse([cx - r * 0.22, cy + r * 0.4, cx - r * 0.05, cy + r * 0.55], fill=dark)
    draw.ellipse([cx + r * 0.05, cy + r * 0.4, cx + r * 0.22, cy + r * 0.55], fill=dark)

    # Olhos
    _draw_eye(draw, cx - r * 0.3, cy - r * 0.05, color_dict, size=8)
    _draw_eye(draw, cx + r * 0.3, cy - r * 0.05, color_dict, size=8)

    # Boca sorridente sutil
    draw.arc([cx - r * 0.15, cy + r * 0.5, cx + r * 0.15, cy + r * 0.75], start=20, end=160, fill=dark, width=4)


def _draw_horse(draw, cx, cy, r, color_dict):
    """Cavalo - crina e focinho alongado."""
    main = color_dict["main"]
    dark = color_dict["dark"]
    snout = color_dict["snout"]
    horn = color_dict["horn"]

    # Cabeça alongada
    draw.ellipse([cx - r * 0.9, cy - r * 0.5, cx + r * 0.6, cy + r * 0.7], fill=main)

    # Crina
    draw.ellipse([cx - r * 1.0, cy - r * 0.8, cx - r * 0.1, cy + r * 0.2], fill=dark)

    # Focinho alongado
    draw.ellipse([cx - r * 0.4, cy + r * 0.25, cx + r * 0.5, cy + r * 0.85], fill=snout)
    draw.ellipse([cx - r * 0.15, cy + r * 0.55, cx - r * 0.02, cy + r * 0.7], fill=dark)
    draw.ellipse([cx + r * 0.02, cy + r * 0.55, cx + r * 0.15, cy + r * 0.7], fill=dark)

    # Orelhas pontudas
    draw.polygon([(cx - r * 0.45, cy - r * 0.6), (cx - r * 0.65, cy - r * 1.2), (cx - r * 0.25, cy - r * 0.3)], fill=main)
    draw.polygon([(cx + r * 0.45, cy - r * 0.6), (cx + r * 0.65, cy - r * 1.2), (cx + r * 0.25, cy - r * 0.3)], fill=main)

    # Olhos
    _draw_eye(draw, cx - r * 0.25, cy - r * 0.1, color_dict, size=8)
    _draw_eye(draw, cx + r * 0.05, cy - r * 0.1, color_dict, size=8)


def _draw_generic(draw, cx, cy, r, color_dict):
    """Ícone genérico para 'outro' tipo."""
    main = color_dict["main"]
    dark = color_dict["dark"]
    accent = color_dict["accent"]

    draw.ellipse([cx - r * 0.8, cy - r * 0.8, cx + r * 0.8, cy + r * 0.8], fill=main)
    draw.ellipse([cx - r * 0.3, cy - r * 0.5, cx + r * 0.3, cy + r * 0.2], fill=dark)
    draw.ellipse([cx - r * 0.15, cy - r * 0.25, cx + r * 0.15, cy + r * 0.1], fill=accent)


DRAWERS = {
    "cow": _draw_cow,
    "goat": _draw_goat,
    "sheep": _draw_sheep,
    "pig": _draw_pig,
    "horse": _draw_horse,
}


def generate_icon(animal_type: str, filename: str = None) -> str:
    """Gera um ícone PNG profissional para o tipo de animal."""
    _ensure_dir()
    drawer = DRAWERS.get(animal_type, _draw_generic)
    color_dict = PALETTE.get(animal_type, PALETTE["other"])

    img = Image.new("RGBA", SIZE, (255, 255, 255, 0))
    draw = ImageDraw.Draw(img)

    cx, cy = SIZE[0] // 2, SIZE[1] // 2
    r = 110

    # Fundo decorativo
    _draw_background(draw, color_dict)

    # Desenho do animal
    drawer(draw, cx, cy, r, color_dict)

    # Sombra suave ao redor (borda externa)
    draw.ellipse([15, 15, SIZE[0] - 15, SIZE[1] - 15], outline=color_dict["dark"], width=4)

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
    for animal_type in PALETTE:
        generate_icon(animal_type, f"{animal_type}.png")
