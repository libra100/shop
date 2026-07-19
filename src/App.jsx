import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ProductsList from './ProductsList';
import CartOverlay from './CartOverlay';
import { CartProvider } from './context/CartContext';
import Login from './Login';
import AdminDashboard from './AdminDashboard';
import ProtectedRoute from './ProtectedRoute';

// Home Component to keep the existing UI intact
function StoreFront() {
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <div className="relative bg-[#0a0a0c] min-h-screen text-[#e5e1e4]">
      <ProductsList onOpenCart={() => setIsCartOpen(true)} />
      <CartOverlay isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </div>
  );
}

function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<StoreFront />} />
          <Route path="/login" element={<Login />} />
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </BrowserRouter>
    </CartProvider>
  );
}

export default App;
