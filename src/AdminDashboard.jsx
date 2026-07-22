import React, { useState, useEffect } from 'react';
import { db, auth } from './firebase';
import existingImages from './data/images.json';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { LogOut, Package, ShoppingCart, Settings, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [activeTab, setActiveTab] = useState('products');
  
  // Form & Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({ name: '', price: '', category: '', imageUrl: '', description: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  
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

  // CRUD Functions
  const handleOpenModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({ 
        name: product.name || '', 
        price: product.price || '', 
        category: product.category || '', 
        imageUrl: product.imageUrl || '',
        description: product.description || ''
      });
    } else {
      setEditingProduct(null);
      setFormData({ name: '', price: '', category: '', imageUrl: '', description: '' });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const productData = {
        name: formData.name,
        price: Number(formData.price),
        category: formData.category,
        imageUrl: formData.imageUrl,
        description: formData.description
      };

      if (editingProduct) {
        // Update
        await updateDoc(doc(db, 'products', editingProduct.id), productData);
        setProducts(products.map(p => p.id === editingProduct.id ? { ...productData, id: editingProduct.id } : p));
      } else {
        // Create
        const docRef = await addDoc(collection(db, 'products'), productData);
        setProducts([...products, { ...productData, id: docRef.id }]);
      }
      handleCloseModal();
    } catch (error) {
      console.error("Error saving product: ", error);
      alert("儲存失敗，請稍後再試！");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('確定要刪除這項商品嗎？此動作無法復原。')) {
      try {
        await deleteDoc(doc(db, 'products', id));
        setProducts(products.filter(p => p.id !== id));
      } catch (error) {
        console.error("Error deleting product: ", error);
        alert("刪除失敗，請稍後再試！");
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#131315] text-[#e5e1e4] flex font-sans">
      
      {/* Sidebar */}
      <aside className="w-64 bg-surface/50 border-r border-white/10 p-6 flex flex-col backdrop-blur-xl">
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-2">
            <img src="/logo.jpg" alt="萬鑫堂" className="h-8 object-contain" />
            <h1 className="text-2xl font-display-lg text-primary tracking-tighter">
              萬鑫堂 後台
            </h1>
          </div>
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
                <button 
                  onClick={() => handleOpenModal()} 
                  className="bg-primary hover:bg-primary-hover text-[#131315] px-6 py-2 rounded-xl font-bold transition-all hover:shadow-[0_0_15px_rgba(0,243,255,0.5)]"
                >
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
                          <button onClick={() => handleOpenModal(product)} className="text-muted hover:text-white px-3 py-1 rounded-md text-sm transition-colors">編輯</button>
                          <button onClick={() => handleDelete(product.id)} className="text-muted hover:text-error px-3 py-1 rounded-md text-sm transition-colors ml-2">刪除</button>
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

      {/* Modal for Create / Edit Product */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm transition-opacity">
          <div className="bg-surface border border-white/10 p-6 rounded-3xl w-full max-w-lg shadow-[0_20px_50px_rgba(0,243,255,0.1)] relative animate-fade-in-up">
            <button 
              onClick={handleCloseModal}
              className="absolute top-6 right-6 text-muted hover:text-white transition-colors"
            >
              <X size={24} />
            </button>
            
            <h3 className="text-2xl font-display-lg text-primary mb-6">
              {editingProduct ? '編輯商品 (Edit Product)' : '新增商品 (New Product)'}
            </h3>
            
            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="block text-sm text-muted mb-1">商品名稱 (Name)</label>
                <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-surface-container border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary/50 transition-colors" placeholder="商品名稱..." />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-muted mb-1">價格 (Price TWD)</label>
                  <input required type="number" min="0" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="w-full bg-surface-container border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary/50 transition-colors" placeholder="0" />
                </div>
                <div>
                  <label className="block text-sm text-muted mb-1">分類 (Category)</label>
                  <select required value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full bg-surface-container border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary/50 transition-colors appearance-none cursor-pointer">
                    <option value="" disabled hidden>請選擇商品分類</option>
                    <option value="house" className="bg-surface-container">靈厝 / 房屋 (House)</option>
                    <option value="vehicle" className="bg-surface-container">交通工具 (Vehicle)</option>
                    <option value="clothes" className="bg-surface-container">服飾 (Clothes)</option>
                    <option value="bag" className="bg-surface-container">包款 (Bag)</option>
                    <option value="phone" className="bg-surface-container">3C / 手機 (Phone)</option>
                    <option value="watch" className="bg-surface-container">名錶 (Watch)</option>
                    <option value="ingots" className="bg-surface-container">金元寶 (Ingots)</option>
                    <option value="treasure" className="bg-surface-container">財寶 / 金庫 (Treasure)</option>
                    <option value="ship" className="bg-surface-container">法船 (Ship)</option>
                    <option value="other" className="bg-surface-container">其他 (Other)</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm text-muted mb-1">商品圖片 (Product Image)</label>
                <div className="space-y-3">
                  <select 
                    value={formData.imageUrl} 
                    onChange={e => setFormData({...formData, imageUrl: e.target.value})} 
                    className="w-full bg-surface-container border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary/50 transition-colors appearance-none cursor-pointer"
                    disabled={!formData.category}
                  >
                    {!formData.category ? (
                      <option value="" disabled hidden>請先在上方選擇「分類 (Category)」</option>
                    ) : (
                      <option value="" disabled hidden>請選擇 {formData.category} 類別的圖片 (或在下方上傳)</option>
                    )}
                    
                    {/* 1. 從資料夾讀取的既有圖片 */}
                    {existingImages
                      .filter(imgPath => imgPath.startsWith(`/${formData.category}/`))
                      .map((imgPath, i) => (
                        <option key={`local-${i}`} value={imgPath} className="bg-surface-container">
                          📂 {imgPath.split('/').pop()}
                        </option>
                      ))
                    }
                    
                    {/* 2. 從資料庫中抓取，已經上傳的新圖片 (同分類) */}
                    {[...new Set(products.filter(p => p.category === formData.category && p.imageUrl && !existingImages.includes(p.imageUrl)).map(p => p.imageUrl))]
                      .map((url, i) => (
                        <option key={`db-${i}`} value={url} className="bg-surface-container text-primary">
                          ☁️ 已上傳: {products.find(p => p.imageUrl === url)?.name || '未命名商品'}
                        </option>
                      ))
                    }
                    
                    {/* 3. 如果目前正在上傳新圖片且尚未存檔 */}
                    {formData.imageUrl && formData.imageUrl.startsWith('data:image') && !products.some(p => p.imageUrl === formData.imageUrl) && (
                      <option value={formData.imageUrl} className="bg-surface-container text-primary">
                        ✨ [目前選擇的新圖片]
                      </option>
                    )}
                  </select>
                  
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-muted">或上傳新圖片：</span>
                    <input type="file" accept="image/*" onChange={e => {
                      const file = e.target.files[0];
                      if (file) {
                        if (file.size > 800 * 1024) {
                          alert("圖片檔案過大！因為直接儲存於資料庫，請選擇小於 800KB 的圖片。");
                          e.target.value = '';
                          return;
                        }
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          setFormData({...formData, imageUrl: reader.result});
                        };
                        reader.readAsDataURL(file);
                      }
                    }} className="bg-surface-container border border-white/10 rounded-xl px-2 py-1 text-white focus:outline-none focus:border-primary/50 transition-colors file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary/20 file:text-primary hover:file:bg-primary/30 cursor-pointer text-sm w-full" />
                  </div>
                </div>

                {formData.imageUrl && (
                  <div className="mt-4 relative inline-block p-2 border border-white/10 rounded-xl bg-surface-container/50">
                    <img src={formData.imageUrl} alt="Preview" className="h-32 w-32 rounded-lg object-cover shadow-lg" />
                    <p className="text-xs text-muted mt-2 text-center break-all w-32 truncate">{formData.imageUrl.startsWith('data:image') ? '已選擇本地上傳' : '使用外部連結'}</p>
                  </div>
                )}
              </div>
              
              <div>
                <label className="block text-sm text-muted mb-1">商品描述 (Description)</label>
                <textarea rows="3" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-surface-container border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary/50 transition-colors" placeholder="商品詳細介紹..." />
              </div>
              
              <div className="pt-6 flex justify-end gap-3">
                <button type="button" onClick={handleCloseModal} className="px-6 py-3 text-muted hover:text-white transition-colors">取消</button>
                <button type="submit" disabled={isSubmitting} className="bg-primary hover:bg-primary-hover text-[#131315] px-8 py-3 rounded-xl font-bold transition-all disabled:opacity-50 hover:shadow-[0_0_15px_rgba(0,243,255,0.4)] flex items-center gap-2">
                  {isSubmitting ? (
                    <><span className="w-4 h-4 border-2 border-[#131315] border-t-transparent rounded-full animate-spin" /> 儲存中</>
                  ) : '儲存 (Save)'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
