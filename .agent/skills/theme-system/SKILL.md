---
name: theme-system
description: >
  Implementa el sistema de temas de colores personalizables para cada catálogo.
  Úsala siempre que el usuario trabaje con temas, colores, estilos del catálogo,
  personalización visual, CSS variables, o el editor de apariencia. Actívala
  ante palabras como "tema", "colores", "personalizar", "apariencia", "estilo",
  "color primario", "color de fondo", "fuente", "CSS variables", "editor de
  tema", "vista previa del tema", o cuando el usuario pida cambiar la apariencia
  del catálogo o implementar el selector de colores.
---

# Theme System — Catálogos Personalizables

Sistema para que cada dueño personalice los colores y apariencia de su catálogo,
guardado en la base de datos y aplicado dinámicamente en el frontend.

---

## Estructura del tema

```typescript
// types/theme.types.ts
export interface TemaConfig {
  color_primario: string     // botones, links, acentos
  color_secundario: string   // hover, bordes activos
  color_fondo: string        // fondo general
  color_superficie: string   // tarjetas, panels
  color_texto: string        // texto principal
  color_texto_suave: string  // texto secundario, subtítulos
  fuente: FontOption
  border_radius: RadiusOption
}

export type FontOption = 'Inter' | 'Roboto' | 'Playfair Display' | 'Montserrat' | 'Poppins'
export type RadiusOption = 'none' | 'sm' | 'md' | 'lg' | 'full'

export const TEMA_DEFAULT: TemaConfig = {
  color_primario: '#3B82F6',
  color_secundario: '#1D4ED8',
  color_fondo: '#FFFFFF',
  color_superficie: '#F9FAFB',
  color_texto: '#111827',
  color_texto_suave: '#6B7280',
  fuente: 'Inter',
  border_radius: 'md',
}
```

---

## Backend — Guardar el tema

```python
# El campo tema en el modelo Catalogo es JSON
# schemas/catalogo.py
from pydantic import BaseModel
from typing import Optional

class TemaConfig(BaseModel):
    color_primario: str = "#3B82F6"
    color_secundario: str = "#1D4ED8"
    color_fondo: str = "#FFFFFF"
    color_superficie: str = "#F9FAFB"
    color_texto: str = "#111827"
    color_texto_suave: str = "#6B7280"
    fuente: str = "Inter"
    border_radius: str = "md"

class CatalogoUpdateTema(BaseModel):
    tema: TemaConfig

# routers/catalogos.py
@router.patch("/{catalogo_id}/tema")
def actualizar_tema(
    catalogo_id: int,
    data: CatalogoUpdateTema,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_owner_user),
):
    catalogo = catalogo_service.get_by_id(db, catalogo_id)
    catalogo.tema = data.tema.model_dump()
    db.commit()
    db.refresh(catalogo)
    return catalogo
```

---

## Frontend — Aplicar tema con CSS Variables

### Hook useTheme

```typescript
// hooks/useTheme.ts
import { useEffect } from 'react'
import type { TemaConfig } from '@/types/theme.types'

const RADIUS_MAP = {
  none: '0px',
  sm: '4px',
  md: '8px',
  lg: '16px',
  full: '9999px',
}

export const useTheme = (tema: TemaConfig | null) => {
  useEffect(() => {
    if (!tema) return

    const root = document.documentElement
    root.style.setProperty('--color-primario', tema.color_primario)
    root.style.setProperty('--color-secundario', tema.color_secundario)
    root.style.setProperty('--color-fondo', tema.color_fondo)
    root.style.setProperty('--color-superficie', tema.color_superficie)
    root.style.setProperty('--color-texto', tema.color_texto)
    root.style.setProperty('--color-texto-suave', tema.color_texto_suave)
    root.style.setProperty('--border-radius', RADIUS_MAP[tema.border_radius])
    root.style.setProperty('--fuente', tema.fuente)

    // Cargar fuente de Google Fonts si no es Inter
    if (tema.fuente !== 'Inter') {
      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = `https://fonts.googleapis.com/css2?family=${tema.fuente.replace(' ', '+')}:wght@400;500;600;700&display=swap`
      document.head.appendChild(link)
    }
  }, [tema])
}
```

### CSS global con variables

```css
/* index.css */
:root {
  --color-primario: #3B82F6;
  --color-secundario: #1D4ED8;
  --color-fondo: #FFFFFF;
  --color-superficie: #F9FAFB;
  --color-texto: #111827;
  --color-texto-suave: #6B7280;
  --border-radius: 8px;
  --fuente: 'Inter', sans-serif;
}

