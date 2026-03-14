from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from models.catalogo import Catalogo
from models.usuario import Usuario
from schemas.catalogo import CatalogoResponse, CatalogoUpdate
from dependencies import get_current_user, get_owner_user

router = APIRouter()

@router.get("/mio", response_model=CatalogoResponse)
def obtener_mi_catalogo(
    current_user: Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get the catalog belonging to the authenticated user."""
    catalogo = db.query(Catalogo).filter(Catalogo.usuario_id == current_user.id).first()
    if not catalogo:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="You haven't created a catalog yet."
        )
    return catalogo

@router.get("/{slug}", response_model=CatalogoResponse)
def obtener_catalogo_por_slug(slug: str, db: Session = Depends(get_db)):
    """Public endpoint to get a catalog by its unique slug."""
    catalogo = db.query(Catalogo).filter(Catalogo.slug == slug, Catalogo.activo == True).first()
    if not catalogo:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Catalog not found."
        )
    return catalogo

@router.patch("/{id}", response_model=CatalogoResponse)
def actualizar_catalogo(
    id: int,
    catalogo_data: CatalogoUpdate,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_owner_user)
):
    """Update a specific catalog. Only allowed for the owner."""
    catalogo = db.query(Catalogo).filter(Catalogo.id == id).first()
    if not catalogo:
        raise HTTPException(status_code=404, detail="Catalog not found")
    
    # Check ownership
    if catalogo.usuario_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to edit this catalog."
        )
    
    # Update fields
    update_data = catalogo_data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(catalogo, key, value)
    
    db.commit()
    db.refresh(catalogo)
    return catalogo

@router.patch("/{id}/tema", response_model=CatalogoResponse)
def actualizar_tema_catalogo(
    id: int,
    tema_data: TemaConfig,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_owner_user)
):
    """Update only the visual theme of the catalog."""
    catalogo = db.query(Catalogo).filter(Catalogo.id == id).first()
    if not catalogo:
        raise HTTPException(status_code=404, detail="Catalog not found")
    
    if catalogo.usuario_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied."
        )
    
    catalogo.tema = tema_data.model_dump()
    db.commit()
    db.refresh(catalogo)
    return catalogo
