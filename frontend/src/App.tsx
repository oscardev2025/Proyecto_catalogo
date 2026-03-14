import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import PrivateRoute from '@/components/PrivateRoute';
import Login from '@/pages/Login';
import CatalogoPublico from '@/pages/CatalogoPublico';
import Dashboard from '@/pages/admin/Dashboard';
import Productos from '@/pages/admin/Productos';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rutas Públicas */}
        <Route path="/login" element={<Login />} />
        <Route path="/catalogo/:slug" element={<CatalogoPublico />} />

        {/* Rutas Protegidas */}
        <Route 
          path="/admin" 
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          } 
        />
        <Route 
          path="/admin/productos" 
          element={
            <PrivateRoute>
              <Productos />
            </PrivateRoute>
          } 
        />

        {/* Redirección por defecto */}
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
