from sqlalchemy.orm import Session
from database import engine, SessionLocal
from models.usuario import Usuario
from services.auth_service import hash_password
import os
from dotenv import load_dotenv

load_dotenv()

def create_first_user():
    print("--- Creador de Usuario Administrador ---")
    email = input("Email del admin: ")
    password = input("Contraseña: ")
    nombre = input("Nombre completo: ")
    
    db = SessionLocal()
    try:
        # Check if user already exists
        existing = db.query(Usuario).filter(Usuario.email == email).first()
        if existing:
            print(f"❌ Error: El usuario {email} ya existe.")
            return

        user = Usuario(
            email=email,
            hashed_password=hash_password(password),
            nombre=nombre,
            is_active=True,
            es_propietario=True
        )
        db.add(user)
        db.commit()
        print(f"✅ Usuario {email} creado exitosamente.")
    except Exception as e:
        db.rollback()
        print(f"❌ Error al crear usuario: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    import sys
    # Add project root to path
    sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    # Since database.py uses a sync engine usually for FastAPI devs, 
    # but provide async if needed. Here we assume sync as per standard SQLModel.
    create_first_user()
