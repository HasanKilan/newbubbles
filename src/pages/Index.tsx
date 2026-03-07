import { motion } from "framer-motion";
import FloatingBubbles from "@/components/FloatingBubbles";
import ProductCard from "@/components/ProductCard";
import { products, collections } from "@/data/products";

const Index = () => {
  const grouped = collections.map((col) => ({
    ...col,
    items: products.filter((p) => p.theme === col.theme),
  }));

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <FloatingBubbles count={25} />

      {/* Header */}
      <motion.header
        className="relative z-10 text-center pt-14 pb-6 px-5"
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
          Scroll to discover your next beauty ritual
        </p>
      </motion.header>

      {/* Collection Sections */}
      <div className="relative z-10 max-w-xl mx-auto px-5 pb-20">
        {grouped.map((col, ci) => (
          <section key={col.theme} className="mb-16">
            {/* Collection Header */}
            <motion.div
              className="text-center mb-8"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5 }}
            >
              <p className="font-elegant text-xs tracking-[0.25em] uppercase text-muted-foreground mb-1">
                Collection
              </p>
              <h2 className="font-display text-2xl md:text-3xl text-foreground">
                {col.name}
              </h2>
              <p className="font-elegant text-sm italic text-muted-foreground mt-1">
                {col.tagline}
              </p>
              <div className="w-8 h-px bg-gold-light mx-auto mt-3" />
            </motion.div>

            {/* Products Grid */}
            <div className="grid grid-cols-2 gap-4">
              {col.items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Footer */}
      <footer className="relative z-10 text-center py-8 border-t border-border">
        <p className="font-elegant text-sm text-muted-foreground">
          © 2026 Zaira Care — Pure Elegance, Natural Care
        </p>
      </footer>
    </div>
  );
};

export default Index;
