import React, { useState } from 'react';
import { useCart } from './context/CartContext';
import { functions } from './firebase';
import { httpsCallable } from 'firebase/functions';

export default function CartOverlay({ isOpen, onClose }) {
  const { cartItems, updateQuantity, removeFromCart, totalAmount } = useCart();
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  if (!isOpen) return null;

  const tax = totalAmount * 0.08;
  const finalTotal = totalAmount + tax;

  const handleCheckout = async () => {
    setIsCheckingOut(true);
    try {
      const createCheckoutSession = httpsCallable(functions, 'createCheckoutSession');
      
      // Map cartItems to Stripe's expected lineItems format
      const lineItems = cartItems.map(item => ({
        price_data: {
          currency: 'twd',
          product_data: {
            name: item.name,
            images: [item.imageUrl],
          },
          unit_amount: Math.round(item.price * 100), // Stripe expects amounts in cents/smallest currency unit
        },
        quantity: item.number,
      }));

      const response = await createCheckoutSession({
        lineItems,
        successUrl: window.location.origin + '/?checkout=success',
        cancelUrl: window.location.origin + '/?checkout=canceled',
      });

      if (response.data && response.data.url) {
        window.location.href = response.data.url; // Redirect to Stripe Checkout
      } else {
        alert("結帳發生錯誤，請稍後再試！");
        setIsCheckingOut(false);
      }
    } catch (error) {
      console.error("Checkout error:", error);
      alert("結帳服務目前無法使用: " + error.message);
      setIsCheckingOut(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm cursor-pointer" 
        onClick={onClose}
      ></div>
      {/* Drawer Panel */}
      <aside className="relative w-full max-w-[400px] h-full bg-surface-container-lowest backdrop-blur-[30px] border-l border-white/25 noise-bg flex flex-col shadow-2xl animate-fade-in-up cursor-auto">
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex justify-between items-center">
          <h2 className="font-headline-md text-headline-md text-primary">Your Cart</h2>
          <button 
            onClick={onClose}
            className="material-symbols-outlined text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
          >
            close
          </button>
        </div>
        {/* Cart Items */}
        <div className="flex-grow overflow-y-auto p-6 flex flex-col gap-6">
          {cartItems.length === 0 ? (
            <div className="text-center text-on-surface-variant py-10">Your cart is empty.</div>
          ) : (
            cartItems.map((item) => (
              <div key={item.id} className="flex gap-4 items-center animate-fade-in-up">
                <div className="w-20 h-20 rounded-lg overflow-hidden bg-surface-container-high">
                  <img alt={item.name} className="w-full h-full object-cover" src={item.imageUrl} />
                </div>
                <div className="flex-grow">
                  <h4 className="font-bold text-primary">{item.name}</h4>
                  <p className="text-primary-fixed-dim text-sm">${item.price.toLocaleString()}</p>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center border border-white/10 rounded-lg px-2 py-1 gap-3">
                      <button 
                        className="text-on-surface-variant hover:text-primary cursor-pointer w-4"
                        onClick={() => updateQuantity(item.id, -1)}
                      >-</button>
                      <span className="text-sm w-4 text-center">{item.number}</span>
                      <button 
                        className="text-on-surface-variant hover:text-primary cursor-pointer w-4"
                        onClick={() => updateQuantity(item.id, 1)}
                      >+</button>
                    </div>
                    <button 
                      className="material-symbols-outlined text-sm text-on-surface-variant hover:text-error transition-colors cursor-pointer"
                      onClick={() => removeFromCart(item.id)}
                    >delete</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        {/* Order Summary */}
        <div className="p-6 bg-white/5 border-t border-white/10 flex flex-col gap-4">
          <div className="flex justify-between text-on-surface-variant">
            <span>Subtotal</span>
            <span>${totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>
          <div className="flex justify-between text-on-surface-variant">
            <span>Tax (8%)</span>
            <span>${tax.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>
          <div className="flex justify-between font-bold text-primary text-lg">
            <span>Total</span>
            <span>${finalTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>
          <button 
            onClick={handleCheckout}
            disabled={cartItems.length === 0 || isCheckingOut}
            className={`w-full py-4 rounded-lg font-bold transition-all duration-200 flex justify-center items-center gap-2 ${
              cartItems.length === 0 
                ? 'bg-surface-container-high text-on-surface-variant cursor-not-allowed' 
                : 'bg-primary-container/20 border border-primary-container/50 text-primary-fixed neon-glow shadow-[0_0_10px_rgba(0,243,255,0.5)] cursor-pointer hover:bg-primary-container/40'
            }`}
          >
            {isCheckingOut ? (
              <span className="material-symbols-outlined animate-spin">refresh</span>
            ) : (
              'Proceed to Checkout'
            )}
          </button>
        </div>
      </aside>
    </div>
  );
}
