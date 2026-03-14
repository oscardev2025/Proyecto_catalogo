import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT

def create_database():
    # Credentials from .env
    dbname = "catalogo_db"
    user = "postgres"
    password = "postgres"
    host = "localhost"
    
    try:
        # Connect to default postgres database
        con = psycopg2.connect(
            user=user, 
            password=password, 
            host=host, 
            dbname="postgres"
        )
        con.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
        cur = con.cursor()
        
        # Check if database exists
        cur.execute(f"SELECT 1 FROM pg_catalog.pg_database WHERE datname = '{dbname}'")
        exists = cur.fetchone()
        
        if not exists:
            cur.execute(f"CREATE DATABASE {dbname}")
            print(f"✅ Base de datos '{dbname}' creada exitosamente.")
        else:
            print(f"ℹ️ La base de datos '{dbname}' ya existe.")
            
        cur.close()
        con.close()
    except Exception as e:
        print(f"❌ Error al conectar con PostgreSQL: {e}")
        print("\nVerifica que:")
        print("1. El servicio de PostgreSQL esté iniciado.")
        print("2. El usuario 'postgres' tenga la contraseña 'postgres'.")

if __name__ == "__main__":
    create_database()
