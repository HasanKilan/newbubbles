import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Bubble {
  id: number;
  x: number;
  y: number;
  size: number;
  hue: string;
  vx: number;
  vy: number;
}

const hueOptions = [
  "var(--rose)",
  "var(--sage)",
  "var(--teal)",
  "var(--gold)",
];

interface FlyingBubble extends Bubble {
  targetX: number;
  targetY: number;
}

interface ExplodingBubble {
  id: number;
  x: number;
  y: number;
  hue: string;
}

// Store product card refs globally so bubbles can find them
export const productCardRefs = new Map<string, HTMLDivElement>();

const FloatingBubbles = ({ count = 18 }: { count?: number }) => {
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [flyingBubbles, setFlyingBubbles] = useState<FlyingBubble[]>([]);
  const [explosions, setExplosions] = useState<ExplodingBubble[]>([]);
  const animFrameRef = useRef<number>();
  const containerRef = useRef<HTMLDivElement>(null);

  // Initialize bubbles
  useEffect(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const initial: Bubble[] = Array.from({ length: count }, (_, i) => ({
      id: i,
      x: Math.random() * (w - 40) + 20,
      y: Math.random() * (h - 40) + 20,
      size: 16 + Math.random() * 28,
      hue: hueOptions[Math.floor(Math.random() * hueOptions.length)],
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.6,
    }));
    setBubbles(initial);
  }, [count]);

  // Animate bubbles floating gently, bouncing off edges
  useEffect(() => {
    const animate = () => {
      setBubbles((prev) =>
        prev.map((b) => {
          const w = window.innerWidth;
          const h = window.innerHeight;
          let { x, y, vx, vy } = b;

          x += vx;
          y += vy;

          // Bounce off edges
          if (x <= 0 || x >= w - b.size) vx = -vx;
          if (y <= 0 || y >= h - b.size) vy = -vy;

          // Clamp
          x = Math.max(0, Math.min(w - b.size, x));
          y = Math.max(0, Math.min(h - b.size, y));

          return { ...b, x, y, vx, vy };
        })
      );
      animFrameRef.current = requestAnimationFrame(animate);
    };
    animFrameRef.current = requestAnimationFrame(animate);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  // Find nearest product card
  const findNearestProductCard = useCallback((bx: number, by: number) => {
    let closest: { id: string; x: number; y: number } | null = null;
    let minDist = Infinity;

    productCardRefs.forEach((el, id) => {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dist = Math.sqrt((bx - cx) ** 2 + (by - cy) ** 2);
      if (dist < minDist) {
        minDist = dist;
        closest = { id, x: cx, y: cy };
      }
    });

    return closest;
  }, []);

  const handleBubbleTap = useCallback(
    (bubble: Bubble) => {
      const target = findNearestProductCard(bubble.x, bubble.y);
      if (!target) return;

      // Remove from floating
      setBubbles((prev) => prev.filter((b) => b.id !== bubble.id));

      // Add to flying
      setFlyingBubbles((prev) => [
        ...prev,
        { ...bubble, targetX: target.x, targetY: target.y },
      ]);

      // After flight, explode & highlight product
      setTimeout(() => {
        setFlyingBubbles((prev) => prev.filter((b) => b.id !== bubble.id));
        setExplosions((prev) => [
          ...prev,
          { id: bubble.id, x: target!.x, y: target!.y, hue: bubble.hue },
        ]);

        // Highlight the product card
        const el = productCardRefs.get(target!.id);
        if (el) {
          el.classList.add("bubble-landed");
          setTimeout(() => el.classList.remove("bubble-landed"), 1200);
        }

        // Remove explosion after animation
        setTimeout(() => {
          setExplosions((prev) => prev.filter((e) => e.id !== bubble.id));
        }, 600);

        // Respawn bubble after delay
        setTimeout(() => {
          const w = window.innerWidth;
          const h = window.innerHeight;
          setBubbles((prev) => [
            ...prev,
            {
              id: Date.now() + Math.random(),
              x: Math.random() * (w - 40) + 20,
              y: Math.random() * (h - 40) + 20,
              size: 16 + Math.random() * 28,
              hue: hueOptions[Math.floor(Math.random() * hueOptions.length)],
              vx: (Math.random() - 0.5) * 0.6,
              vy: (Math.random() - 0.5) * 0.6,
            },
          ]);
        }, 3000);
      }, 500);
    },
    [findNearestProductCard]
  );

  return (
    <div ref={containerRef} className="fixed inset-0 pointer-events-none z-20 overflow-hidden">
      {/* Floating bubbles */}
      {bubbles.map((b) => (
        <motion.div
          key={b.id}
          className="absolute rounded-full pointer-events-auto cursor-pointer"
          style={{
            left: b.x,
            top: b.y,
            width: b.size,
            height: b.size,
            background: `radial-gradient(circle at 30% 30%, hsl(${b.hue} / 0.5), hsl(${b.hue} / 0.15))`,
            boxShadow: `inset 0 -1px 4px hsl(0 0% 100% / 0.4), 0 2px 8px hsl(${b.hue} / 0.2)`,
          }}
          whileTap={{ scale: 1.3 }}
          onTap={() => handleBubbleTap(b)}
        />
      ))}

      {/* Flying bubbles */}
      <AnimatePresence>
        {flyingBubbles.map((b) => (
          <motion.div
            key={`fly-${b.id}`}
            className="absolute rounded-full"
            style={{
              width: b.size,
              height: b.size,
              background: `radial-gradient(circle at 30% 30%, hsl(${b.hue} / 0.6), hsl(${b.hue} / 0.2))`,
              boxShadow: `0 0 12px hsl(${b.hue} / 0.4)`,
            }}
            initial={{ left: b.x, top: b.y, scale: 1 }}
            animate={{
              left: b.targetX - b.size / 2,
              top: b.targetY - b.size / 2,
              scale: 0.6,
            }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
          />
        ))}
      </AnimatePresence>

      {/* Explosions */}
      <AnimatePresence>
        {explosions.map((e) => (
          <motion.div
            key={`exp-${e.id}`}
            className="absolute"
            style={{
              left: e.x,
              top: e.y,
              transform: "translate(-50%, -50%)",
            }}
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* Burst particles */}
            {Array.from({ length: 8 }).map((_, i) => {
              const angle = (i / 8) * Math.PI * 2;
              const dist = 30 + Math.random() * 20;
              return (
                <motion.div
                  key={i}
                  className="absolute rounded-full"
                  style={{
                    width: 6 + Math.random() * 6,
                    height: 6 + Math.random() * 6,
                    background: `hsl(${e.hue} / 0.6)`,
                    boxShadow: `0 0 6px hsl(${e.hue} / 0.4)`,
                  }}
                  initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                  animate={{
                    x: Math.cos(angle) * dist,
                    y: Math.sin(angle) * dist,
                    opacity: 0,
                    scale: 0.3,
                  }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                />
              );
            })}
            {/* Central flash */}
            <motion.div
              className="absolute rounded-full"
              style={{
                width: 20,
                height: 20,
                left: -10,
                top: -10,
                background: `radial-gradient(circle, hsl(${e.hue} / 0.5), transparent)`,
              }}
              initial={{ scale: 0.5, opacity: 1 }}
              animate={{ scale: 3, opacity: 0 }}
              transition={{ duration: 0.4 }}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default FloatingBubbles;
