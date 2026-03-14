---
name: postgresql-sqlalchemy
description: >
  Modela tablas, escribe queries y gestiona migraciones para PostgreSQL
  usando SQLAlchemy y Alembic. Úsala siempre que el usuario trabaje con
  la base de datos, cree o modifique modelos, escriba queries, relaciones
  entre tablas, migraciones, o cualquier lógica de acceso a datos.
  Actívala ante palabras como "tabla", "modelo", "base de datos", "query",
  "relación", "foreign key", "migración", "Alembic", "SQLAlchemy",
  "PostgreSQL", "columna", "índice", "join", "sesión de base de datos",
  o cuando el usuario pida crear entidades como usuario, catálogo, producto,
  inventario o cualquier otra entidad del sistema.
---

# PostgreSQL + SQLAlchemy Best Practices

Guía para modelar la base de datos, escribir queries y gestionar migraciones
del proyecto de catálogos.

---

## 1. Modelos del proyecto

### Esquema de la base de datos

```
usuarios
  │
  └──< catalogos (un usuario tiene un catálogo)
         │
         └──< productos (un catálogo tiene muchos productos)
                │
                └──< fotos_producto (un producto tiene muchas fotos)
```

### database.py — Conexión

```python
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from app.config import settings

engine = create_engine(settings.DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
```

### Modelo base con timestamps

```python
# models/base.py
from sqlalchemy import Column, Integer, DateTime
from sqlalchemy.sql import func
from app.database import Base

class TimestampMixin:
    """Agrega created_at y updated_at a cualquier modelo."""
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(),
                        onupdate=func.now(), nullable=False)
```

### Modelo Usuario

```python
# models/usuario.py
from sqlalchemy import Column, Integer, String, Boolean
from sqlalchemy.orm import relationship
from app.database import Base
from app.models.base import TimestampMixin

class Usuario(Base, TimestampMixin):
    __tablename__ = "usuarios"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    nombre = Column(String(200), nullable=False)
    hashed_password = Column(String, nullable=False)
    activo = Column(Boolean, default=True, nullable=False)

    catalogo = relationship("Catalogo", back_populates="usuario", uselist=False)
```

### Modelo Catálogo

```python
# models/catalogo.py
from sqlalchemy import Column, Integer, String, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.database import Base
from app.models.base import TimestampMixin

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
    productos = relationship("Producto", back_populates="catalogo",
                             cascade="all, delete-orphan")
```

### Modelo Producto

```python
# models/producto.py
from sqlalchemy import Column, Integer, String, Float, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from app.database import Base
from app.models.base import TimestampMixin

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
    fotos = relationship("FotoProducto", back_populates="producto",
                         cascade="all, delete-orphan")

class FotoProducto(Base, TimestampMixin):
    __tablename__ = "fotos_producto"

    id = Column(Integer, primary_key=True, index=True)
    producto_id = Column(Integer, ForeignKey("productos.id"), nullable=False)
    url = Column(String, nullable=False)
    orden = Column(Integer, default=0)
    es_principal = Column(Boolean, default=False)

    producto = relationship("Producto", back_populates="fotos")
```

---

## 2. Services — Queries limpias

```python
# services/producto_service.py
from sqlalchemy.orm import Session
from app.models.producto import Producto
from app.schemas.producto import ProductoCreate, ProductoUpdate

def get_by_catalogo(db: Session, catalogo_id: int) -> list[Producto]:
    return (
        db.query(Producto)
        .filter(Producto.catalogo_id == catalogo_id, Producto.activo == True)
        .order_by(Producto.nombre)
        .all()
    )

def get_by_id(db: Session, producto_id: int) -> Producto | None:
    return db.query(Producto).filter(Producto.id == producto_id).first()

def create(db: Session, data: ProductoCreate) -> Producto:
    producto = Producto(**data.model_dump())
    db.add(producto)
    db.commit()
    db.refresh(producto)
    return producto

def update(db: Session, producto_id: int, data: ProductoUpdate) -> Producto:
    producto = get_by_id(db, producto_id)
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(producto, field, value)
    db.commit()
    db.refresh(producto)
    return producto

def delete(db: Session, producto_id: int) -> None:
    producto = get_by_id(db, producto_id)
    producto.activo = False  # Soft delete
    db.commit()
```

---

## 3. Migraciones con Alembic

```bash
# Inicializar Alembic (solo una vez)
alembic init alembic

# Crear migración automática desde los modelos
alembic revision --autogenerate -m "crear tablas iniciales"

# Aplicar migración
alembic upgrade head

# Ver historial
alembic history

# Revertir última migración
alembic downgrade -1
```

**alembic/env.py** — configurar target_metadata:
```python
from app.database import Base
from app.models import usuario, catalogo, producto  # importar todos los modelos

target_metadata = Base.metadata
```

---

## 4. Checklist de modelos y queries

- [ ] ¿Todos los modelos tienen `id`, `created_at`, `updated_at`?
- [ ] ¿Las foreign keys tienen `index=True`?
- [ ] ¿Las relaciones usan `back_populates` (no `backref`)?
- [ ] ¿El delete en cascada está configurado en el padre?
- [ ] ¿Se usa soft delete (`activo=False`) en lugar de borrado real?
- [ ] ¿Las queries filtran por `activo=True`?
- [ ] ¿La sesión `db` se cierra en el `finally` del `get_db()`?
- [ ] ¿Cada migración nueva fue generada con `--autogenerate`?
