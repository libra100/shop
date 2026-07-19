import React from 'react';
import { motion } from 'framer-motion';

const CategoryNav = ({ categories, activeCategory, onCategoryChange }) => {
  return (
    <div className="flex flex-wrap justify-center gap-4 mb-12">
      {categories.map((category) => (
        <button
          key={category}
          onClick={() => onCategoryChange(category)}
          className={`nav-link pb-1 text-lg serif font-medium px-4 py-2 transition-all ${
            activeCategory === category ? 'active' : 'opacity-60 hover:opacity-100'
          }`}
        >
          {category}
          {activeCategory === category && (
            <motion.div
              layoutId="activeCategory"
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#B8860B]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            />
          )}
        </button>
      ))}
    </div>
  );
};

export default CategoryNav;
