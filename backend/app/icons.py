"""Ícones dos tipos de animal (SVG vetorial desenhado à mão, estilo contorno)."""
import os

ICON_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static", "icons")


def get_icon_path(animal_type: str = "other") -> str:
    """Retorna o ícone genérico (other.svg) para todos os tipos de animal."""
    return os.path.join(ICON_DIR, "other.svg")


def ensure_default_icons():
    """Os ícones são arquivos SVG versionados em static/icons — nada a gerar."""
    pass
