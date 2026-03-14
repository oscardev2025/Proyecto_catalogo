import React, { useState, useEffect } from 'react';
import { catalogoService, TemaConfig } from '@/services/catalogo.service';
import { useThemeContext } from '@/hooks/useThemeContext';
import { 
  Palette, 
  Save, 
  RotateCcw, 
  Type, 
  Check, 
  Loader2, 
  Smartphone,
  Monitor
} from 'lucide-react';

const GOOGLE_FONTS = [
  'Inter',
  'Roboto',
  'Poppins',
  'Montserrat',
  'Playfair Display',
  'Outfit',
  'Lora',
  'Work Sans',
  'Plus Jakarta Sans'
];

interface ThemeEditorProps {
  onSaveSuccess?: () => void;
}

const ThemeEditor: React.FC<ThemeEditorProps> = ({ onSaveSuccess }) => {
  const { currentTheme, setTheme, resetTheme } = useThemeContext();
  const [localTheme, setLocalTheme] = useState<TemaConfig>(currentTheme);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Update real-time preview whenever local state changes
  useEffect(() => {
    setTheme(localTheme);
  }, [localTheme, setTheme]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await catalogoService.updateTema(localTheme);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      if (onSaveSuccess) onSaveSuccess();
    } catch (err) {
      console.error('Error saving theme:', err);
      alert('Error al guardar el tema');
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    if (confirm('¿Restablecer tema por defecto?')) {
      resetTheme();
      // We don't need to manually update localTheme because the resetting usually triggers a re-render 
      // where we should ideally sync back, but for better UX we just set it here.
    }
  };

  const updateProp = (prop: keyof TemaConfig, value: string) => {
    setLocalTheme(prev => ({ ...prev, [prop]: value }));
  };

  return (
    <div className="flex flex-col h-full bg-[#0d0d0d] font-['Inter'] text-white">
      <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-600/10 text-blue-500 rounded-2xl flex items-center justify-center">
              <Palette size={24} />
            </div>
            <div>
               <h2 className="text-2xl font-bold">Personalizar Diseño</h2>
               <p className="text-neutral-500 text-sm">Ajusta los colores y tipografía de tu catálogo</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
             <button 
              onClick={handleReset}
              className="p-3 text-neutral-500 hover:text-white transition-colors hover:bg-white/5 rounded-xl"
              title="Restablecer valores"
             >
               <RotateCcw size={20} />
             </button>
             <button 
              onClick={handleSave}
              disabled={isSaving}
              className={`
                px-6 py-3 rounded-2xl font-bold flex items-center gap-2 transition-all active:scale-95
                ${saved ? 'bg-emerald-600' : 'bg-blue-600 hover:bg-blue-500'}
                ${isSaving ? 'opacity-70 cursor-not-allowed' : ''}
              `}
             >
               {isSaving ? <Loader2 size={20} className="animate-spin" /> : saved ? <Check size={20} /> : <Save size={20} />}
               {saved ? 'Cambios Guardados' : 'Guardar Diseño'}
             </button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
          {/* Controls */}
          <div className="space-y-8">
            {/* Color Palette */}
            <section className="bg-neutral-900/50 border border-white/5 rounded-3xl p-8">
              <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-500 mb-8 flex items-center gap-2">
                <Palette size={14} /> Paleta de Colores
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="space-y-3">
                   <label className="text-sm font-medium text-neutral-400">Color Primario</label>
                   <div className="flex items-center gap-4 bg-black/40 p-3 rounded-2xl border border-white/5 hover:border-white/10 transition-colors">
                      <div className="relative w-12 h-12 rounded-xl overflow-hidden shadow-inner cursor-pointer border border-white/10">
                        <input 
                          type="color" 
                          value={localTheme.color_primario}
                          onChange={e => updateProp('color_primario', e.target.value)}
                          className="absolute inset-0 w-full h-full scale-[2] cursor-pointer"
                        />
                      </div>
                      <input 
                        type="text" 
                        value={localTheme.color_primario}
                        onChange={e => updateProp('color_primario', e.target.value)}
                        className="bg-transparent text-sm font-mono w-24 outline-none uppercase tracking-wider"
                      />
                   </div>
                 </div>

                 <div className="space-y-3">
                   <label className="text-sm font-medium text-neutral-400">Color Secundario</label>
                   <div className="flex items-center gap-4 bg-black/40 p-3 rounded-2xl border border-white/5 hover:border-white/10 transition-colors">
                      <div className="relative w-12 h-12 rounded-xl overflow-hidden shadow-inner cursor-pointer border border-white/10">
                        <input 
                          type="color" 
                          value={localTheme.color_secundario}
                          onChange={e => updateProp('color_secundario', e.target.value)}
                          className="absolute inset-0 w-full h-full scale-[2] cursor-pointer"
                        />
                      </div>
                      <input 
                        type="text" 
                        value={localTheme.color_secundario}
                        onChange={e => updateProp('color_secundario', e.target.value)}
                        className="bg-transparent text-sm font-mono w-24 outline-none uppercase tracking-wider"
                      />
                   </div>
                 </div>

                 <div className="space-y-3">
                   <label className="text-sm font-medium text-neutral-400">Fondo de Página</label>
                   <div className="flex items-center gap-4 bg-black/40 p-3 rounded-2xl border border-white/5 hover:border-white/10 transition-colors">
                      <div className="relative w-12 h-12 rounded-xl overflow-hidden shadow-inner cursor-pointer border border-white/10">
                        <input 
                          type="color" 
                          value={localTheme.color_fondo}
                          onChange={e => updateProp('color_fondo', e.target.value)}
                          className="absolute inset-0 w-full h-full scale-[2] cursor-pointer"
                        />
                      </div>
                      <input 
                        type="text" 
                        value={localTheme.color_fondo}
                        onChange={e => updateProp('color_fondo', e.target.value)}
                        className="bg-transparent text-sm font-mono w-24 outline-none uppercase tracking-wider"
                      />
                   </div>
                 </div>

                 <div className="space-y-3">
                   <label className="text-sm font-medium text-neutral-400">Color de Texto</label>
                   <div className="flex items-center gap-4 bg-black/40 p-3 rounded-2xl border border-white/5 hover:border-white/10 transition-colors">
                      <div className="relative w-12 h-12 rounded-xl overflow-hidden shadow-inner cursor-pointer border border-white/10">
                        <input 
                          type="color" 
                          value={localTheme.color_texto}
                          onChange={e => updateProp('color_texto', e.target.value)}
                          className="absolute inset-0 w-full h-full scale-[2] cursor-pointer"
                        />
                      </div>
                      <input 
                        type="text" 
                        value={localTheme.color_texto}
                        onChange={e => updateProp('color_texto', e.target.value)}
                        className="bg-transparent text-sm font-mono w-24 outline-none uppercase tracking-wider"
                      />
                   </div>
                 </div>
              </div>
            </section>

            {/* Typography */}
            <section className="bg-neutral-900/50 border border-white/5 rounded-3xl p-8">
              <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-500 mb-8 flex items-center gap-2">
                <Type size={14} /> Tipografía y Estilo
              </h3>
              <div className="space-y-8">
                <div className="space-y-4">
                  <label className="text-sm font-medium text-neutral-400">Seleccionar Fuente</label>
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                    {GOOGLE_FONTS.map(font => (
                      <button 
                        key={font} 
                        onClick={() => updateProp('fuente', font)}
                        className={`
                          p-4 rounded-2xl border text-sm transition-all text-center
                          ${localTheme.fuente === font 
                            ? 'bg-blue-600/10 border-blue-600 text-blue-400 font-bold' 
                            : 'bg-black/20 border-white/5 text-neutral-500 hover:border-white/20'}
                        `}
                        style={{ fontFamily: font }}
                      >
                        {font}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-white/5">
                   <div className="flex justify-between items-center mb-2">
                    <label className="text-sm font-medium text-neutral-400">Bordes Redondeados</label>
                    <span className="text-xs font-mono text-blue-500 bg-blue-500/10 px-2 py-1 rounded-md">{localTheme.border_radius}</span>
                   </div>
                   <input 
                    type="range" 
                    min="0" 
                    max="2.5" 
                    step="0.1"
                    value={parseFloat(localTheme.border_radius || '1')}
                    onChange={e => updateProp('border_radius', `${e.target.value}rem`)}
                    className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-blue-600"
                   />
                   <div className="flex justify-between text-[10px] text-neutral-600 font-bold uppercase tracking-tighter">
                     <span>Cuadrante</span>
                     <span>Redondeado</span>
                     <span>Cápsula</span>
                   </div>
                </div>
              </div>
            </section>
          </div>

          {/* Preview Panel */}
          <div className="sticky top-20">
             <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-neutral-500 px-4 mb-6">
                <span className="flex items-center gap-2">
                  <Monitor size={14} /> Vista Previa
                </span>
                <div className="flex items-center gap-4 bg-neutral-900 border border-white/5 p-1 rounded-full">
                  <button className="p-2 bg-white/5 rounded-full text-blue-500"><Monitor size={16} /></button>
                  <button className="p-2 hover:bg-white/5 rounded-full"><Smartphone size={16} /></button>
                </div>
             </div>
             
             {/* Device Mockup */}
             <div className="relative max-w-md mx-auto aspect-[9/16] rounded-[3.5rem] p-3 bg-neutral-900 border-[8px] border-neutral-800 shadow-[0_0_100px_rgba(0,0,0,0.5)] overflow-hidden scale-[0.85] origin-top">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/3 h-6 bg-neutral-800 rounded-b-3xl z-20"></div>
                
                <div className="h-full rounded-[2.5rem] overflow-hidden flex flex-col" style={{ backgroundColor: localTheme.color_fondo }}>
                    {/* Catalog Mockup Header */}
                    <div className="h-20 flex items-center justify-between px-8 border-b transition-colors duration-500" style={{ backgroundColor: localTheme.color_fondo, borderColor: `${localTheme.color_texto}10` }}>
                       <div className="w-10 h-10 rounded-xl shadow-lg transition-all duration-500" style={{ backgroundColor: localTheme.color_primario, borderRadius: localTheme.border_radius }}></div>
                       <div className="flex gap-4">
                         <div className="w-16 h-2 rounded-full opacity-10" style={{ backgroundColor: localTheme.color_texto }}></div>
                         <div className="w-16 h-2 rounded-full opacity-10" style={{ backgroundColor: localTheme.color_texto }}></div>
                       </div>
                    </div>

                    {/* Content Mockup */}
                    <div className="flex-1 p-8 space-y-8 overflow-y-auto">
                       <div className="space-y-4">
                          <div className="h-6 w-32 rounded-full px-4 flex items-center text-[10px] font-bold uppercase tracking-widest transition-all duration-500" style={{ backgroundColor: `${localTheme.color_primario}15`, color: localTheme.color_primario, borderRadius: localTheme.border_radius }}>
                             Sabor Premium
                          </div>
                          <h1 className="text-4xl font-black leading-tight transition-all duration-500" style={{ fontFamily: localTheme.fuente, color: localTheme.color_texto }}>Digital Menu Experience</h1>
                          <p className="text-sm opacity-60 leading-relaxed transition-all duration-500" style={{ color: localTheme.color_texto }}>Prueba la combinación perfecta entre diseño y funcionalidad.</p>
                       </div>

                       <div className="grid grid-cols-1 gap-6">
                         {[1, 2].map(i => (
                           <div key={i} className="p-4 border transition-all duration-500 flex gap-4 bg-white/5" style={{ borderRadius: localTheme.border_radius, borderColor: `${localTheme.color_texto}10` }}>
                              <div className="w-24 h-24 bg-neutral-100 rounded-xl flex-shrink-0"></div>
                              <div className="flex-1 py-2 space-y-3">
                                <div className="h-2 w-full bg-neutral-100 rounded-full opacity-40"></div>
                                <div className="h-2 w-2/3 bg-neutral-100 rounded-full opacity-40"></div>
                                <div className="h-4 w-12 rounded-full transition-all duration-500" style={{ backgroundColor: localTheme.color_primario }}></div>
                              </div>
                           </div>
                         ))}
                       </div>
                    </div>

                    {/* Button Mockup */}
                    <div className="p-8 pb-12 border-t transition-colors duration-500" style={{ backgroundColor: localTheme.color_fondo, borderColor: `${localTheme.color_texto}10` }}>
                       <div className="h-14 w-full flex items-center justify-center font-bold text-white shadow-xl transition-all duration-500 active:scale-95" style={{ backgroundColor: localTheme.color_primario, borderRadius: localTheme.border_radius }}>
                          Realizar Pedido
                       </div>
                    </div>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThemeEditor;
