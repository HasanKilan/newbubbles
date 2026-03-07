import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface Bubble {
  id: number;
  x: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
  hue: string;
}

const hueOptions = [
  "var(--rose)",
  "var(--sage)",
  "var(--teal)",
  "var(--gold)",
];

const FloatingBubbles = ({ count = 20 }: { count?: number }) => {
  const [bubbles] = useState<Bubble[]>(() =>
    Array.from({ length: count }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      size: 8 + Math.random() * 24,
      duration: 8 + Math.random() * 12,
      delay: Math.random() * 10,
      opacity: 0.15 + Math.random() * 0.25,
      hue: hueOptions[Math.floor(Math.random() * hueOptions.length)],
    }))
  );

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {bubbles.map((b) => (
        <motion.div
          key={b.id}
          className="absolute rounded-full"
          style={{
            left: `${b.x}%`,
            width: b.size,
            height: b.size,
            background: `radial-gradient(circle at 30% 30%, hsl(${b.hue} / ${b.opacity + 0.2}), hsl(${b.hue} / ${b.opacity * 0.3}))`,
            boxShadow: `inset 0 -1px 3px hsl(0 0% 100% / 0.3)`,
          }}
          initial={{ y: "110vh", opacity: 0 }}
          animate={{
            y: "-10vh",
            opacity: [0, b.opacity, b.opacity, 0],
            x: [0, (Math.random() - 0.5) * 60, (Math.random() - 0.5) * 40, 0],
          }}
          transition={{
            duration: b.duration,
            delay: b.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}
    </div>
  );
};

export default FloatingBubbles;
