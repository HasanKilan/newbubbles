import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Product, CollectionTheme } from "@/data/products";
import { productCardRefs } from "@/components/FloatingBubbles";

const themeAccent: Record<CollectionTheme, string> = {
  rose: "from-rose/20 to-rose-light/40",
  sage: "from-sage/20 to-sage-light/40",
  teal: "from-teal/20 to-teal-light/40",
  amber: "from-amber/20 to-amber-light/40",
};

const themeBorder: Record<CollectionTheme, string> = {
  rose: "border-rose/20 hover:border-rose/40",
  sage: "border-sage/20 hover:border-sage/40",
  teal: "border-teal/20 hover:border-teal/40",
  amber: "border-amber/20 hover:border-amber/40",
};

const themeGlow: Record<CollectionTheme, string> = {
  rose: "shadow-[0_0_20px_hsl(8_55%_62%/0.3)]",
  sage: "shadow-[0_0_20px_hsl(152_25%_55%/0.3)]",
  teal: "shadow-[0_0_20px_hsl(185_50%_48%/0.3)]",
  amber: "shadow-[0_0_20px_hsl(30_70%_50%/0.3)]",
};

const ProductCard = ({ product }: { product: Product }) => {
  const navigate = useNavigate();
  const cardRef = useRef<HTMLDivElement>(null);

  // Register this card so bubbles can find it
  useEffect(() => {
    if (cardRef.current) {
      productCardRefs.set(product.id, cardRef.current);
    }
    return () => {
      productCardRefs.delete(product.id);
    };
  }, [product.id]);

  return (
    <motion.div
      ref={cardRef}
      onClick={() => navigate(`/product/${product.id}`)}
      className={`group relative w-full flex flex-col items-center p-6 rounded-3xl border bg-gradient-to-b ${themeAccent[product.theme]} ${themeBorder[product.theme]} backdrop-blur-sm cursor-pointer transition-all duration-300`}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      whileTap={{ scale: 0.97 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.5 }}
    >
      <motion.img
        src={product.image}
        alt={`${product.name} ${product.type}`}
        loading="lazy"
        decoding="async"
        sizes="(max-width: 640px) 45vw, 200px"
        className="h-40 object-contain drop-shadow-lg mb-4 relative z-10"
        whileHover={{ scale: 1.05, rotate: 2 }}
        transition={{ type: "spring", stiffness: 300 }}
      />

      <p className="font-elegant text-xs tracking-widest uppercase text-muted-foreground mb-1">
        {product.collection}
      </p>
      <h3 className="font-display text-lg text-foreground mb-1">{product.type}</h3>
      <p className="font-display text-base text-gold-dark">${product.price.toFixed(2)}</p>
    </motion.div>
  );
};

export default ProductCard;
