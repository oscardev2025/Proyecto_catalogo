import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { productoService, Producto, ProductoCreate, ProductoUpdate } from '@/services/producto.service';
import { catalogoService } from '@/services/catalogo.service';
import { useImageUpload } from '@/hooks/useImageUpload';
import { 
  Package, 
  Plus, 
  Search, 
  Trash2, 
  Edit3, 
  Image as ImageIcon, 
  MoreHorizontal,
  ChevronLeft,
  Loader2,
  X,
  Check,
  AlertCircle,
  Upload
} from 'lucide-react';

const Productos: React.FC = () => {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);
  const [catalogoId, setCatalogoId] = useState<number | null>(null);
  
  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Producto | null>(null);
  
  // Form state
  const [formData, setFormData] = useState<Partial<ProductoCreate>>({
    nombre: '',
    descripcion: '',
    precio: 0,
    stock: 0
  });

  const { uploadImage, isUploading, error: uploadError } = useImageUpload();

  useEffect(() => {
    const init = async () => {
      try {
        const cat = await catalogoService.getMio();
        setCatalogoId(cat.id);
        const prods = await productoService.getAll(cat.id);
        setProductos(prods);
      } catch (err) {
        console.error('Failed to load products:', err);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const handleOpenCreate = () => {
    setSelectedProduct(null);
    setFormData({ nombre: '', descripcion: '', precio: 0, stock: 0 });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (prod: Producto) => {
    setSelectedProduct(prod);
    setFormData({
      nombre: prod.nombre,
      descripcion: prod.descripcion || '',
      precio: prod.precio,
      stock: prod.stock
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catalogoId) return;

    try {
      if (selectedProduct) {
        const updated = await productoService.update(selectedProduct.id, formData as ProductoUpdate);
        setProductos(productos.map(p => p.id === updated.id ? updated : p));
      } else {
        const created = await productoService.create({ ...formData, catalogo_id: catalogoId } as ProductoCreate);
        setProductos([created, ...productos]);
      }
      setIsModalOpen(false);
    } catch (err) {
      alert('Error al guardar el producto');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar este producto?')) return;
    try {
      await productoService.delete(id);
      setProductos(productos.filter(p => p.id !== id));
    } catch (err) {
      alert('Error al eliminar');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedProduct) return;

    const newPhoto = await uploadImage(selectedProduct.id, file, true);
    if (newPhoto) {
      // Update local state to show the new image
      setProductos(productos.map(p => {
        if (p.id === selectedProduct.id) {
          return { ...p, fotos: [newPhoto, ...(p.fotos || [])] };
        }
        return p;
      }));
      setIsPhotoModalOpen(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0a0a]">
        <Loader2 className="animate-spin text-blue-500" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white p-8 font-['Inter']">
      {/* Header */}
      <header className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <Link to="/admin" className="flex items-center gap-2 text-neutral-500 hover:text-white transition-colors mb-4 text-sm">
            <ChevronLeft size={16} /> Volver al Dashboard
          </Link>
          <h1 className="text-4xl font-bold tracking-tight">Gestión de Productos</h1>
          <p className="text-neutral-500 mt-1">Administra tu inventario y catálogo de productos</p>
        </div>

        <button 
          onClick={handleOpenCreate}
          className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-blue-900/40"
        >
          <Plus size={20} /> Nuevo Producto
        </button>
      </header>

      {/* Grid Content */}
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {productos.map((prod) => (
            <div key={prod.id} className="group bg-neutral-900/40 border border-white/5 rounded-3xl overflow-hidden hover:border-white/10 transition-all flex flex-col">
              {/* Image Section */}
              <div className="aspect-square relative bg-neutral-800 overflow-hidden">
                {prod.fotos && prod.fotos.length > 0 ? (
                  <img 
                    src={prod.fotos.find(f => f.es_principal)?.url || prod.fotos[0].url} 
                    alt={prod.nombre} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-neutral-600">
                    <ImageIcon size={48} />
                  </div>
                )}
                
                {/* Actions overlay */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button 
                    onClick={() => { setSelectedProduct(prod); setIsPhotoModalOpen(true); }}
                    className="p-3 bg-white/10 backdrop-blur-md rounded-xl hover:bg-white/20 transition-colors"
                  >
                    <Upload size={20} />
                  </button>
                  <button 
                    onClick={() => handleOpenEdit(prod)}
                    className="p-3 bg-white/10 backdrop-blur-md rounded-xl hover:bg-white/20 transition-colors"
                  >
                    <Edit3 size={20} />
                  </button>
                  <button 
                    onClick={() => handleDelete(prod.id)}
                    className="p-3 bg-red-500/20 backdrop-blur-md rounded-xl hover:bg-red-500/40 text-red-400 transition-colors"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>

                <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold">
                  Stock: {prod.stock}
                </div>
              </div>

              {/* Info Section */}
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-lg truncate pr-2">{prod.nombre}</h3>
                  <span className="text-xl font-black text-blue-400">${prod.precio}</span>
                </div>
                <p className="text-neutral-500 text-sm line-clamp-2 mb-4 flex-1">
                  {prod.descripcion || 'Sin descripción'}
                </p>
                <div className="flex items-center gap-2 text-[10px] uppercase font-bold tracking-widest text-neutral-600">
                  <div className={`w-2 h-2 rounded-full ${prod.activo ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-neutral-700'}`}></div>
                  {prod.activo ? 'Publicado' : 'Borrador'}
                </div>
              </div>
            </div>
          ))}

          {productos.length === 0 && (
            <div className="col-span-full py-20 bg-neutral-900/20 border-2 border-dashed border-white/5 rounded-[2.5rem] flex flex-col items-center justify-center opacity-50">
              <Package size={64} className="mb-4 text-neutral-700" />
              <p className="text-xl">No tienes productos todavía</p>
              <button onClick={handleOpenCreate} className="mt-4 text-blue-500 font-bold hover:underline">Crea tu primer producto</button>
            </div>
          )}
        </div>
      </div>

      {/* CRUD Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-neutral-900 border border-white/10 w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl animate-in fade-in zoom-in-95">
            <div className="p-8 border-b border-white/5 flex justify-between items-center">
              <h2 className="text-2xl font-bold">{selectedProduct ? 'Editar Producto' : 'Nuevo Producto'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-neutral-500 hover:text-white transition-colors">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="p-8 space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-neutral-500">Nombre</label>
                  <input 
                    type="text" 
                    value={formData.nombre}
                    onChange={e => setFormData({ ...formData, nombre: e.target.value })}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500/40 outline-none"
                    placeholder="Ej. Hamburguesa Doble"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-neutral-500">Descripción</label>
                  <textarea 
                    value={formData.descripcion || ''}
                    onChange={e => setFormData({ ...formData, descripcion: e.target.value })}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500/40 outline-none h-24 resize-none"
                    placeholder="Describe tu producto..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-neutral-500">Precio</label>
                    <input 
                      type="number" 
                      value={formData.precio}
                      onChange={e => setFormData({ ...formData, precio: Number(e.target.value) })}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500/40 outline-none"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-neutral-500">Stock</label>
                    <input 
                      type="number" 
                      value={formData.stock}
                      onChange={e => setFormData({ ...formData, stock: Number(e.target.value) })}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500/40 outline-none"
                      required
                    />
                  </div>
                </div>
              </div>
              
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-6 py-4 rounded-2xl bg-white/5 font-bold hover:bg-white/10 transition-all">Cancelar</button>
                <button type="submit" className="flex-1 px-6 py-4 rounded-2xl bg-blue-600 font-bold hover:bg-blue-500 transition-all flex items-center justify-center gap-2">
                  <Check size={20} /> Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Photo Upload Modal */}
      {isPhotoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
          <div className="bg-neutral-900 border border-white/10 w-full max-w-md rounded-[2.5rem] p-10 text-center animate-in fade-in zoom-in-95">
             <div className="w-20 h-20 bg-blue-500/10 text-blue-500 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <Upload size={32} />
             </div>
             <h2 className="text-2xl font-bold mb-2">Subir Foto</h2>
             <p className="text-neutral-500 mb-8 text-sm">Sube una imagen atractiva de tu producto (JPG, PNG, WebP). Máximo 5MB.</p>
             
             {isUploading ? (
               <div className="py-8 flex flex-col items-center">
                  <Loader2 className="animate-spin text-blue-500 mb-4" size={32} />
                  <p className="text-sm font-medium">Subiendo archivo...</p>
               </div>
             ) : (
               <div className="space-y-4">
                  <label className="block w-full px-6 py-4 bg-blue-600 rounded-2xl font-bold cursor-pointer hover:bg-blue-500 transition-all shadow-lg shadow-blue-900/20 active:scale-[0.98]">
                    Seleccionar Archivo
                    <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                  </label>
                  <button onClick={() => setIsPhotoModalOpen(false)} className="w-full px-6 py-4 bg-white/5 rounded-2xl font-bold hover:bg-white/10 transition-all">Cancelar</button>
               </div>
             )}

             {uploadError && (
               <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-xs flex items-center gap-3">
                  <AlertCircle size={16} /> {uploadError}
               </div>
             )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Productos;
