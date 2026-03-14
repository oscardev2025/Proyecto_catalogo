from sqlalchemy import Column, Integer, String, ForeignKey, JSON, Boolean
from sqlalchemy.orm import relationship
from database import Base
from .base import TimestampMixin

class Catalogo(Base, TimestampMixin):
    __tablename__ = "catalogos"

    id = Column(Integer, primary_key=True, index=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False)
    nombre = Column(String(200), nullable=False)
    slug = Column(String(100), unique=True, index=True, nullable=False)
    descripcion = Column(String(1000))
    tema = Column(JSON, default={
        "color_primario": "#3B82F6",
        "color_secundario": "#1E40AF",
        "color_fondo": "#FFFFFF",
        "color_texto": "#111827",
        "fuente": "Inter",
    })
    logo_url = Column(String)
    activo = Column(Boolean, default=True)

    usuario = relationship("Usuario", back_populates="catalogo")
    productos = relationship("Producto", back_populates="catalogo", cascade="all, delete-orphan")
