import { api } from './api';

export interface TemaConfig {
  color_primario: string;
  color_secundario: string;
  color_fondo: string;
  color_texto: string;
  fuente: string;
  border_radius?: string;
}

export interface Catalogo {
  id: number;
  usuario_id: number;
  nombre: string;
  slug: string;
  descripcion: string | null;
  tema: TemaConfig | null;
  logo_url: string | null;
  activo: boolean;
  created_at: string;
  updated_at: string;
}

export interface CatalogoUpdate {
  nombre?: string;
  slug?: string;
  descripcion?: string | null;
  tema?: Partial<TemaConfig>;
  logo_url?: string | null;
  activo?: boolean;
}

export const catalogoService = {
  /** Get the catalog of the current authenticated user */
  getMio: () => api.get<Catalogo>('/api/catalogos/mio'),

  /** Get a public catalog by its slug */
  getPublico: (slug: string) => api.get<Catalogo>(`/api/catalogos/${slug}`, false),

  /** Update catalog information */
  update: (id: number, data: CatalogoUpdate) => 
    api.patch<Catalogo>(`/api/catalogos/${id}`, data),

  /** Update only the catalog visual theme */
  updateTema: (id: number, tema: TemaConfig) => 
    api.patch<Catalogo>(`/api/catalogos/${id}/tema`, tema),
};
