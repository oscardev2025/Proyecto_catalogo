---
name: file-upload-images
description: >
  Maneja la subida, validación y almacenamiento de imágenes de productos
  en el proyecto. Úsala siempre que el usuario trabaje con subida de archivos,
  imágenes, fotos de productos, previsualizaciones, o almacenamiento de
  archivos. Actívala ante palabras como "subir foto", "upload", "imagen",
  "foto del producto", "archivo", "preview", "galería", "almacenamiento",
  "multipart", "FormData", o cuando el usuario pida implementar la carga
  de imágenes en el frontend o el endpoint de subida en el backend.
---

# File Upload — Imágenes de Productos

Guía para subir, validar y servir imágenes de productos en el stack
React + FastAPI.

---

## Estrategia de almacenamiento

Para desarrollo local usamos **almacenamiento en disco** (carpeta `uploads/`).
Para producción se puede migrar a S3 o Cloudinary cambiando solo el service.

---

## Backend — FastAPI

### Configuración

```python
# config.py — agregar estas variables
UPLOAD_DIR: str = "uploads"
MAX_FILE_SIZE_MB: int = 5
ALLOWED_EXTENSIONS: set = {"jpg", "jpeg", "png", "webp"}
```

### Servicio de archivos

```python
# services/file_service.py
import os
import uuid
from fastapi import UploadFile, HTTPException
from app.config import settings

ALLOWED = {"image/jpeg", "image/png", "image/webp"}
MAX_SIZE = settings.MAX_FILE_SIZE_MB * 1024 * 1024  # bytes

async def save_image(file: UploadFile, subfolder: str = "productos") -> str:
    """Valida y guarda una imagen. Retorna la URL relativa."""

    # Validar tipo MIME
    if file.content_type not in ALLOWED:
        raise HTTPException(400, detail="Formato no permitido. Usa JPG, PNG o WebP.")

    # Leer contenido y validar tamaño
    content = await file.read()
    if len(content) > MAX_SIZE:
        raise HTTPException(400, detail=f"El archivo supera {settings.MAX_FILE_SIZE_MB}MB.")

    # Generar nombre único
    ext = file.filename.rsplit(".", 1)[-1].lower()
    filename = f"{uuid.uuid4().hex}.{ext}"

    # Crear directorio si no existe
    dir_path = os.path.join(settings.UPLOAD_DIR, subfolder)
    os.makedirs(dir_path, exist_ok=True)

    # Guardar archivo
    file_path = os.path.join(dir_path, filename)
    with open(file_path, "wb") as f:
        f.write(content)

    return f"/uploads/{subfolder}/{filename}"

def delete_image(url: str) -> None:
    """Elimina el archivo del disco dado su URL relativa."""
    path = url.lstrip("/")
    if os.path.exists(path):
        os.remove(path)
```

### Servir archivos estáticos en main.py

```python
from fastapi.staticfiles import StaticFiles
import os

os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")
```

### Endpoint de subida

```python
# routers/productos.py — agregar este endpoint
from fastapi import File, UploadFile
from app.services.file_service import save_image, delete_image
from app.models.producto import FotoProducto

@router.post("/{producto_id}/fotos", response_model=FotoProductoResponse)
async def subir_foto(
    producto_id: int,
    file: UploadFile = File(...),
    es_principal: bool = False,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_owner_user),
):
    producto = producto_service.get_by_id(db, producto_id)
    if not producto:
        raise HTTPException(404, "Producto no encontrado")

    url = await save_image(file, subfolder=f"productos/{producto_id}")

    foto = FotoProducto(
        producto_id=producto_id,
        url=url,
        es_principal=es_principal,
        orden=len(producto.fotos),
    )
    db.add(foto)
    db.commit()
    db.refresh(foto)
    return foto

@router.delete("/{producto_id}/fotos/{foto_id}", status_code=204)
def eliminar_foto(
    producto_id: int,
    foto_id: int,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_owner_user),
):
    foto = db.query(FotoProducto).filter(FotoProducto.id == foto_id).first()
    if not foto:
        raise HTTPException(404, "Foto no encontrada")
    delete_image(foto.url)
    db.delete(foto)
    db.commit()
```

---

## Frontend — React + TypeScript

### Hook useImageUpload

```typescript
// hooks/useImageUpload.ts
import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'

interface UploadResult {
  url: string
  id: number
}

interface UseImageUploadReturn {
  upload: (file: File, productoId: number) => Promise<UploadResult>
  uploading: boolean
  error: string | null
}

const useImageUpload = (): UseImageUploadReturn => {
  const { token } = useAuth()
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const upload = async (file: File, productoId: number): Promise<UploadResult> => {
    setUploading(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch(`/api/productos/${productoId}/fotos`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.detail || 'Error al subir la imagen')
      }

      return await res.json()
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error desconocido'
      setError(msg)
      throw err
    } finally {
      setUploading(false)
    }
  }

  return { upload, uploading, error }
}

export default useImageUpload
```

### Componente ImageUploader

```typescript
// components/ImageUploader/ImageUploader.tsx
import { useRef, useState } from 'react'
import useImageUpload from '@/hooks/useImageUpload'

interface ImageUploaderProps {
  productoId: number
  onSuccess: (url: string) => void
}

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp']
const MAX_MB = 5

const ImageUploader = ({ productoId, onSuccess }: ImageUploaderProps) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const { upload, uploading, error } = useImageUpload()

  const handleFile = async (file: File) => {
    // Validación en el cliente
    if (!ACCEPTED.includes(file.type)) {
      alert('Solo se permiten imágenes JPG, PNG o WebP')
      return
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      alert(`La imagen no debe superar ${MAX_MB}MB`)
      return
    }

    // Preview local
    setPreview(URL.createObjectURL(file))

    try {
      const result = await upload(file, productoId)
      onSuccess(result.url)
    } catch {
      setPreview(null)
    }
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        style={{ display: 'none' }}
        onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])}
      />

      {preview ? (
        <img src={preview} alt="Preview" style={{ width: 200, height: 200, objectFit: 'cover' }} />
      ) : (
        <button onClick={() => inputRef.current?.click()} disabled={uploading}>
          {uploading ? 'Subiendo...' : '+ Agregar foto'}
        </button>
      )}

      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  )
}

export default ImageUploader
```

---

## Checklist de imágenes

- [ ] ¿Se valida el tipo MIME en el backend (no solo la extensión)?
- [ ] ¿Se valida el tamaño máximo en backend Y frontend?
- [ ] ¿Los archivos tienen nombre único (UUID) para evitar colisiones?
- [ ] ¿La carpeta `uploads/` está en `.gitignore`?
- [ ] ¿Los archivos se sirven con `StaticFiles` montado en FastAPI?
- [ ] ¿Al eliminar un producto/foto se borra también el archivo del disco?
- [ ] ¿El frontend muestra preview antes de confirmar la subida?
