import React from 'react';
import { ShoppingCart } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="product-card"
    >
      <div className="aspect-square bg-[#FDFBF7] relative group overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
      
      <div className="p-4 flex flex-col items-center text-center">
        <h3 className="text-xl font-bold mb-2 serif text-[#8B0000]">{product.name}</h3>
        <div className="w-12 h-0.5 bg-[#B8860B]/30 mb-3"></div>
        <div className="mb-4">
          <span className="text-xs opacity-50 block mb-1">建議售價</span>
          <span className="text-xl font-bold text-[#8B0000] serif">${product.price}</span>
        </div>
        
        <button
          onClick={() => addToCart(product)}
          className="btn-primary w-full group relative overflow-hidden"
        >
          <span className="relative z-10 flex items-center justify-center gap-2">
            <ShoppingCart size={18} />
            我有興趣 / 購買
          </span>
          <motion.div 
            initial={{ x: '-100%' }}
            whileHover={{ x: '100%' }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0 bg-white/20"
          />
        </button>
      </div>
    </motion.div>
  );
};

export default ProductCard;
