import React, { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from './firebase';
import { useCart } from './context/CartContext';

export default function ProductsList({ onOpenCart }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);
  const { addToCart, cartItems } = useCart();
  const cartItemCount = cartItems.reduce((total, item) => total + item.number, 0);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'products'));
        const productsData = [];
        querySnapshot.forEach((doc) => {
          productsData.push({ id: doc.id, ...doc.data() });
        });
        setProducts(productsData);
      } catch (error) {
        console.error("Error fetching products:", error);
        setErrorMsg(error.message || String(error));
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <div className="min-h-screen w-full relative">

{/*  TopNavBar  */}
<nav className="fixed top-0 w-full z-50 bg-white/10 dark:bg-black/10 backdrop-blur-[15px] border-b border-white/15 shadow-sm text-primary-fixed dark:text-primary-fixed-dim font-body-lg text-body-lg flex justify-between items-center px-margin-mobile md:px-margin-desktop h-16 transition-transform duration-200">
          <div className="flex items-center">
            <img src="/logo.jpg" alt="萬鑫堂" className="h-12 md:h-16 object-contain" />
          </div>
<div className="flex gap-6 items-center relative">
<span 
  onClick={onOpenCart}
  className="material-symbols-outlined hover:scale-105 transition-transform duration-200 cursor-pointer text-[28px]" 
  data-icon="shopping_cart"
>
  shopping_cart
</span>
{cartItemCount > 0 && (
  <span className="absolute -top-1 -right-2 bg-error text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full pointer-events-none">
    {cartItemCount}
  </span>
)}
</div>
</nav>
{/*  Main Content  */}
<main className="flex-grow pt-32 pb-16 px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto w-full">
{/*  Hero Header  */}
<header className="mb-12 text-center md:text-left">
<h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-primary mb-4 animate-fade-in-up">New Arrivals</h1>
<p className="text-on-surface-variant max-w-2xl animate-fade-in-up" style={{ animationDelay: '0.1s' }}>Discover the latest in high-end, cyberpunk-inspired technology and accessories designed for the modern era.</p>
</header>
{/*  Product Grid  */}
<div className="grid grid-cols-2 md:grid-cols-4 gap-gutter">
{loading ? (
  <div className="col-span-full text-center text-primary-fixed py-12 animate-pulse font-headline-md">Loading Neon Luxe Database...</div>
) : errorMsg ? (
  <div className="col-span-full text-center text-red-500 py-12 font-headline-md">Error: {errorMsg}</div>
) : products.length === 0 ? (
  <div className="col-span-full text-center text-primary-fixed py-12 font-headline-md">No products found.</div>
) : (
  products.map((product, index) => (
    <div key={product.id} className="glass-card rounded-xl p-6 flex flex-col gap-4 transition-all duration-300 hover:scale-[1.02] hover:border-white/40 shadow-[0_8px_30px_rgb(0,0,0,0.12)] opacity-0 animate-fade-in-up group relative overflow-hidden" style={{ animationDelay: `${0.2 + (index * 0.05)}s` }}>
      <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-surface-container-high flex items-center justify-center">
        <img alt={product.name} className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 opacity-90" src={product.imageUrl} />
        <div className="absolute inset-0 bg-white/5 pointer-events-none"></div>
        {index < 2 && <span className="absolute top-2 left-2 px-2 py-1 bg-white/20 backdrop-blur-md rounded-full font-label-caps text-label-caps text-white border border-white/20">NEW</span>}
      </div>
      <div className="flex-grow">
        <h3 className="font-headline-md text-headline-md text-primary mb-1">{product.name}</h3>
        <p className="text-primary-fixed-dim font-bold">${product.price.toLocaleString()}</p>
      </div>
      <button 
        onClick={() => addToCart(product)}
        className="w-full py-3 px-4 rounded-lg bg-primary-container/20 border border-primary-container/50 text-primary-fixed font-bold transition-all duration-200 hover:bg-primary-container/40 neon-glow flex items-center justify-center gap-2 cursor-pointer"
      >
        <span className="material-symbols-outlined text-sm">add_shopping_cart</span> Add to Cart
      </button>
    </div>
  ))
)}
</div>
</main>
{/*  Footer  */}
<footer className="w-full py-12 bg-white/5 dark:bg-black/20 backdrop-blur-[15px] border-t border-white/10 mt-auto">
<div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop flex flex-col md:flex-row justify-between items-center gap-gutter text-secondary-fixed font-body-sm text-body-sm">
            <img src="/logo.jpg" alt="萬鑫堂" className="h-12 object-contain opacity-80 hover:opacity-100 transition-opacity" />
<div className="flex flex-wrap justify-center gap-6">
<a className="text-on-surface-variant hover:text-primary transition-colors" href="#">Shop All</a>
<a className="text-on-surface-variant hover:text-primary transition-colors" href="#">Returns</a>
<a className="text-on-surface-variant hover:text-primary transition-colors" href="#">Sustainability</a>
<a className="text-on-surface-variant hover:text-primary transition-colors" href="#">Privacy</a>
</div>
          <div className="text-on-surface-variant text-sm">© 2024 萬鑫堂 (Wanxin Tang). All rights reserved.</div>
</div>
</footer>

    </div>
  );
}