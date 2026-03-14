from sqlalchemy import Column, Integer, String, Boolean
from sqlalchemy.orm import relationship
from database import Base
from .base import TimestampMixin

class Usuario(Base, TimestampMixin):
    __tablename__ = "usuarios"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    nombre = Column(String(200), nullable=False)
    hashed_password = Column(String, nullable=False)
    es_propietario = Column(Boolean, default=True)
    activo = Column(Boolean, default=True, nullable=False)

    catalogo = relationship("Catalogo", back_populates="usuario", uselist=False)
