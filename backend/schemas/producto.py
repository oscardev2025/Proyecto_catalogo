from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

class FotoProductoResponse(BaseModel):
    id: int
    url: str
    orden: int
    es_principal: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class ProductoBase(BaseModel):
    nombre: str = Field(..., min_length=1, max_length=200)
    descripcion: Optional[str] = Field(None, max_length=1000)
    precio: float = Field(..., gt=0)
    stock: int = Field(0, ge=0)
    activo: bool = True

class ProductoCreate(ProductoBase):
    catalogo_id: int

class ProductoUpdate(BaseModel):
    nombre: Optional[str] = Field(None, min_length=1, max_length=200)
    descripcion: Optional[str] = Field(None, max_length=1000)
    precio: Optional[float] = Field(None, gt=0)
    stock: Optional[int] = Field(None, ge=0)
    activo: Optional[bool] = None

class ProductoResponse(ProductoBase):
    id: int
    catalogo_id: int
    fotos: List[FotoProductoResponse] = []
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
