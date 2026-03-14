---
name: react-typescript-best-practices
description: >
  Aplica buenas prácticas de programación en proyectos React con TypeScript.
  Úsala siempre que el usuario escriba, revise, refactorice o genere o pida código
  React con TypeScript. Actívala ante palabras como "componente", "hook",
  "tsx", "props", "estado", "context", "React", "TypeScript", "interfaz de
  usuario", "frontend", o cuando el usuario pida "buenas prácticas", "código
  limpio", "refactorizar" o "revisar código". También actívala si el usuario
  comparte un archivo .tsx, .ts, o un snippet de React/TypeScript para que
  lo mejores o corrijas.
---

# React + TypeScript Best Practices

Guía de buenas prácticas para escribir código React con TypeScript limpio,
mantenible y escalable.

---

## 1. Tipado estricto — Nunca usar `any`

```typescript
// ❌ MAL
const handleData = (data: any) => { ... }

// ✅ BIEN
interface UserData {
  id: number
  name: string
  email: string
}
const handleData = (data: UserData) => { ... }
```

- Siempre tipar props, estados, retornos de funciones y parámetros.
- Usar `unknown` en lugar de `any` cuando el tipo es incierto.
- Habilitar `strict: true` en `tsconfig.json`.

---

## 2. Componentes — Functional Components con FC tipado

```typescript
// ❌ MAL — sin tipar props
const Button = ({ label, onClick }) => (
  <button onClick={onClick}>{label}</button>
)

// ✅ BIEN
interface ButtonProps {
  label: string
  onClick: () => void
  disabled?: boolean
  variant?: 'primary' | 'secondary' | 'danger'
}

const Button = ({ label, onClick, disabled = false, variant = 'primary' }: ButtonProps) => (
  <button onClick={onClick} disabled={disabled} className={variant}>
    {label}
  </button>
)

export default Button
```

- Un componente por archivo.
- Nombre del archivo = nombre del componente (PascalCase).
- Props opcionales con `?` y siempre con valor por defecto.
- Exportar por defecto el componente, exportar types con nombre.

---

## 3. Hooks — Reglas y tipado

```typescript
// ❌ MAL — estado sin tipar
const [user, setUser] = useState(null)

// ✅ BIEN
interface User {
  id: number
  name: string
}
const [user, setUser] = useState<User | null>(null)

// ✅ BIEN — hook personalizado con retorno tipado
interface UseCounterReturn {
  count: number
  increment: () => void
  decrement: () => void
  reset: () => void
}

const useCounter = (initialValue: number = 0): UseCounterReturn => {
  const [count, setCount] = useState(initialValue)
  return {
    count,
    increment: () => setCount(prev => prev + 1),
    decrement: () => setCount(prev => prev - 1),
    reset: () => setCount(initialValue),
  }
}
```

**Reglas de hooks:**
- Solo llamar hooks en el nivel superior (nunca dentro de if, for, etc.)
- Prefijo `use` obligatorio para custom hooks.
- Extraer lógica compleja del componente a custom hooks.

---

## 4. useEffect — Dependencias y limpieza

```typescript
// ❌ MAL — dependencias incompletas, sin limpieza
useEffect(() => {
  fetchUser(userId)
}, [])

// ✅ BIEN
useEffect(() => {
  let cancelled = false

  const loadUser = async () => {
    try {
      const data = await fetchUser(userId)
      if (!cancelled) setUser(data)
    } catch (err) {
      if (!cancelled) setError(err instanceof Error ? err.message : 'Error')
    }
  }

  loadUser()
  return () => { cancelled = true }  // limpieza
}, [userId])  // dependencia correcta
```

---

## 5. Manejo de errores y estados de carga

```typescript
// ✅ BIEN — estados explícitos
type Status = 'idle' | 'loading' | 'success' | 'error'

interface FetchState<T> {
  status: Status
  data: T | null
  error: string | null
}

// Siempre mostrar estado de carga y error al usuario
if (status === 'loading') return <Spinner />
if (status === 'error') return <ErrorMessage message={error} />
```

---

## 6. Organización de carpetas

```
src/
├── components/        # Componentes reutilizables
│   └── Button/
│       ├── Button.tsx
│       ├── Button.types.ts
│       └── index.ts   # Re-export limpio
├── hooks/             # Custom hooks
├── pages/             # Vistas / rutas
├── services/          # Llamadas a API
├── types/             # Tipos globales compartidos
├── utils/             # Funciones puras de utilidad
└── context/           # React Context
```

---

## 7. Imports y exports

```typescript
// ✅ BIEN — barrel exports (index.ts)
// components/Button/index.ts
export { default } from './Button'
export type { ButtonProps } from './Button.types'

// Importación limpia en otros archivos:
import Button from '@/components/Button'
```

- Usar paths absolutos con alias `@/` (configurar en tsconfig).
- Agrupar imports: primero librerías externas, luego internos.

---

## 8. Event Handlers tipados

```typescript
// ✅ BIEN
const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  setValue(e.target.value)
}

const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault()
  // lógica...
}

const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
  // lógica...
}
```

---

## 9. Memoización — Solo cuando sea necesario

```typescript
// ✅ useCallback para funciones pasadas como props a hijos
const handleDelete = useCallback((id: number) => {
  setItems(prev => prev.filter(item => item.id !== id))
}, [])  // sin dependencias si no usa variables externas

// ✅ useMemo para cálculos costosos
const sortedItems = useMemo(
  () => [...items].sort((a, b) => a.name.localeCompare(b.name)),
  [items]
)

// ❌ NO memoizar todo — tiene costo de memoria y complejidad
```

---

## 10. Checklist al escribir o revisar código

Antes de dar por terminado cualquier componente o función, verificar:

- [ ] ¿Todas las props tienen tipo explícito con interface o type?
- [ ] ¿Se usa `any`? → Reemplazar con tipo correcto o `unknown`
- [ ] ¿El useEffect tiene todas sus dependencias declaradas?
- [ ] ¿El useEffect tiene función de limpieza si hay subscripciones?
- [ ] ¿El componente tiene un solo propósito (Single Responsibility)?
- [ ] ¿La lógica compleja está en un custom hook, no en el componente?
- [ ] ¿Los nombres de variables, funciones y tipos son descriptivos?
- [ ] ¿Se manejan los estados de loading y error?
- [ ] ¿Las funciones puras están fuera del componente?
- [ ] ¿El archivo tiene menos de ~200 líneas? Si no, dividir.

---

## Instrucciones para el agente

Cuando esta skill esté activa y el usuario comparta código o pida escribir código:

1. **Revisar** el código con el checklist anterior.
2. **Identificar** los problemas concretos (sin exagerar ni ser pedante).
3. **Proponer** la versión mejorada con comentarios explicando el cambio.
4. **Priorizar** los problemas: primero tipado incorrecto, luego estructura,
   luego optimizaciones.
5. Si el código es correcto, confirmarlo brevemente y señalar solo
   lo que se podría mejorar opcionalmente.
