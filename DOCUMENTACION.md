# Documentación del Proyecto: Catálogo Pro

Este proyecto es una plataforma para crear catálogos digitales personalizables con un panel de administración premium.

## Tecnologías Utilizadas

### Backend
- **FastAPI**: Framwork web de alto rendimiento.
- **SQLAlchemy**: ORM para gestión de base de datos.
- **PostgreSQL**: Base de datos relacional.
- **Alembic**: Gestión de migraciones.
- **JWT**: Autenticación segura.

### Frontend
- **React + TypeScript**: Framework de interfaz de usuario.
- **Vite**: Herramienta de construcción rápida.
- **Tailwind CSS**: Estilizado moderno y responsivo.
- **Lucide React**: Set de iconos premium.
- **Context API**: Gestión de estado para Autenticación y Temas.

---

## Configuración y Ejecución

### 1. Requisitos Previos
- Python 3.9+
- Node.js 18+
- Instancia de PostgreSQL disponible.

### 2. Backend Setup
1. Navega a `backend/`.
2. Crea un entorno virtual: `python -m venv venv`.
3. Activa el entorno: `.\venv\Scripts\activate`.
4. Instala dependencias: `pip install -r requirements.txt`.
5. Configura `.env` con tus credenciales de PostgreSQL:
   ```env
   DATABASE_URL=postgresql://user:pass@localhost:5432/dbname
   SECRET_KEY=tu_clave_secreta_aqui
   ```
6. **Ejecuta las migraciones**:
   ```bash
   alembic revision --autogenerate -m "Initial migration"
   alembic upgrade head
   ```
7. Inicia el servidor: `uvicorn main:app --reload`.

### 3. Frontend Setup
1. Navega a `frontend/`.
2. Instala dependencias: `npm install`.
3. Configura `.env` con la URL de la API:
   ```env
   VITE_API_URL=http://localhost:8000
   ```
4. Inicia el desarrollo: `npm run dev`.

---

## Funcionalidades Implementadas

### Para Clientes (Vistas Públicas)
- **Catálogo Dinámico**: `/catalogo/:slug` carga productos y temas en tiempo real.
- **Temas Personalizados**: Aplicación automática de colores, fuentes de Google y estilos de bordes.
- **Galería de Productos**: Visualización de imágenes subidas por el dueño.

### Para Dueños (Admin)
- **Dashboard Premium**: Vista general con acceso rápido.
- **Gestión de Productos**: CRUD completo con subida de imágenes.
- **Editor de Apariencia**: Panel visual con vista previa en tiempo real sobre un mockup móvil.
- **Seguridad**: Rutas protegidas y gestión de sesión persistente.

---

## Notas de Desarrollo
- Las imágenes se guardan en la carpeta `backend/uploads/`.
- El sistema de temas inyecta variables CSS al `:root` para máxima flexibilidad.
