# Guía de Dependencias del Proyecto

Este proyecto está dividido en dos partes: Backend (FastAPI) y Frontend (React).

## 1. Backend (Python)
Las dependencias están en `backend/requirements.txt`. Para instalarlas:
```bash
cd backend
pip install -r requirements.txt
```

### Dependencias Principales:
- **FastAPI**: Servidor web.
- **SQLAlchemy/SQLModel**: Conexión a Base de Datos.
- **Psycopg2-binary**: Driver para PostgreSQL.
- **Alembic**: Migraciones de base de datos.
- **Python-jose & Passlib**: Seguridad y JWT.

## 2. Frontend (Node.js)
Las dependencias están en `frontend/package.json`. Para instalarlas:
```bash
cd frontend
npm install
```

### Dependencias Principales:
- **Vite**: Motor de desarrollo.
- **React & React Router**: Framework de UI.
- **Tailwind CSS**: Estilos.
- **Lucide React**: Iconos.
- **Framer Motion**: Animaciones premium.

## 3. Preparación para Migraciones
Para inicializar la base de datos por primera vez:
1. Asegúrate de que PostgreSQL esté corriendo y la base de datos `catalogo_db` creada.
2. Desde la carpeta `backend`, corre:
   ```bash
   alembic revision --autogenerate -m "Initial migration"
   alembic upgrade head
   ```
