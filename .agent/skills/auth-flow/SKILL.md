---
name: auth-flow
description: >
  Implementa el flujo completo de autenticación y autorización para la app.
  Úsala siempre que el usuario trabaje con login, logout, registro, tokens
  JWT, rutas protegidas, roles de usuario, sesiones, cookies, o permisos.
  Actívala ante palabras como "login", "autenticación", "auth", "token",
  "JWT", "sesión", "proteger ruta", "rol", "permisos", "dueño del catálogo",
  "usuario común", "PrivateRoute", "middleware", "guard", o cuando el usuario
  pregunte cómo diferenciar entre el dueño del catálogo y un visitante.
---

# Auth Flow — JWT con roles (dueño vs visitante)

Este proyecto tiene dos tipos de usuario:
- **Dueño del catálogo**: inicia sesión, puede crear/editar su catálogo y productos.
- **Visitante**: solo puede ver el catálogo, sin login.

---

## Flujo completo

```
Visitante                    Dueño del catálogo
    │                               │
    │  GET /catalogo/:slug          │  POST /api/auth/login
    │──────────────────►            │──────────────────────►
    │                               │   { access_token, refresh_token }
    │  Ve catálogo público          │◄──────────────────────
    │◄──────────────────            │
                                    │  Guarda token en localStorage
                                    │  Redirige a /admin/dashboard
```

---

## Backend — FastAPI

### Modelo de Usuario

```python
# models/usuario.py
from sqlalchemy import Column, Integer, String, Boolean, DateTime
from sqlalchemy.sql import func
from app.database import Base

class Usuario(Base):
    __tablename__ = "usuarios"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    nombre = Column(String, nullable=False)
    hashed_password = Column(String, nullable=False)
    es_propietario = Column(Boolean, default=True)
    activo = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
```

### Auth Service

```python
# services/auth_service.py
from datetime import datetime, timedelta
from jose import JWTError, jwt
from passlib.context import CryptContext
from app.config import settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)

def create_access_token(data: dict) -> str:
    expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    return jwt.encode({**data, "exp": expire}, settings.SECRET_KEY, settings.ALGORITHM)

def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
    except JWTError:
        return None
```

### Dependencia get_current_user

```python
# dependencies.py
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from app.services.auth_service import decode_token
from app.models.usuario import Usuario
from app.database import get_db

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")

def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
) -> Usuario:
    payload = decode_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Token inválido o expirado")

    user = db.query(Usuario).filter(Usuario.id == payload.get("sub")).first()
    if not user or not user.activo:
        raise HTTPException(status_code=401, detail="Usuario no encontrado")
    return user

def get_owner_user(current_user: Usuario = Depends(get_current_user)) -> Usuario:
    """Solo permite acceso a propietarios de catálogo."""
    if not current_user.es_propietario:
        raise HTTPException(status_code=403, detail="Acceso solo para propietarios")
    return current_user
```

### Router de Auth

```python
# routers/auth.py
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from app.dependencies import get_db
from app.services import auth_service
from app.models.usuario import Usuario
from app.schemas.auth import TokenResponse

router = APIRouter()

@router.post("/login", response_model=TokenResponse)
def login(form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(Usuario).filter(Usuario.email == form.username).first()
    if not user or not auth_service.verify_password(form.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Credenciales incorrectas")

    token = auth_service.create_access_token({"sub": str(user.id)})
    return {"access_token": token, "token_type": "bearer"}

@router.get("/me")
def me(current_user: Usuario = Depends(get_current_user)):
    return {"id": current_user.id, "email": current_user.email, "nombre": current_user.nombre}
```

---

## Frontend — React + TypeScript

### Hook useAuth

```typescript
// hooks/useAuth.ts
import { useState, useEffect, createContext, useContext } from 'react'

interface User {
  id: number
  email: string
  nombre: string
}

interface AuthContextType {
  user: User | null
  token: string | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | null>(null)

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(
    localStorage.getItem('access_token')
  )

  useEffect(() => {
    if (token) fetchMe()
  }, [token])

  const fetchMe = async () => {
    try {
      const res = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) { logout(); return }
      setUser(await res.json())
    } catch { logout() }
  }

  const login = async (email: string, password: string) => {
    const form = new FormData()
    form.append('username', email)
    form.append('password', password)

    const res = await fetch('/api/auth/login', { method: 'POST', body: form })
    if (!res.ok) throw new Error('Credenciales incorrectas')

    const { access_token } = await res.json()
    localStorage.setItem('access_token', access_token)
    setToken(access_token)
  }

  const logout = () => {
    localStorage.removeItem('access_token')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return ctx
}
```

### Componente PrivateRoute

```typescript
// components/PrivateRoute/PrivateRoute.tsx
import { Navigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

interface PrivateRouteProps {
  children: React.ReactNode
}

const PrivateRoute = ({ children }: PrivateRouteProps) => {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

export default PrivateRoute
```

### Configuración de rutas

```typescript
// App.tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from '@/hooks/useAuth'
import PrivateRoute from '@/components/PrivateRoute'
import CatalogoPublico from '@/pages/CatalogoPublico'
import Login from '@/pages/Login'
import Dashboard from '@/pages/admin/Dashboard'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Rutas públicas */}
          <Route path="/catalogo/:slug" element={<CatalogoPublico />} />
          <Route path="/login" element={<Login />} />

          {/* Rutas protegidas — solo dueño del catálogo */}
          <Route path="/admin" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/admin/productos" element={<PrivateRoute><Productos /></PrivateRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
```

---

## Checklist de autenticación

- [ ] ¿Los passwords se guardan hasheados con bcrypt? (nunca en texto plano)
- [ ] ¿El token tiene tiempo de expiración configurado?
- [ ] ¿Las rutas de admin usan `Depends(get_owner_user)` en el backend?
- [ ] ¿Las rutas de admin usan `<PrivateRoute>` en el frontend?
- [ ] ¿El catálogo público NO requiere token?
- [ ] ¿El logout limpia el token del localStorage?
- [ ] ¿El SECRET_KEY está en `.env` y nunca en el código?
