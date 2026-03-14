---
name: api-integration-react
description: >
  Implementa la integración entre el frontend React y la API de FastAPI.
  Úsala siempre que el usuario consuma endpoints desde React, configure
  Axios o Fetch, maneje tokens en headers, interceptores, estados de carga,
  errores de red, o cualquier llamada HTTP desde el frontend. Actívala ante
  palabras como "fetch", "axios", "llamada a la API", "consumir endpoint",
  "petición HTTP", "interceptor", "token en header", "CORS", "base URL",
  "servicio de API", o cuando el usuario pida conectar el frontend con el
  backend.
---

# API Integration — React con FastAPI

Guía para consumir la API de FastAPI desde React de forma limpia,
con manejo de tokens, errores y estados de carga.

---

## 1. Cliente HTTP centralizado

```typescript
// services/api.ts
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const getToken = () => localStorage.getItem('access_token')

interface RequestOptions extends RequestInit {
  auth?: boolean  // si requiere token (default: true)
}

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { auth = true, ...fetchOptions } = options

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(fetchOptions.headers as Record<string, string>),
  }

  if (auth) {
    const token = getToken()
    if (token) headers['Authorization'] = `Bearer ${token}`
  }

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...fetchOptions,
    headers,
  })

  if (!res.ok) {
    if (res.status === 401) {
      localStorage.removeItem('access_token')
      window.location.href = '/login'
    }
    const error = await res.json().catch(() => ({ detail: 'Error desconocido' }))
    throw new Error(error.detail || `Error ${res.status}`)
  }

  if (res.status === 204) return null as T
  return res.json()
}

export const api = {
  get: <T>(endpoint: string, auth = true) =>
    request<T>(endpoint, { method: 'GET', auth }),

  post: <T>(endpoint: string, body: unknown, auth = true) =>
    request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(body),
      auth,
    }),

  patch: <T>(endpoint: string, body: unknown) =>
    request<T>(endpoint, { method: 'PATCH', body: JSON.stringify(body) }),

  delete: <T>(endpoint: string) =>
    request<T>(endpoint, { method: 'DELETE' }),

  postForm: <T>(endpoint: string, formData: FormData) =>
    request<T>(endpoint, {
      method: 'POST',
      body: formData,
      headers: {},  // No Content-Type para que el browser lo ponga con boundary
    }),
}
```

---

## 2. Servicios por dominio

```typescript
// services/catalogo.service.ts
import { api } from './api'

export interface Catalogo {
  id: number
  nombre: string
  slug: string
  descripcion: string
  tema: TemaConfig
  logo_url: string | null
}

export interface TemaConfig {
  color_primario: string
  color_secundario: string
  color_fondo: string
  color_texto: string
  fuente: string
}

export const catalogoService = {
  getMio: () => api.get<Catalogo>('/api/catalogos/mio'),

  getPublico: (slug: string) =>
    api.get<Catalogo>(`/api/catalogos/${slug}`, false),  // sin auth

  update: (id: number, data: Partial<Catalogo>) =>
    api.patch<Catalogo>(`/api/catalogos/${id}`, data),

  updateTema: (id: number, tema: Partial<TemaConfig>) =>
    api.patch<Catalogo>(`/api/catalogos/${id}/tema`, tema),
}
```

```typescript
// services/producto.service.ts
import { api } from './api'

export interface Producto {
  id: number
  nombre: string
  descripcion: string | null
  precio: number
  stock: number
  fotos: FotoProducto[]
}

export interface FotoProducto {
  id: number
  url: string
  es_principal: boolean
  orden: number
}

export const productoService = {
  getAll: (catalogoId: number) =>
    api.get<Producto[]>(`/api/productos?catalogo_id=${catalogoId}`),

  create: (data: Omit<Producto, 'id' | 'fotos'> & { catalogo_id: number }) =>
    api.post<Producto>('/api/productos', data),

  update: (id: number, data: Partial<Producto>) =>
    api.patch<Producto>(`/api/productos/${id}`, data),

  delete: (id: number) =>
    api.delete(`/api/productos/${id}`),
}
```

---

## 3. Hook genérico useFetch

```typescript
// hooks/useFetch.ts
import { useState, useEffect, useCallback } from 'react'

type Status = 'idle' | 'loading' | 'success' | 'error'

interface UseFetchReturn<T> {
  data: T | null
  status: Status
  error: string | null
  refetch: () => void
}

function useFetch<T>(fetcher: () => Promise<T>, deps: unknown[] = []): UseFetchReturn<T> {
  const [data, setData] = useState<T | null>(null)
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState<string | null>(null)

  const fetch = useCallback(async () => {
    setStatus('loading')
    setError(null)
    try {
      const result = await fetcher()
      setData(result)
      setStatus('success')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido')
      setStatus('error')
    }
  }, deps)

  useEffect(() => { fetch() }, [fetch])

  return { data, status, error, refetch: fetch }
}

export default useFetch
```

**Uso:**
```typescript
const { data: productos, status, error, refetch } = useFetch(
  () => productoService.getAll(catalogoId),
  [catalogoId]
)

if (status === 'loading') return <Spinner />
if (status === 'error') return <p>Error: {error}</p>
```

---

## 4. Variables de entorno del frontend

```bash
# .env.development
VITE_API_URL=http://localhost:8000

# .env.production
VITE_API_URL=https://tu-api.com
```

---

## 5. Checklist de integración API

- [ ] ¿Todas las llamadas HTTP pasan por `services/api.ts`? (no fetch directo en componentes)
- [ ] ¿Los servicios están organizados por dominio (catalogo, producto)?
- [ ] ¿El token se incluye automáticamente en el header Authorization?
- [ ] ¿Un 401 limpia el token y redirige al login?
- [ ] ¿Los componentes usan `useFetch` o un hook, no llamadas directas?
- [ ] ¿La BASE_URL viene de variable de entorno VITE_API_URL?
- [ ] ¿Se muestran estados de loading y error al usuario?
