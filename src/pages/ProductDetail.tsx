import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { products, CollectionTheme } from "@/data/products";
import { Button } from "@/components/ui/button";

const themeBg: Record<CollectionTheme, string> = {
  rose: "bg-rose-light",
  sage: "bg-sage-light",
  teal: "bg-teal-light",
  amber: "bg-amber-light",
};

const themeAccent: Record<CollectionTheme, string> = {
  rose: "bg-rose",
  sage: "bg-sage",
  teal: "bg-teal",
  amber: "bg-amber",
};

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const product = products.find((p) => p.id === id);

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground">Product not found</p>
      </div>
    );
  }

  const relatedProducts = products.filter(
    (p) => p.collection === product.collection && p.id !== product.id
  );

  return (
    <div className={`min-h-screen ${themeBg[product.theme]}`}>
      {/* Header */}
      <motion.header
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-5 py-4 bg-background/60 backdrop-blur-md"
        initial={{ y: -60 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-foreground/70 hover:text-foreground transition-colors"
        >
          <ArrowLeft size={20} />
          <span className="font-body text-sm">Back</span>
        </button>
        <h2 className="font-display text-sm text-gold-dark">Zaira Care</h2>
      </motion.header>

      <div className="pt-20 pb-12 px-5 max-w-lg mx-auto">
        {/* Product Image */}
        <motion.div
          className="flex justify-center mb-8"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <div className="relative">
            {/* Glow behind product */}
            <div
              className={`absolute inset-0 rounded-full blur-3xl opacity-30 ${themeAccent[product.theme]}`}
              style={{ transform: "scale(0.8)", top: "10%" }}
            />
            <img
              src={product.image}
              alt={`${product.name} ${product.type}`}
              loading="eager"
              decoding="async"
              sizes="(max-width: 640px) 80vw, 320px"
              className="relative z-10 h-80 object-contain drop-shadow-xl"
            />
          </div>
        </motion.div>

        {/* Product Info */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          {/* Collection badge */}
          <div className="flex items-center gap-2 mb-3">
            <div className={`w-2 h-2 rounded-full ${themeAccent[product.theme]}`} />
            <span className="font-body text-xs tracking-widest uppercase text-muted-foreground">
              {product.collection}
            </span>
          </div>

          <h1 className="font-display text-3xl text-foreground mb-1">{product.name}</h1>
          <p className="font-elegant text-xl text-muted-foreground mb-4">{product.type}</p>

          {/* Gold divider */}
          <div className="w-16 h-px bg-gold-light mb-4" />

          <p className="font-body text-sm leading-relaxed text-foreground/70 mb-6">
            {product.description}
          </p>

          {/* Price + CTA */}
          <div className="flex items-center justify-between mb-8">
            <span className="font-display text-2xl text-gold-dark">
              ${product.price.toFixed(2)}
            </span>
            <Button
              className="bg-foreground text-background hover:bg-foreground/90 rounded-full px-8 py-6 font-body text-sm tracking-wide flex items-center gap-2"
            >
              <ShoppingBag size={16} />
              Add to Bag
            </Button>
          </div>
        </motion.div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <div className="w-full h-px bg-border mb-6" />
            <h3 className="font-display text-lg text-foreground mb-4">
              More from {product.collection}
            </h3>
            <div className="flex gap-4 overflow-x-auto pb-4 -mx-2 px-2">
              {relatedProducts.map((rp) => (
                <motion.button
                  key={rp.id}
                  onClick={() => navigate(`/product/${rp.id}`)}
                  className="flex-shrink-0 flex flex-col items-center gap-2 p-3 rounded-2xl bg-background/50 backdrop-blur-sm gold-border"
                  whileTap={{ scale: 0.95 }}
                  style={{ width: 120 }}
                >
                  <img
                    src={rp.image}
                    alt={rp.type}
                    loading="lazy"
                    decoding="async"
                    sizes="120px"
                    className="h-20 object-contain"
                  />
                  <span className="font-body text-xs text-foreground/70">{rp.type}</span>
                  <span className="font-display text-sm text-gold-dark">
                    ${rp.price.toFixed(2)}
                  </span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;
