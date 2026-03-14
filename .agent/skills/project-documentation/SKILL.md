---
name: project-documentation
description: >
  Crea, mantiene y actualiza automáticamente el archivo DOCUMENTACION.md del
  proyecto. Úsala siempre que el usuario cree un nuevo archivo, componente,
  hook, servicio, función, página o cualquier elemento del proyecto. También
  actívala cuando el usuario diga "documenta", "actualiza la documentación",
  "registra esto", "agrega al doc", "¿qué tiene el proyecto?", "¿qué hemos
  creado?", "resumen del proyecto", o cuando se realice cualquier cambio
  significativo al código existente como refactorización, renombrado, o
  eliminación de archivos. Si el usuario crea o modifica cualquier archivo
  .ts, .tsx, .js, .jsx, .md, o de configuración, revisar si DOCUMENTACION.md
  debe actualizarse.
---

# Project Documentation Skill

Genera y mantiene el archivo `DOCUMENTACION.md` en la raíz del proyecto,
sirviendo como fuente única de verdad sobre qué existe, qué hace cada parte
y cómo está organizado el proyecto.

---

## Comportamiento del agente

### Al crear algo nuevo
1. Completar la tarea solicitada (crear el archivo/componente/hook/etc.)
2. Abrir `DOCUMENTACION.md` — si no existe, crearlo desde la plantilla base.
3. Localizar la sección correspondiente y agregar la entrada nueva.
4. Actualizar la sección **Historial de cambios** con fecha y descripción.
5. Confirmar al usuario: _"✅ Documentación actualizada."_

### Al modificar algo existente
1. Completar el cambio solicitado.
2. Buscar en `DOCUMENTACION.md` la entrada del elemento modificado.
3. Actualizar descripción, props, parámetros o notas según corresponda.
4. Registrar el cambio en **Historial de cambios**.

### Al eliminar algo
1. Marcar la entrada como eliminada o removerla del índice.
2. Registrar en **Historial de cambios** qué se eliminó y por qué (si el
   usuario lo indica).

---

## Plantilla base de DOCUMENTACION.md

Usar esta plantilla cuando el archivo no exista aún:

```markdown
# 📁 Documentación del Proyecto

> Última actualización: [FECHA]
> Generado y mantenido automáticamente por el agente.

---

## 📌 Descripción general

[Breve descripción del proyecto: qué hace, para qué sirve, tecnologías principales]

**Stack:** React · TypeScript · [otras tecnologías]
**Versión:** 0.1.0

---

## 🗂 Estructura del proyecto

```
src/
├── components/
├── hooks/
├── pages/
├── services/
├── types/
├── utils/
└── context/
```

---

## 🧩 Componentes

| Nombre | Ruta | Descripción | Props principales |
|--------|------|-------------|-------------------|
| — | — | — | — |

---

## 🪝 Custom Hooks

| Nombre | Ruta | Descripción | Retorna |
|--------|------|-------------|---------|
| — | — | — | — |

---

## 📄 Páginas / Vistas

| Nombre | Ruta | Descripción |
|--------|------|-------------|
| — | — | — |

---

## ⚙️ Servicios / API

| Nombre | Ruta | Descripción | Endpoints o funciones |
|--------|------|-------------|----------------------|
| — | — | — | — |

---

## 🔧 Utilidades

| Nombre | Ruta | Descripción |
|--------|------|-------------|
| — | — | — |

---

## 🌐 Context / Estado global

| Nombre | Ruta | Descripción |
|--------|------|-------------|
| — | — | — |

---

## 📦 Tipos globales

| Nombre | Ruta | Descripción |
|--------|------|-------------|
| — | — | — |

---

## 🔌 Dependencias principales

| Paquete | Versión | Propósito |
|---------|---------|-----------|
| react | — | UI library |
| typescript | — | Tipado estático |

---

## ⚙️ Variables de entorno

| Variable | Descripción | Requerida |
|----------|-------------|-----------|
| — | — | — |

---

## 🚀 Scripts disponibles

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Inicia el servidor de desarrollo |
| `npm run build` | Genera el build de producción |
| `npm run test` | Ejecuta los tests |

---

## 📋 Historial de cambios

| Fecha | Tipo | Elemento | Descripción |
|-------|------|----------|-------------|
| [FECHA] | CREACIÓN | DOCUMENTACION.md | Archivo de documentación inicializado |
```

---

## Reglas para llenar las tablas

### Componentes
- **Nombre**: PascalCase, igual al nombre del componente
- **Ruta**: relativa desde `src/` (ej: `components/Button/Button.tsx`)
- **Descripción**: una línea clara de qué hace el componente
- **Props principales**: listar solo las más importantes, no todas

Ejemplo de fila:
```
| Button | components/Button/Button.tsx | Botón reutilizable con variantes | label, onClick, variant?, disabled? |
```

### Custom Hooks
- **Nombre**: camelCase con prefijo `use`
- **Retorna**: describir el objeto o valor que retorna

Ejemplo de fila:
```
| useCounter | hooks/useCounter.ts | Maneja un contador con increment/decrement | { count, increment, decrement, reset } |
```

### Historial de cambios
- **Tipo**: usar siempre uno de: `CREACIÓN` · `MODIFICACIÓN` · `ELIMINACIÓN` · `REFACTOR` · `BUGFIX`
- **Fecha**: formato DD/MM/YYYY
- Ser específico pero conciso en la descripción

---

## Instrucciones de formato

- Mantener las tablas alineadas y limpias.
- Si una celda está vacía, usar `—` (no dejar en blanco).
- No eliminar secciones aunque estén vacías — mantener la estructura.
- La sección **Historial de cambios** crece hacia abajo (las entradas más
  nuevas van al final).
- Actualizar siempre "Última actualización" en el encabezado.

---

## Checklist antes de terminar

- [ ] ¿Se creó o actualizó la entrada correcta en la tabla correspondiente?
- [ ] ¿Se registró el cambio en Historial de cambios con fecha y tipo?
- [ ] ¿Se actualizó "Última actualización" en el encabezado?
- [ ] ¿Las rutas son relativas y correctas?
- [ ] ¿La descripción es clara en una sola línea?
