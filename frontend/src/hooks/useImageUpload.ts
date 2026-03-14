import { useState } from 'react';
import { productoService, FotoProducto } from '@/services/producto.service';

export const useImageUpload = () => {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const uploadImage = async (productoId: number, file: File, esPrincipal = false): Promise<FotoProducto | null> => {
    setIsUploading(true);
    setError(null);

    try {
      // Basic validation
      const MAX_SIZE = 5 * 1024 * 1024; // 5MB
      if (file.size > MAX_SIZE) {
        throw new Error('La imagen es demasiado grande (máximo 5MB)');
      }

      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        throw new Error('Formato no soportado (usa JPG, PNG o WebP)');
      }

      const photo = await productoService.uploadFoto(productoId, file, esPrincipal);
      return photo;
    } catch (err: any) {
      setError(err.message || 'Error al subir la imagen');
      return null;
    } finally {
      setIsUploading(false);
    }
  };

  return {
    uploadImage,
    isUploading,
    error,
    setError
  };
};
