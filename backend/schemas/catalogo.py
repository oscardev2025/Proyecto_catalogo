from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
from datetime import datetime

class TemaConfig(BaseModel):
    color_primario: str = Field("#3B82F6", pattern="^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$")
    color_secundario: str = Field("#1E40AF", pattern="^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$")
    color_fondo: str = Field("#FFFFFF", pattern="^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$")
    color_texto: str = Field("#111827", pattern="^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$")
    fuente: str = "Inter"

class CatalogoBase(BaseModel):
    nombre: str = Field(..., min_length=1, max_length=200)
    slug: str = Field(..., min_length=1, max_length=100)
    descripcion: Optional[str] = Field(None, max_length=1000)
    tema: Optional[Dict[str, Any]] = None
    logo_url: Optional[str] = None
    activo: bool = True

class CatalogoUpdate(BaseModel):
    nombre: Optional[str] = Field(None, min_length=1, max_length=200)
    slug: Optional[str] = Field(None, min_length=1, max_length=100)
    descripcion: Optional[str] = Field(None, max_length=1000)
    tema: Optional[Dict[str, Any]] = None
    logo_url: Optional[str] = None
    activo: Optional[bool] = None

class CatalogoResponse(CatalogoBase):
    id: int
    usuario_id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
