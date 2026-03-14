import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from config import settings
from routers import auth, catalogos, productos

app = FastAPI(
    title="Catálogo API",
    description="API para gestión de catálogos personalizados y productos",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure upload directory exists
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

# Mount static files to serve uploads
app.mount(f"/{settings.UPLOAD_DIR}", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# Include Routers
app.include_router(auth.router, prefix="/api/auth", tags=["Autenticación"])
app.include_router(catalogos.router, prefix="/api/catalogos", tags=["Catálogos"])
app.include_router(productos.router, prefix="/api/productos", tags=["Productos"])

@app.get("/")
def read_root():
    return {"message": "Bienvenido a la API del Catálogo Personalizable. Visita /docs para la documentación."}
