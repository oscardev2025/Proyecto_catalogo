from fastapi import APIRouter, Depends, HTTPException, status, File, UploadFile
from sqlalchemy.orm import Session
from typing import List, Optional
from database import get_db
from models.producto import Producto, FotoProducto
from models.catalogo import Catalogo
from models.usuario import Usuario
from schemas.producto import ProductoCreate, ProductoUpdate, ProductoResponse, FotoProductoResponse
from dependencies import get_current_user, get_owner_user
from services.file_service import save_image, delete_image_file

router = APIRouter()

@router.get("/", response_model=List[ProductoResponse])
def listar_productos(
    catalogo_id: int, 
    db: Session = Depends(get_db)
):
    """Public endpoint to list products for a specific catalog."""
    productos = db.query(Producto).filter(
        Producto.catalogo_id == catalogo_id, 
        Producto.activo == True
    ).all()
    return productos

@router.post("/", response_model=ProductoResponse, status_code=status.HTTP_201_CREATED)
def crear_producto(
    producto_data: ProductoCreate,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_user)
):
    """Create a new product. Only the catalog owner can do this."""
    # Verify catalog ownership
    catalogo = db.query(Catalogo).filter(
        Catalogo.id == producto_data.catalogo_id,
        Catalogo.usuario_id == current_user.id
    ).first()
    
    if not catalogo:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to add products to this catalog."
        )
    
    nuevo_producto = Producto(**producto_data.model_dump())
    db.add(nuevo_producto)
    db.commit()
    db.refresh(nuevo_producto)
    return nuevo_producto

@router.patch("/{id}", response_model=ProductoResponse)
def actualizar_producto(
    id: int,
    producto_data: ProductoUpdate,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_user)
):
    """Update a product. Only the catalog owner can do this."""
    producto = db.query(Producto).join(Catalogo).filter(
        Producto.id == id,
        Catalogo.usuario_id == current_user.id
    ).first()
    
    if not producto:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found or access denied."
        )
    
    update_data = producto_data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(producto, key, value)
    
    db.commit()
    db.refresh(producto)
    return producto

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_producto(
    id: int,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_user)
):
    """Soft delete a product. Only the catalog owner can do this."""
    producto = db.query(Producto).join(Catalogo).filter(
        Producto.id == id,
        Catalogo.usuario_id == current_user.id
    ).first()
    
    if not producto:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found or access denied."
        )
    
    producto.activo = False
    db.commit()
    return None

@router.post("/{id}/fotos", response_model=FotoProductoResponse)
async def subir_foto(
    id: int,
    file: UploadFile = File(...),
    es_principal: bool = False,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_user)
):
    """Upload a photo for a product. Only the owner can do this."""
    # Verify product and ownership
    producto = db.query(Producto).join(Catalogo).filter(
        Producto.id == id,
        Catalogo.usuario_id == current_user.id
    ).first()

    if not producto:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found or access denied."
        )

    # Save file to disk
    url = await save_image(file, subfolder=f"productos/{id}")

    # Save record to database
    nueva_foto = FotoProducto(
        producto_id=id,
        url=url,
        es_principal=es_principal,
        orden=len(producto.fotos) # Append to the end
    )
    db.add(nueva_foto)
    db.commit()
    db.refresh(nueva_foto)
    return nueva_foto

@router.delete("/{id}/fotos/{foto_id}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_foto(
    id: int,
    foto_id: int,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_user)
):
    """Delete a specific photo record and its file from disk."""
    # Verify photo and ownership
    foto = db.query(FotoProducto).join(Producto).join(Catalogo).filter(
        FotoProducto.id == foto_id,
        Producto.id == id,
        Catalogo.usuario_id == current_user.id
    ).first()

    if not foto:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Photo not found or access denied."
        )

    # Delete from disk
    delete_image(foto.url)

    # Delete from database
    db.delete(foto)
    db.commit()
    return None
