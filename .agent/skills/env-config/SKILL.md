---
name: env-config
description: >
  Gestiona las variables de entorno para el frontend React y el backend
  FastAPI de forma segura. Úsala cuando el usuario configure variables de
  entorno, secrets, conexiones a base de datos, URLs de API, claves JWT,
  o pregunte sobre configuración para desarrollo vs producción. Actívala
  ante palabras como ".env", "variable de entorno", "secret", "DATABASE_URL",
  "SECRET_KEY", "configuración", "producción", "desarrollo", "VITE_", o
  cuando el usuario pregunte dónde poner credenciales o cómo separar config
  entre entornos.
---

# Variables de Entorno — Frontend y Backend

Guía para manejar configuración sensible de forma segura en el proyecto.

---

## Regla principal

> **Nunca hardcodear credenciales, URLs o secrets en el código.**
> Todo lo que cambia entre entornos va en `.env`.

---

## Backend — FastAPI (.env)

```bash
# backend/.env

# Base de datos
DATABASE_URL=postgresql://usuario:password@localhost:5432/catalogo_db

# Seguridad JWT
SECRET_KEY=cambia-esto-por-una-clave-segura-de-32-chars-minimo
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60

# App
DEBUG=true
ALLOWED_ORIGINS=["http://localhost:5173"]

# Archivos
UPLOAD_DIR=uploads
MAX_FILE_SIZE_MB=5
```

### Leer con Pydantic Settings

```python
# app/config.py
from pydantic_settings import BaseSettings
from typing import List
import json

class Settings(BaseSettings):
    DATABASE_URL: str
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    DEBUG: bool = False
    ALLOWED_ORIGINS: List[str] = ["http://localhost:5173"]
    UPLOAD_DIR: str = "uploads"
    MAX_FILE_SIZE_MB: int = 5

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"

settings = Settings()
```

### Generar SECRET_KEY segura

```bash
# Ejecutar en terminal para generar una clave segura
python -c "import secrets; print(secrets.token_hex(32))"
```

---

## Frontend — React + Vite (.env)

```bash
# frontend/.env.development  (desarrollo local)
VITE_API_URL=http://localhost:8000

# frontend/.env.production   (producción)
VITE_API_URL=https://api.tu-dominio.com
```

**Regla de Vite:** todas las variables del frontend deben empezar con `VITE_`
para que estén disponibles en el código.

```typescript
// Acceder en el código
const API_URL = import.meta.env.VITE_API_URL
```

---

## Archivos a incluir en .gitignore

```gitignore
# NUNCA subir al repositorio
.env
.env.local
.env.production
.env.development.local
```

## Archivo .env.example — Sí subir al repo

```bash
# backend/.env.example  (sin valores reales, solo como referencia)
DATABASE_URL=postgresql://usuario:password@localhost:5432/nombre_db
SECRET_KEY=genera-una-clave-segura-con-python
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
DEBUG=false
ALLOWED_ORIGINS=["http://localhost:5173"]
UPLOAD_DIR=uploads
MAX_FILE_SIZE_MB=5
```

```bash
# frontend/.env.example
VITE_API_URL=http://localhost:8000
```

---

## Setup inicial del proyecto

```bash
# 1. Clonar el repo
git clone ...

# 2. Copiar los ejemplos y completar con valores reales
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.development

# 3. Editar con credenciales reales
nano backend/.env
```

---

## Checklist de variables de entorno

- [ ] ¿El `.env` está en `.gitignore`?
- [ ] ¿Existe un `.env.example` con todas las variables pero sin valores reales?
- [ ] ¿El `SECRET_KEY` tiene al menos 32 caracteres generados aleatoriamente?
- [ ] ¿El `DATABASE_URL` apunta a la base de datos correcta según el entorno?
- [ ] ¿Las variables de frontend empiezan con `VITE_`?
- [ ] ¿`DEBUG=false` en producción?
- [ ] ¿`ALLOWED_ORIGINS` incluye solo los dominios correctos en producción?
