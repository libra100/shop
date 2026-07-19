import React, { useState, useEffect } from 'react';
import { db, auth } from './firebase';
import { collection, getDocs } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { LogOut, Package, ShoppingCart, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [activeTab, setActiveTab] = useState('products');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      const querySnapshot = await getDocs(collection(db, 'products'));
      const productList = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setProducts(productList);
    };

    fetchProducts();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#131315] text-[#e5e1e4] flex font-sans">
      
      {/* Sidebar */}
      <aside className="w-64 bg-surface/50 border-r border-white/10 p-6 flex flex-col backdrop-blur-xl">
        <div className="mb-12">
          <h1 className="text-2xl font-display-lg text-primary tracking-tighter">
            ADMIN_PANEL
          </h1>
          <p className="text-xs text-muted font-mono mt-1">v1.0.0 // SYSTEM ACTIVE</p>
        </div>

        <nav className="flex-1 space-y-2">
          <button 
            onClick={() => setActiveTab('products')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === 'products' ? 'bg-primary/10 text-primary border border-primary/30' : 'text-muted hover:bg-white/5 hover:text-white'
            }`}
          >
            <Package size={20} />
            商品管理 (Products)
          </button>
          <button 
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === 'orders' ? 'bg-primary/10 text-primary border border-primary/30' : 'text-muted hover:bg-white/5 hover:text-white'
            }`}
          >
            <ShoppingCart size={20} />
            訂單管理 (Orders)
          </button>
          <button 
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === 'settings' ? 'bg-primary/10 text-primary border border-primary/30' : 'text-muted hover:bg-white/5 hover:text-white'
            }`}
          >
            <Settings size={20} />
            系統設定 (Settings)
          </button>
        </nav>

        <button 
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 text-error hover:bg-error/10 rounded-xl transition-all mt-auto"
        >
          <LogOut size={20} />
          登出 (Logout)
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto relative">
        {/* Decorative Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

        <div className="relative z-10 max-w-6xl mx-auto">
          {activeTab === 'products' && (
            <div>
              <div className="flex justify-between items-end mb-8">
                <div>
                  <h2 className="text-3xl font-display-lg text-white mb-2">Inventory Management</h2>
                  <p className="text-muted text-sm">目前共有 {products.length} 項商品在資料庫中。</p>
                </div>
                <button className="bg-primary hover:bg-primary-hover text-[#131315] px-6 py-2 rounded-xl font-bold transition-all hover:shadow-[0_0_15px_rgba(0,243,255,0.5)]">
                  + 新增商品
                </button>
              </div>

              <div className="bg-surface/30 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-white/5 border-b border-white/10">
                      <th className="p-4 text-muted font-medium text-sm">商品圖片</th>
                      <th className="p-4 text-muted font-medium text-sm">商品名稱</th>
                      <th className="p-4 text-muted font-medium text-sm">價格 (TWD)</th>
                      <th className="p-4 text-muted font-medium text-sm text-right">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((product) => (
                      <tr key={product.id} className="border-b border-white/5 hover:bg-white/5 transition-colors group">
                        <td className="p-4 w-24">
                          <img src={product.imageUrl} alt={product.name} className="w-16 h-16 object-cover rounded-lg border border-white/10" />
                        </td>
                        <td className="p-4 text-white font-medium">{product.name}</td>
                        <td className="p-4 text-primary font-mono">NT$ {product.price.toLocaleString()}</td>
                        <td className="p-4 text-right">
                          <button className="text-muted hover:text-white px-3 py-1 rounded-md text-sm transition-colors">編輯</button>
                          <button className="text-muted hover:text-error px-3 py-1 rounded-md text-sm transition-colors ml-2">刪除</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center border-2 border-dashed border-white/10 rounded-3xl bg-surface/10">
              <ShoppingCart size={48} className="text-muted mb-4 opacity-50" />
              <h2 className="text-xl text-white mb-2">Orders Module</h2>
              <p className="text-muted max-w-md">訂單模組尚未啟用。Stripe Webhook 串接完成後，使用者的訂單將自動顯示於此處。</p>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center border-2 border-dashed border-white/10 rounded-3xl bg-surface/10">
              <Settings size={48} className="text-muted mb-4 opacity-50" />
              <h2 className="text-xl text-white mb-2">System Settings</h2>
              <p className="text-muted max-w-md">系統設定模組建置中...</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
