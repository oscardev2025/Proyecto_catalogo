import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { catalogoService, Catalogo } from '@/services/catalogo.service';
import { productoService, Producto } from '@/services/producto.service';
import { useThemeContext } from '@/hooks/useThemeContext';
import { ShoppingBag, Loader2, AlertCircle } from 'lucide-react';

const CatalogoPublico: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { setTheme, resetTheme } = useThemeContext();
  
  const [catalogo, setCatalogo] = useState<Catalogo | null>(null);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      if (!slug) return;
      
      setLoading(true);
      setError(null);
      
      try {
        const catData = await catalogoService.getPublico(slug);
        setCatalogo(catData);
        
        // Apply theme if available
        if (catData.tema) {
          setTheme(catData.tema);
        }

        const prodData = await productoService.getAll(catData.id);
        setProductos(prodData.filter(p => p.activo));
      } catch (err: any) {
        console.error('Error loading catalog:', err);
        setError('No pudimos encontrar el catálogo solicitado.');
      } finally {
        setLoading(false);
      }
    };

    loadData();

    // Clean up theme when leaving
    return () => resetTheme();
  }, [slug]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <Loader2 className="animate-spin text-blue-500 mb-4" size={40} />
        <p className="text-neutral-500 font-medium">Cargando catálogo...</p>
      </div>
    );
  }

  if (error || !catalogo) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
        <AlertCircle className="text-red-500 mb-4" size={48} />
        <h2 className="text-2xl font-bold mb-2">Oops!</h2>
        <p className="text-neutral-600 mb-6">{error}</p>
        <button 
          onClick={() => window.location.href = '/'}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium"
        >
          Volver al inicio
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen transition-colors duration-500">
      {/* Header / Hero Section */}
      <header className="py-12 px-4 shadow-sm border-b">
        <div className="max-w-6xl mx-auto flex flex-col items-center text-center">
          {catalogo.logo_url && (
            <img 
              src={catalogo.logo_url} 
              alt={catalogo.nombre} 
              className="h-20 w-auto mb-6 object-contain"
            />
          )}
          <h1 className="text-4xl font-extrabold mb-4" style={{ color: 'var(--color-primario)' }}>
            {catalogo.nombre}
          </h1>
          {catalogo.descripcion && (
            <p className="text-lg max-w-2xl opacity-80 leading-relaxed">
              {catalogo.descripcion}
            </p>
          )}
        </div>
      </header>

      {/* Products Grid */}
      <main className="max-w-7xl mx-auto py-16 px-4 md:px-8">
        <div className="flex items-center gap-3 mb-10 border-l-4 pl-4" style={{ borderColor: 'var(--color-primario)' }}>
          <ShoppingBag size={24} style={{ color: 'var(--color-primario)' }} />
          <h2 className="text-2xl font-bold uppercase tracking-wider">Nuestra Colección</h2>
        </div>

        {productos.length === 0 ? (
          <div className="text-center py-20 bg-neutral-50 rounded-3xl border-2 border-dashed">
            <p className="text-neutral-400 italic">No hay productos disponibles por ahora.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {productos.map((producto) => (
              <div 
                key={producto.id} 
                className="group bg-white rounded-3xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 relative"
              >
                {/* Product Image */}
                <div className="aspect-square w-full overflow-hidden bg-neutral-100">
                  {producto.fotos && producto.fotos.length > 0 ? (
                    <img 
                      src={producto.fotos.find(f => f.es_principal)?.url || producto.fotos[0].url} 
                      alt={producto.nombre} 
                      className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-neutral-300">
                      <ShoppingBag size={48} />
                    </div>
                  )}
                </div>

                {/* Product Info */}
                <div className="p-6">
                  <h3 className="text-lg font-bold mb-2 group-hover:text-[var(--color-primario)] transition-colors">
                    {producto.nombre}
                  </h3>
                  <p className="text-sm text-neutral-500 mb-4 line-clamp-2 min-h-[2.5rem]">
                    {producto.descripcion}
                  </p>
                  
                  <div className="flex items-center justify-between mt-auto">
                    <span className="text-2xl font-black" style={{ color: 'var(--color-primario)' }}>
                      ${producto.precio.toLocaleString()}
                    </span>
                    <button 
                      className="p-3 rounded-2xl bg-neutral-900 text-white hover:opacity-90 transition-opacity active:scale-95"
                      style={{ backgroundColor: 'var(--color-primario)' }}
                      aria-label="Contactar por este producto"
                    >
                      <ShoppingBag size={20} />
                    </button>
                  </div>
                </div>

                {/* Stock Indicator */}
                {producto.stock <= 5 && producto.stock > 0 && (
                  <div className="absolute top-4 right-4 bg-orange-500 text-white text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-tighter">
                    Últimas unidades
                  </div>
                )}
                {producto.stock === 0 && (
                  <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex items-center justify-center z-10">
                    <span className="bg-neutral-900 text-white px-4 py-2 rounded-xl font-bold uppercase tracking-widest text-xs">
                      Agotado
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="py-12 border-t opacity-50 text-center text-sm">
        <p>© 2026 {catalogo.nombre}. Desarrollado con Catálogo Pro.</p>
      </footer>
    </div>
  );
};

export default CatalogoPublico;
