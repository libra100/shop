import React, { useState } from 'react';
import { useCart } from './context/CartContext';
import { db } from './firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export default function CartOverlay({ isOpen, onClose }) {
  const { cartItems, updateQuantity, removeFromCart, totalAmount, clearCart } = useCart();
  const [step, setStep] = useState('cart'); // 'cart' | 'form' | 'success'
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedOrderId, setCompletedOrderId] = useState('');

  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    phone: '',
    address: '',
    paymentMethod: '轉帳付款',
    notes: '',
  });

  if (!isOpen) return null;

  const tax = totalAmount * 0.08;
  const finalTotal = totalAmount + tax;

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (!customerInfo.name || !customerInfo.phone || !customerInfo.address) {
      alert('請填寫姓名、電話及送貨地址！');
      return;
    }

    setIsSubmitting(true);
    try {
      const orderRef = await addDoc(collection(db, 'orders'), {
        customerInfo,
        items: cartItems.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          number: item.number,
          imageUrl: item.imageUrl
        })),
        subtotal: totalAmount,
        tax: tax,
        totalAmount: finalTotal,
        status: '待處理',
        createdAt: new Date().toISOString(),
      });

      setCompletedOrderId(orderRef.id);
      clearCart();
      setStep('success');
    } catch (error) {
      console.error('Submit order error:', error);
      alert('提交訂單時發生錯誤：' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setStep('cart');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm cursor-pointer" 
        onClick={handleClose}
      ></div>

      {/* Drawer Panel */}
      <aside className="relative w-full max-w-[420px] h-full bg-surface-container-lowest backdrop-blur-[30px] border-l border-white/25 noise-bg flex flex-col shadow-2xl animate-fade-in-up cursor-auto overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-surface/40">
          <div className="flex items-center gap-2">
            {step === 'form' && (
              <button 
                onClick={() => setStep('cart')}
                className="text-xs text-muted hover:text-white mr-2 border border-white/10 px-2 py-1 rounded"
              >
                ← 返回購物車
              </button>
            )}
            <h2 className="font-headline-md text-headline-md text-primary">
              {step === 'cart' && '您的購物車 (Your Cart)'}
              {step === 'form' && '填寫訂購資料 (Checkout)'}
              {step === 'success' && '訂單發送成功 (Success)'}
            </h2>
          </div>
          <button 
            onClick={handleClose}
            className="material-symbols-outlined text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
          >
            close
          </button>
        </div>

        {/* STEP 1: CART ITEMS */}
        {step === 'cart' && (
          <>
            <div className="flex-grow overflow-y-auto p-6 flex flex-col gap-6">
              {cartItems.length === 0 ? (
                <div className="text-center text-on-surface-variant py-16 flex flex-col items-center gap-3">
                  <span className="material-symbols-outlined text-4xl text-muted">shopping_bag</span>
                  <span>您的購物車是空的</span>
                </div>
              ) : (
                cartItems.map((item) => (
                  <div key={item.id} className="flex gap-4 items-center animate-fade-in-up">
                    <div className="w-20 h-20 rounded-lg overflow-hidden bg-surface-container-high shrink-0 border border-white/10">
                      <img alt={item.name} className="w-full h-full object-contain" src={item.imageUrl} />
                    </div>
                    <div className="flex-grow min-w-0">
                      <h4 className="font-bold text-primary truncate">{item.name}</h4>
                      <p className="text-primary-fixed-dim text-sm">${item.price.toLocaleString()}</p>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center border border-white/10 rounded-lg px-2 py-1 gap-3 bg-surface/30">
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

            <div className="p-6 bg-white/5 border-t border-white/10 flex flex-col gap-4">
              <div className="flex justify-between text-on-surface-variant">
                <span>小計 (Subtotal)</span>
                <span>${totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-on-surface-variant text-sm">
                <span>預估營業稅 (Tax 8%)</span>
                <span>${tax.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between font-bold text-primary text-lg border-t border-white/10 pt-3">
                <span>總計 (Total)</span>
                <span>${finalTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <button 
                onClick={() => setStep('form')}
                disabled={cartItems.length === 0}
                className={`w-full py-4 rounded-xl font-bold transition-all duration-200 flex justify-center items-center gap-2 ${
                  cartItems.length === 0 
                    ? 'bg-surface-container-high text-on-surface-variant cursor-not-allowed' 
                    : 'bg-primary-container/30 border border-primary-container/50 text-primary-fixed neon-glow shadow-[0_0_15px_rgba(0,243,255,0.4)] cursor-pointer hover:bg-primary-container/50'
                }`}
              >
                前往填寫結帳資料 →
              </button>
            </div>
          </>
        )}

        {/* STEP 2: CHECKOUT FORM */}
        {step === 'form' && (
          <form onSubmit={handleSubmitOrder} className="flex flex-col flex-grow p-6 gap-4 overflow-y-auto">
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-muted mb-1">購買人姓名 *</label>
                <input 
                  required 
                  type="text" 
                  value={customerInfo.name} 
                  onChange={e => setCustomerInfo({...customerInfo, name: e.target.value})} 
                  placeholder="請輸入您的姓名..." 
                  className="w-full bg-surface-container border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary/50 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs text-muted mb-1">聯絡電話 *</label>
                <input 
                  required 
                  type="tel" 
                  value={customerInfo.phone} 
                  onChange={e => setCustomerInfo({...customerInfo, phone: e.target.value})} 
                  placeholder="09xx-xxx-xxx" 
                  className="w-full bg-surface-container border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary/50 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs text-muted mb-1">送貨地址 *</label>
                <textarea 
                  required 
                  rows={2}
                  value={customerInfo.address} 
                  onChange={e => setCustomerInfo({...customerInfo, address: e.target.value})} 
                  placeholder="請輸入詳細配送地址..." 
                  className="w-full bg-surface-container border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary/50 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs text-muted mb-1">付款方式</label>
                <select 
                  value={customerInfo.paymentMethod}
                  onChange={e => setCustomerInfo({...customerInfo, paymentMethod: e.target.value})}
                  className="w-full bg-surface-container border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary/50 text-sm"
                >
                  <option value="轉帳付款">銀行轉帳 (Bank Transfer)</option>
                  <option value="貨到付款">貨到付款 (Cash on Delivery)</option>
                  <option value="LINE專人聯繫">LINE 專人對帳聯繫</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-muted mb-1">備註事項 (可不填)</label>
                <input 
                  type="text" 
                  value={customerInfo.notes} 
                  onChange={e => setCustomerInfo({...customerInfo, notes: e.target.value})} 
                  placeholder="例如：特定配送時間、祝禱文寫法等..." 
                  className="w-full bg-surface-container border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary/50 text-sm"
                />
              </div>
            </div>

            <div className="mt-auto pt-6 border-t border-white/10">
              <div className="flex justify-between font-bold text-primary text-base mb-4">
                <span>應付總額：</span>
                <span>${finalTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <button 
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 rounded-xl font-bold bg-primary-container/40 border border-primary-container/60 text-primary-fixed shadow-[0_0_15px_rgba(0,243,255,0.4)] hover:bg-primary-container/60 transition-all cursor-pointer flex justify-center items-center gap-2"
              >
                {isSubmitting ? '正在傳送訂單...' : '確認送出訂單 ✓'}
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: SUCCESS */}
        {step === 'success' && (
          <div className="flex flex-col items-center justify-center flex-grow p-8 text-center gap-6">
            <div className="w-16 h-16 rounded-full bg-primary/20 border border-primary text-primary flex items-center justify-center text-3xl animate-bounce">
              ✓
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-2">感謝您的訂購！</h3>
              <p className="text-muted text-sm leading-relaxed">
                您的訂單已順利送出。萬鑫堂將有專人與您聯繫確認配送細節。
              </p>
            </div>

            <div className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-left text-xs space-y-2">
              <div className="text-muted">訂單編號：<span className="text-white font-mono">{completedOrderId}</span></div>
              <div className="text-muted">訂購金額：<span className="text-primary font-bold">${finalTotal.toLocaleString()}</span></div>
              <div className="text-muted">付款方式：<span className="text-white">{customerInfo.paymentMethod}</span></div>
            </div>

            <button 
              onClick={handleClose}
              className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold transition-all border border-white/10"
            >
              完成並返回賣場
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
