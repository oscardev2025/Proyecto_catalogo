---
name: git-conventions
description: >
  Aplica convenciones de Git para commits, ramas y flujo de trabajo en el
  proyecto. Úsala cuando el usuario haga un commit, cree una rama, pida
  revisar el historial, necesite un mensaje de commit, o pregunte cómo
  organizar su flujo de Git. Actívala ante palabras como "commit", "rama",
  "branch", "merge", "push", "git", "mensaje de commit", "historial",
  "versión", o cuando el usuario termine una funcionalidad y quiera guardar
  el progreso.
---

# Git Conventions

Convenciones de commits y ramas para el proyecto de catálogos.

---

## Formato de commits (Conventional Commits)

```
<tipo>(<alcance>): <descripción corta>

[cuerpo opcional]
```

### Tipos permitidos

| Tipo | Cuándo usarlo |
|------|---------------|
| `feat` | Nueva funcionalidad |
| `fix` | Corrección de bug |
| `refactor` | Mejora de código sin cambiar funcionalidad |
| `style` | Cambios de estilos/CSS, formato |
| `docs` | Cambios en documentación |
| `test` | Agregar o modificar tests |
| `chore` | Tareas de configuración, dependencias |
| `perf` | Mejoras de rendimiento |

### Ejemplos correctos

```bash
feat(productos): agregar subida de imágenes por producto
fix(auth): corregir expiración de token JWT
refactor(catalogo): extraer lógica de tema a useTheme hook
style(dashboard): ajustar colores del editor de tema
docs: actualizar DOCUMENTACION.md con nuevos endpoints
chore: agregar alembic para migraciones de base de datos
feat(auth): implementar PrivateRoute y AuthProvider
fix(api): corregir CORS para producción
```

---

## Estrategia de ramas

```
main          ← producción, siempre estable
  └── dev     ← integración, base para features
        ├── feat/auth-login
        ├── feat/productos-crud
        ├── feat/tema-personalizable
        └── fix/upload-validacion
```

### Nombrado de ramas

```bash
# Nueva funcionalidad
feat/nombre-descriptivo

# Corrección de bug
fix/descripcion-del-bug

# Refactorización
refactor/que-se-refactoriza

# Ejemplos
feat/auth-jwt
feat/subida-imagenes
feat/editor-tema
fix/token-expiracion
refactor/api-cliente
```

---

## Flujo de trabajo

```bash
# 1. Partir siempre desde dev actualizado
git checkout dev
git pull origin dev

# 2. Crear rama para la funcionalidad
git checkout -b feat/nombre-funcionalidad

# 3. Trabajar y hacer commits frecuentes
git add .
git commit -m "feat(scope): descripción"

# 4. Antes de mergear, actualizar desde dev
git fetch origin
git rebase origin/dev

# 5. Mergear a dev (sin fast-forward para mantener historial)
git checkout dev
git merge --no-ff feat/nombre-funcionalidad

# 6. Eliminar rama ya mergeada
git branch -d feat/nombre-funcionalidad
```

---

## Cuándo hacer commit

- ✅ Al terminar una funcionalidad completa (aunque sea pequeña)
- ✅ Antes de hacer un cambio experimental
- ✅ Al final de cada sesión de trabajo
- ✅ Al agregar un nuevo componente, hook, modelo o endpoint
- ❌ No hacer commits con código roto que no compila
- ❌ No acumular muchos cambios en un solo commit gigante

---

## .gitignore para este proyecto

```gitignore
# Python
__pycache__/
*.pyc
.env
venv/
.venv/

# Uploads
uploads/

# Node
node_modules/
dist/
.env.local
.env.production

# IDE
.vscode/
.idea/
*.DS_Store
```
