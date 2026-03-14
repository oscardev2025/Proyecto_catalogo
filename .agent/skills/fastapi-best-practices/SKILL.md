---
name: fastapi-best-practices
description: >
  Aplica buenas prácticas para desarrollar APIs con FastAPI y Python.
  Úsala siempre que el usuario cree o modifique endpoints, modelos Pydantic,
  routers, middlewares, schemas, dependencias o cualquier archivo .py del
  backend. Actívala ante palabras como "endpoint", "ruta", "router", "API",
  "FastAPI", "Pydantic", "schema", "modelo", "respuesta", "request",
  "backend", "servidor", o cuando el usuario pida crear servicios, controladores
  o lógica de negocio en Python. También actívala si el usuario comparte
  código Python para revisión o refactorización.
---

# FastAPI Best Practices

Guía para escribir APIs con FastAPI limpias, seguras y mantenibles.

---

## 1. Estructura de carpetas del backend

```
backend/
├── app/
│   ├── main.py              # Entry point, registro de routers
│   ├── config.py            # Variables de entorno y settings
│   ├── database.py          # Conexión a PostgreSQL
│   ├── dependencies.py      # Dependencias reutilizables (auth, db)
│   ├── routers/             # Un archivo por dominio
│   │   ├── auth.py
│   │   ├── catalogos.py
│   │   ├── productos.py
│   │   └── usuarios.py
│   ├── models/              # Modelos SQLAlchemy (tablas)
│   │   ├── usuario.py
│   │   ├── catalogo.py
│   │   └── producto.py
│   ├── schemas/             # Pydantic schemas (request/response)
│   │   ├── usuario.py
│   │   ├── catalogo.py
│   │   └── producto.py
│   └── services/            # Lógica de negocio
│       ├── auth_service.py
│       └── catalogo_service.py
├── alembic/                 # Migraciones de base de datos
├── tests/
├── .env
└── requirements.txt
```

---

## 2. main.py — Entry point limpio

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth, catalogos, productos, usuarios
from app.config import settings

app = FastAPI(
    title="Catálogo API",
    version="1.0.0",
    docs_url="/docs" if settings.DEBUG else None,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(catalogos.router, prefix="/api/catalogos", tags=["catalogos"])
app.include_router(productos.router, prefix="/api/productos", tags=["productos"])
app.include_router(usuarios.router, prefix="/api/usuarios", tags=["usuarios"])
```

---

## 3. Schemas Pydantic — Separar request y response

```python
# schemas/producto.py
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class ProductoBase(BaseModel):
    nombre: str = Field(..., min_length=1, max_length=200)
    descripcion: Optional[str] = Field(None, max_length=1000)
    precio: float = Field(..., gt=0)
    stock: int = Field(0, ge=0)

class ProductoCreate(ProductoBase):
    catalogo_id: int

class ProductoUpdate(BaseModel):
    nombre: Optional[str] = Field(None, min_length=1, max_length=200)
    descripcion: Optional[str] = None
    precio: Optional[float] = Field(None, gt=0)
    stock: Optional[int] = Field(None, ge=0)

class ProductoResponse(ProductoBase):
    id: int
    catalogo_id: int
    foto_url: Optional[str]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True  # ORM mode
```

**Reglas:**
- `Base` → campos comunes
- `Create` → lo que recibe al crear
- `Update` → todo opcional (PATCH)
- `Response` → lo que devuelve al cliente (nunca exponer passwords)

---

## 4. Routers — Un dominio por archivo

```python
# routers/productos.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.dependencies import get_db, get_current_user
from app.schemas.producto import ProductoCreate, ProductoUpdate, ProductoResponse
from app.services import producto_service
from app.models.usuario import Usuario

router = APIRouter()

@router.get("/", response_model=list[ProductoResponse])
def listar_productos(catalogo_id: int, db: Session = Depends(get_db)):
    return producto_service.get_by_catalogo(db, catalogo_id)

@router.get("/{producto_id}", response_model=ProductoResponse)
def obtener_producto(producto_id: int, db: Session = Depends(get_db)):
    producto = producto_service.get_by_id(db, producto_id)
    if not producto:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    return producto

@router.post("/", response_model=ProductoResponse, status_code=status.HTTP_201_CREATED)
def crear_producto(
    data: ProductoCreate,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_user),
):
    return producto_service.create(db, data, current_user)

@router.patch("/{producto_id}", response_model=ProductoResponse)
def actualizar_producto(
    producto_id: int,
    data: ProductoUpdate,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_user),
):
    return producto_service.update(db, producto_id, data, current_user)

@router.delete("/{producto_id}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_producto(
    producto_id: int,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_user),
):
    producto_service.delete(db, producto_id, current_user)
```

---

## 5. Manejo de errores consistente

```python
# Siempre usar HTTPException con códigos correctos
raise HTTPException(status_code=400, detail="Dato inválido")
raise HTTPException(status_code=401, detail="No autenticado")
raise HTTPException(status_code=403, detail="Sin permisos")
raise HTTPException(status_code=404, detail="No encontrado")
raise HTTPException(status_code=409, detail="Ya existe")

# Handler global para errores no controlados en main.py
from fastapi import Request
from fastapi.responses import JSONResponse

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(status_code=500, content={"detail": "Error interno del servidor"})
```

---

## 6. config.py — Settings con Pydantic

```python
from pydantic_settings import BaseSettings
from typing import list

class Settings(BaseSettings):
    DATABASE_URL: str
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    ALLOWED_ORIGINS: list[str] = ["http://localhost:5173"]
    DEBUG: bool = False

    class Config:
        env_file = ".env"

settings = Settings()
```

---

## 7. Checklist al crear o revisar un endpoint

- [ ] ¿Tiene schema de request y response tipados?
- [ ] ¿El método HTTP es correcto? (GET=leer, POST=crear, PATCH=editar parcial, DELETE=eliminar)
- [ ] ¿Los errores usan HTTPException con código correcto?
- [ ] ¿Las rutas protegidas usan `Depends(get_current_user)`?
- [ ] ¿La lógica de negocio está en el service, no en el router?
- [ ] ¿El response_model excluye campos sensibles (passwords)?
- [ ] ¿Hay validación con Field() en los schemas (min_length, gt, ge)?
