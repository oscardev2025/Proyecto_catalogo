import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { catalogoService, Catalogo } from '@/services/catalogo.service';
import { useAuth } from '@/hooks/useAuth';
import ThemeEditor from '@/components/ThemeEditor/ThemeEditor';
import { 
  LayoutDashboard, 
  Package, 
  Palette, 
  ExternalLink, 
  Settings, 
  User as UserIcon,
  LogOut,
  ChevronRight,
  Loader2,
  Globe,
  Eye,
  X
} from 'lucide-react';

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [catalogo, setCatalogo] = useState<Catalogo | null>(null);
  const [loading, setLoading] = useState(true);
  const [showThemeEditor, setShowThemeEditor] = useState(false);

  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        const data = await catalogoService.getMio();
        setCatalogo(data);
      } catch (error) {
        console.error('Error fetching catalog:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCatalog();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#0a0a0a]">
        <Loader2 className="animate-spin text-blue-500" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex font-['Inter']">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/5 bg-neutral-900/20 backdrop-blur-xl flex flex-col hidden md:flex">
        <div className="p-8 flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
            <LayoutDashboard size={24} />
          </div>
          <span className="font-bold text-xl tracking-tight">Admin Pro</span>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          <Link to="/admin" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-blue-600/10 text-blue-400 font-medium">
            <LayoutDashboard size={20} /> Dashboard
          </Link>
          <Link to="/admin/productos" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 text-neutral-400 hover:text-white transition-all">
            <Package size={20} /> Productos
          </Link>
          <button 
            onClick={() => setShowThemeEditor(true)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${showThemeEditor ? 'bg-blue-600/10 text-blue-400' : 'hover:bg-white/5 text-neutral-400 hover:text-white'}`}
          >
            <Palette size={20} /> Apariencia
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 text-neutral-400 hover:text-white transition-all">
            <Settings size={20} /> Configuración
          </button>
        </nav>

        <div className="p-4 border-t border-white/5 space-y-2">
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="w-8 h-8 rounded-full bg-neutral-700 flex items-center justify-center">
              <UserIcon size={16} />
            </div>
            <div className="flex flex-col truncate">
              <span className="text-sm font-medium truncate">{user?.nombre}</span>
              <span className="text-[10px] text-neutral-500 uppercase">Propietario</span>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2 rounded-xl text-red-400 hover:bg-red-400/10 transition-all font-medium"
          >
            <LogOut size={18} /> Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="h-20 border-b border-white/5 flex items-center justify-between px-8 bg-neutral-900/10 backdrop-blur-md sticky top-0 z-10">
          <h2 className="text-lg font-semibold">Resumen General</h2>
          <div className="flex items-center gap-4">
             {catalogo && (
               <Link 
                to={`/catalogo/${catalogo.slug}`} 
                target="_blank"
                className="flex items-center gap-2 bg-white/5 hover:bg-white/10 px-4 py-2 rounded-full text-sm transition-all border border-white/10"
               >
                 <Eye size={16} /> Ver Catálogo
               </Link>
             )}
          </div>
        </header>

        <div className="p-8 max-w-6xl mx-auto space-y-8">
          {/* Welcome Card */}
          <div className="relative overflow-hidden rounded-[2.5rem] p-10 bg-gradient-to-br from-blue-600 to-indigo-700 group shadow-2xl">
            <div className="absolute top-0 right-0 p-8 transform group-hover:scale-110 transition-transform duration-500 opacity-20">
              <Globe size={180} />
            </div>
            <div className="relative z-10">
              <h1 className="text-4xl font-bold mb-4 tracking-tight">Hola, {user?.nombre} 👋</h1>
              <p className="text-blue-100/80 text-lg max-w-xl mb-8 leading-relaxed">
                Tu catálogo <span className="text-white font-semibold">"{catalogo?.nombre}"</span> está activo y listo para recibir clientes. Personaliza su apariencia o añade nuevos productos.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/admin/productos" className="bg-white text-blue-600 px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-blue-50 transition-colors shadow-lg shadow-blue-900/40">
                  <Package size={20} /> Gestionar Productos
                </Link>
                <button 
                  onClick={() => setShowThemeEditor(true)}
                  className="bg-blue-500/30 text-white backdrop-blur-md px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-blue-500/40 transition-colors border border-white/10"
                >
                  <Palette size={20} /> Editar Diseño
                </button>
              </div>
            </div>
          </div>

          {/* Grid Stats / Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white/5 border border-white/10 p-6 rounded-3xl hover:bg-white/[0.07] transition-all">
               <div className="w-12 h-12 bg-emerald-500/10 text-emerald-500 rounded-2xl flex items-center justify-center mb-4">
                 <Package size={24} />
               </div>
               <h3 className="text-neutral-400 text-sm font-medium mb-1">Total Productos</h3>
               <p className="text-3xl font-bold">--</p>
               <div className="mt-4 flex items-center gap-1 text-[10px] text-emerald-500 uppercase tracking-widest font-bold">
                 Activo <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
               </div>
            </div>

            <div className="bg-white/5 border border-white/10 p-6 rounded-3xl hover:bg-white/[0.07] transition-all">
               <div className="w-12 h-12 bg-amber-500/10 text-amber-500 rounded-2xl flex items-center justify-center mb-4">
                 <Palette size={24} />
               </div>
               <h3 className="text-neutral-400 text-sm font-medium mb-1">Tema Actual</h3>
               <p className="text-xl font-bold truncate">{catalogo?.tema?.fuente || 'Inter'}</p>
               <div className="mt-4 flex items-center gap-2 text-[10px] text-neutral-500 uppercase tracking-widest font-bold">
                 Configuración personalizada
               </div>
            </div>

            <div className="bg-white/5 border border-white/10 p-6 rounded-3xl hover:bg-white/[0.07] transition-all cursor-pointer group/card" onClick={() => window.open(`/catalogo/${catalogo?.slug}`, '_blank')}>
               <div className="w-12 h-12 bg-indigo-500/10 text-indigo-500 rounded-2xl flex items-center justify-center mb-4">
                 <ExternalLink size={24} />
               </div>
               <div className="flex items-center justify-between">
                 <h3 className="text-neutral-400 text-sm font-medium mb-1">Enlace Público</h3>
                 <ChevronRight size={16} className="text-neutral-600 group-hover/card:translate-x-1 transition-transform" />
               </div>
               <p className="text-xl font-bold truncate">/{catalogo?.slug}</p>
               <div className="mt-4 text-[10px] text-blue-400 uppercase tracking-widest font-bold">
                 Click para visitar
               </div>
            </div>
          </div>

          {/* Quick Config */}
          <section className="bg-white/5 border border-white/10 rounded-3xl p-8 overflow-hidden relative">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Settings size={20} className="text-blue-500" /> 
              Configuración del Catálogo
            </h2>
            <div className="space-y-4">
               <div className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.03] border border-white/5">
                 <div>
                   <p className="font-semibold">Visibilidad del Catálogo</p>
                   <p className="text-sm text-neutral-500">Activa o oculta tu catálogo de la red.</p>
                 </div>
                 <div className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" checked={catalogo?.activo} className="sr-only peer" readOnly />
                    <div className="w-11 h-6 bg-neutral-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                 </div>
               </div>
            </div>
          </section>
        </div>

        {/* Theme Editor Overlay */}
        {showThemeEditor && (
          <div className="fixed inset-0 z-50 flex items-center justify-end">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowThemeEditor(false)}></div>
            <div className="relative w-full max-w-4xl h-full bg-[#0d0d0d] border-l border-white/10 shadow-2xl animate-in slide-in-from-right duration-500">
              <button 
                onClick={() => setShowThemeEditor(false)}
                className="absolute top-6 right-6 z-10 p-2 bg-white/5 hover:bg-white/10 rounded-full text-neutral-500 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
              <ThemeEditor onSaveSuccess={() => {
                // Optionally refresh catalog data or just keep the visual sync
              }} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
