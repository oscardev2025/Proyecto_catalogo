from sqlalchemy import Column, Integer, String, Float, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from database import Base
from .base import TimestampMixin

class Producto(Base, TimestampMixin):
    __tablename__ = "productos"

    id = Column(Integer, primary_key=True, index=True)
    catalogo_id = Column(Integer, ForeignKey("catalogos.id"), nullable=False)
    nombre = Column(String(200), nullable=False)
    descripcion = Column(String(1000))
    precio = Column(Float, nullable=False)
    stock = Column(Integer, default=0)
    activo = Column(Boolean, default=True)

    catalogo = relationship("Catalogo", back_populates="productos")
    fotos = relationship("FotoProducto", back_populates="producto", cascade="all, delete-orphan")

class FotoProducto(Base, TimestampMixin):
    __tablename__ = "fotos_producto"

    id = Column(Integer, primary_key=True, index=True)
    producto_id = Column(Integer, ForeignKey("productos.id"), nullable=False)
    url = Column(String, nullable=False)
    orden = Column(Integer, default=0)
    es_principal = Column(Boolean, default=False)

    producto = relationship("Producto", back_populates="fotos")
