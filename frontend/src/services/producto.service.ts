import { api } from './api';

export interface FotoProducto {
  id: number;
  url: string;
  orden: number;
  es_principal: boolean;
  created_at: string;
  updated_at: string;
}

export interface Producto {
  id: number;
  catalogo_id: number;
  nombre: string;
  descripcion: string | null;
  precio: number;
  stock: number;
  activo: boolean;
  fotos: FotoProducto[];
  created_at: string;
  updated_at: string;
}

export interface ProductoCreate {
  catalogo_id: number;
  nombre: string;
  descripcion?: string | null;
  precio: number;
  stock?: number;
}

export interface ProductoUpdate {
  nombre?: string;
  descripcion?: string | null;
  precio?: number;
  stock?: number;
  activo?: boolean;
}

export const productoService = {
  /** List products for a specific catalog */
  getAll: (catalogoId: number) => 
    api.get<Producto[]>(`/api/productos/?catalogo_id=${catalogoId}`),

  /** Create a new product */
  create: (data: ProductoCreate) => 
    api.post<Producto>('/api/productos/', data),

  /** Update an existing product */
  update: (id: number, data: ProductoUpdate) => 
    api.patch<Producto>(`/api/productos/${id}`, data),

  /** Soft delete a product */
  delete: (id: number) => 
    api.delete(`/api/productos/${id}`),

  /** Upload a photo for a product */
  uploadFoto: (id: number, file: File, esPrincipal = false) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('es_principal', String(esPrincipal));
    return api.postForm<FotoProducto>(`/api/productos/${id}/fotos`, formData);
  },

  /** Delete a specific photo */
  deleteFoto: (productoId: number, fotoId: number) => 
    api.delete(`/api/productos/${productoId}/fotos/${fotoId}`),
};