body {
  background-color: var(--color-fondo);
  color: var(--color-texto);
  font-family: var(--fuente);
}

.btn-primario {
  background-color: var(--color-primario);
  border-radius: var(--border-radius);
  color: white;
}

.btn-primario:hover {
  background-color: var(--color-secundario);
}

.card {
  background-color: var(--color-superficie);
  border-radius: var(--border-radius);
}
```

### Componente ThemeEditor (para el admin)

```typescript
// components/ThemeEditor/ThemeEditor.tsx
import { useState } from 'react'
import { TEMA_DEFAULT, type TemaConfig, type FontOption } from '@/types/theme.types'
import { catalogoService } from '@/services/catalogo.service'

interface ThemeEditorProps {
  catalogoId: number
  temaActual: TemaConfig
  onSave: (tema: TemaConfig) => void
}

const FUENTES: FontOption[] = ['Inter', 'Roboto', 'Playfair Display', 'Montserrat', 'Poppins']

const ThemeEditor = ({ catalogoId, temaActual, onSave }: ThemeEditorProps) => {
  const [tema, setTema] = useState<TemaConfig>(temaActual)
  const [saving, setSaving] = useState(false)

  const handleColor = (key: keyof TemaConfig, value: string) => {
    setTema(prev => ({ ...prev, [key]: value }))
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await catalogoService.updateTema(catalogoId, tema)
      onSave(tema)
    } finally {
      setSaving(false)
    }
  }

  const handleReset = () => setTema(TEMA_DEFAULT)

  return (
    <div className="theme-editor">
      <h3>Personalizar apariencia</h3>

      {/* Colores */}
      {([
        ['color_primario', 'Color principal'],
        ['color_secundario', 'Color secundario'],
        ['color_fondo', 'Fondo'],
        ['color_superficie', 'Tarjetas'],
        ['color_texto', 'Texto'],
      ] as [keyof TemaConfig, string][]).map(([key, label]) => (
        <div key={key}>
          <label>{label}</label>
          <input
            type="color"
            value={tema[key] as string}
            onChange={e => handleColor(key, e.target.value)}
          />
        </div>
      ))}

      {/* Fuente */}
      <div>
        <label>Fuente</label>
        <select
          value={tema.fuente}
          onChange={e => handleColor('fuente', e.target.value)}
        >
          {FUENTES.map(f => <option key={f} value={f}>{f}</option>)}
        </select>
      </div>

      <div>
        <button onClick={handleReset}>Restablecer</button>
        <button onClick={handleSave} disabled={saving}>
          {saving ? 'Guardando...' : 'Guardar tema'}
        </button>
      </div>
    </div>
  )
}

export default ThemeEditor
```

---

## Checklist del sistema de temas

- [ ] ¿El tema se guarda como JSON en la base de datos?
- [ ] ¿`useTheme` aplica todas las CSS variables al `:root`?
- [ ] ¿El catálogo público carga y aplica el tema antes de renderizar?
- [ ] ¿El ThemeEditor muestra una vista previa en tiempo real?
- [ ] ¿Al resetear se vuelve al `TEMA_DEFAULT`?
- [ ] ¿Los componentes usan `var(--color-primario)` en lugar de colores hardcodeados?
