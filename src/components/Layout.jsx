import React, { useState } from 'react';
import { ShoppingCart, Menu, X, Phone, MapPin, ChevronRight, Minus, Plus, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';

const Layout = ({ children }) => {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { cartItems, updateQuantity, removeFromCart, totalAmount, clearCart } = useCart();
  
  const totalItems = cartItems.reduce((acc, item) => acc + item.number, 0);

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Tradition motifs - background clouds */}
      <div className="cloud-motif top-10 left-10 w-64 h-32 bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')] opacity-20 rotate-12"></div>
      <div className="cloud-motif bottom-20 right-10 w-80 h-40 bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')] opacity-20 -rotate-12"></div>
      
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[rgba(139,0,0,0.95)] text-white py-4 px-6 shadow-lg border-b-2 border-[#B8860B]">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tighter serif">萬鑫堂</h1>
            <div className="hidden md:block h-8 w-px bg-white/30 mx-2"></div>
            <p className="hidden md:block text-sm opacity-80 font-light tracking-widest">精緻紙紮精品</p>
          </div>
          
          <button 
            onClick={() => setIsCartOpen(true)}
            className="flex items-center gap-2 bg-white/10 hover:bg-white/20 transition-all rounded-full px-4 py-2 relative"
          >
            <ShoppingCart size={20} />
            <span className="text-sm font-medium">購物車</span>
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#B8860B] text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-[#8B0000]">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow container mx-auto px-4 py-8 relative z-10">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-[#1A1A1A] text-[#FCF9F2]/70 py-12 px-6 border-t-4 border-[#B8860B]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
          <div>
            <h3 className="text-[#FCF9F2] text-2xl font-bold mb-6 serif">萬鑫堂</h3>
            <p className="mb-4">傳承傳統文化，提供最精緻的紙紮用品與禮儀服務。我們用心製作每一件產品，寄託您最誠摯的思念。</p>
          </div>
          <div>
            <h4 className="text-[#B8860B] font-bold mb-6 serif text-lg">聯絡資訊</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <Phone size={18} className="mt-1 flex-shrink-0" />
                <span>專業諮詢專線：(02) XXXX-XXXX</span>
              </li>
              <li className="flex items-start gap-3">
                <MapPin size={18} className="mt-1 flex-shrink-0" />
                <span>展示中心地址：台灣台北市某區某路某號</span>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-[#B8860B] font-bold mb-6 serif text-lg">營業時間</h4>
            <p>週一至週五：09:00 - 18:00</p>
            <p>例假日：敬請預約</p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-white/10 text-center text-xs">
          © 2026 萬鑫堂精緻紙紮業 版權所有
        </div>
      </footer>

      {/* Cart Drawer Overlay */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="fixed inset-0 bg-black/60 z-50 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-md z-[60] cart-drawer flex flex-col"
            >
              <div className="p-6 border-b border-[#B8860B]/30 flex justify-between items-center">
                <h2 className="text-xl font-bold flex items-center gap-3 serif text-[#8B0000]">
                  <ShoppingCart /> 已選清單
                </h2>
                <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-[#8B0000]/10 rounded-full transition-colors text-[#8B0000]">
                  <X size={24} />
                </button>
              </div>

              <div className="flex-grow overflow-y-auto p-4 space-y-4">
                {cartItems.length === 0 ? (
                  <div className="text-center py-20 opacity-50 space-y-4">
                    <p className="text-lg">您的清單目前是空的</p>
                    <button 
                      onClick={() => setIsCartOpen(false)}
                      className="text-[#8B0000] border-b border-[#8B0000]"
                    >
                      馬上去逛逛
                    </button>
                  </div>
                ) : (
                  cartItems.map((item) => (
                    <div key={item.id} className="flex gap-4 bg-white p-3 border border-[#B8860B]/10 rounded shadow-sm">
                      <div className="w-20 h-20 bg-gray-100 rounded overflow-hidden flex-shrink-0">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-grow">
                        <h4 className="font-bold text-sm mb-1 serif">{item.name}</h4>
                        <p className="text-[#8B0000] font-bold text-sm mb-2">建議售價: ${item.price}</p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 border border-black/10 rounded overflow-hidden">
                            <button onClick={() => updateQuantity(item.id, -1)} className="p-1 hover:bg-gray-100"><Minus size={14} /></button>
                            <span className="text-xs min-w-[20px] text-center font-bold">{item.number}</span>
                            <button onClick={() => updateQuantity(item.id, 1)} className="p-1 hover:bg-gray-100"><Plus size={14} /></button>
                          </div>
                          <button onClick={() => removeFromCart(item.id)} className="text-red-500 hover:text-red-700 transition-colors">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {cartItems.length > 0 && (
                <div className="p-6 border-t-2 border-[#B8860B] bg-white/50 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">合計金額</span>
                    <span className="text-2xl font-bold text-[#8B0000] serif">${totalAmount}</span>
                  </div>
                  <button className="w-full btn-primary py-4 text-lg">
                    立即預訂 / 諮詢
                  </button>
                  <button 
                    onClick={clearCart}
                    className="w-full text-center text-xs opacity-50 hover:opacity-100 transition-opacity"
                  >
                    清空所有品項
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Layout;
