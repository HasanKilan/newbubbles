import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ProductBubble from "@/components/ProductBubble";
import { products, collections, CollectionTheme } from "@/data/products";

const themeFilterActive: Record<CollectionTheme | "all", string> = {
  all: "bg-foreground text-background",
  rose: "bg-rose text-primary-foreground",
  sage: "bg-sage text-secondary-foreground",
  teal: "bg-accent text-accent-foreground",
};

const Index = () => {
  const [activeFilter, setActiveFilter] = useState<CollectionTheme | "all">("all");

  const filteredProducts =
    activeFilter === "all"
      ? products
      : products.filter((p) => p.theme === activeFilter);

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* Header */}
      <motion.header
        className="text-center pt-10 pb-4 px-5"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <p className="font-elegant text-sm tracking-[0.3em] uppercase text-gold-dark mb-1">
          Natural Beauty Products
        </p>
        <h1 className="font-display text-4xl md:text-5xl text-foreground">
          Zaira Care
        </h1>
        <div className="w-12 h-px bg-gold mx-auto mt-3 mb-2" />
        <p className="font-body text-sm text-muted-foreground max-w-xs mx-auto">
          Touch the bubbles to discover your next beauty ritual
        </p>
      </motion.header>

      {/* Collection Filters */}
      <motion.div
        className="flex justify-center gap-2 px-5 mb-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <button
          onClick={() => setActiveFilter("all")}
          className={`px-4 py-1.5 rounded-full font-body text-xs tracking-wide transition-all duration-300 ${
            activeFilter === "all"
              ? themeFilterActive["all"]
              : "bg-muted text-muted-foreground"
          }`}
        >
          All
        </button>
        {collections.map((col) => (
          <button
            key={col.theme}
            onClick={() => setActiveFilter(col.theme)}
            className={`px-4 py-1.5 rounded-full font-body text-xs tracking-wide transition-all duration-300 ${
              activeFilter === col.theme
                ? themeFilterActive[col.theme]
                : "bg-muted text-muted-foreground"
            }`}
          >
            {col.name}
          </button>
        ))}
      </motion.div>

      {/* Hint */}
      <motion.p
        className="text-center font-elegant text-xs italic text-muted-foreground mb-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
      >
        ✨ Bubbles dodge your touch — catch them to explore!
      </motion.p>

      {/* Bubbles Grid */}
      <div className="flex flex-wrap justify-center gap-6 px-4 pb-20 max-w-2xl mx-auto">
        <AnimatePresence mode="popLayout">
          {filteredProducts.map((product, i) => (
            <motion.div
              key={product.id}
              layout
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <ProductBubble product={product} index={i} size={150} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <footer className="text-center py-8 border-t border-border">
        <p className="font-elegant text-sm text-muted-foreground">
          © 2026 Zaira Care — Pure Elegance, Natural Care
        </p>
      </footer>
    </div>
  );
};

export default Index;
