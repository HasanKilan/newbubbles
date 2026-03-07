import { useState, useRef, useCallback, useEffect } from "react";
import { motion, useAnimation, PanInfo } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Product, CollectionTheme } from "@/data/products";

interface ProductBubbleProps {
  product: Product;
  index: number;
  size?: number;
}

const themeGradientClass: Record<CollectionTheme, string> = {
  rose: "bubble-gradient-rose",
  sage: "bubble-gradient-sage",
  teal: "bubble-gradient-teal",
};

const ProductBubble = ({ product, index, size = 160 }: ProductBubbleProps) => {
  const navigate = useNavigate();
  const controls = useAnimation();
  const [isPopping, setIsPopping] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const bubbleRef = useRef<HTMLDivElement>(null);
  const dodgeCountRef = useRef(0);
  const lastDodgeTime = useRef(0);

  // Random initial offset
  useEffect(() => {
    setPosition({
      x: (Math.random() - 0.5) * 40,
      y: (Math.random() - 0.5) * 20,
    });
  }, []);

  const dodge = useCallback(
    (clientX: number, clientY: number) => {
      if (isPopping || !bubbleRef.current) return;

      const now = Date.now();
      if (now - lastDodgeTime.current < 300) return;
      lastDodgeTime.current = now;

      const rect = bubbleRef.current.getBoundingClientRect();
      const bubbleCenterX = rect.left + rect.width / 2;
      const bubbleCenterY = rect.top + rect.height / 2;

      const dx = bubbleCenterX - clientX;
      const dy = bubbleCenterY - clientY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < size * 1.2) {
        dodgeCountRef.current += 1;

        // After 3 dodges, let them catch it
        if (dodgeCountRef.current >= 3) {
          return;
        }

        const dodgeDist = 60 + Math.random() * 40;
        const angle = Math.atan2(dy, dx);
        const newX = position.x + Math.cos(angle) * dodgeDist;
        const newY = position.y + Math.sin(angle) * dodgeDist;

        // Clamp to reasonable bounds
        const clampedX = Math.max(-120, Math.min(120, newX));
        const clampedY = Math.max(-80, Math.min(80, newY));

        setPosition({ x: clampedX, y: clampedY });
        controls.start({
          x: clampedX,
          y: clampedY,
          transition: { type: "spring", stiffness: 300, damping: 20 },
        });
      }
    },
    [controls, isPopping, position, size]
  );

  const handlePop = () => {
    if (isPopping) return;
    setIsPopping(true);
    setTimeout(() => {
      navigate(`/product/${product.id}`);
    }, 400);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (dodgeCountRef.current >= 3) {
      handlePop();
    } else {
      dodge(e.clientX, e.clientY);
    }
  };

  const floatDelay = index * 0.8;
  const floatDuration = 4 + (index % 3);

  return (
    <motion.div
      ref={bubbleRef}
      className={`relative cursor-pointer select-none touch-none ${themeGradientClass[product.theme]} rounded-full flex flex-col items-center justify-center`}
      style={{ width: size, height: size }}
      initial={{ opacity: 0, scale: 0, x: position.x, y: position.y }}
      animate={
        isPopping
          ? { scale: [1, 1.5, 2], opacity: [1, 0.5, 0] }
          : {
              opacity: 1,
              scale: 1,
              x: position.x,
              y: position.y,
            }
      }
      transition={
        isPopping
          ? { duration: 0.4, ease: "easeOut" }
          : { type: "spring", stiffness: 200, damping: 15, delay: index * 0.15 }
      }
      onPointerDown={handlePointerDown}
      whileHover={{ scale: 1.08 }}
    >
      {/* Bubble shine */}
      <div
        className="absolute rounded-full"
        style={{
          width: size * 0.3,
          height: size * 0.15,
          top: size * 0.12,
          left: size * 0.15,
          background: "linear-gradient(180deg, rgba(255,255,255,0.6) 0%, rgba(255,255,255,0) 100%)",
          borderRadius: "50%",
          transform: "rotate(-20deg)",
        }}
      />

      {/* Product image inside bubble */}
      <motion.img
        src={product.image}
        alt={`${product.name} ${product.type}`}
        className="object-contain pointer-events-none"
        style={{ width: size * 0.55, height: size * 0.55 }}
        animate={{
          y: [0, -4, 0],
        }}
        transition={{
          duration: floatDuration,
          delay: floatDelay,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Product name */}
      <p
        className="font-display text-foreground/80 text-center leading-tight mt-1 pointer-events-none"
        style={{ fontSize: size * 0.075 }}
      >
        {product.type}
      </p>

      {/* Floating animation wrapper */}
      <motion.div
        className="absolute inset-0"
        animate={{
          y: [0, -8, 0],
          rotate: [0, 1, -1, 0],
        }}
        transition={{
          duration: floatDuration,
          delay: floatDelay,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        style={{ pointerEvents: "none" }}
      />
    </motion.div>
  );
};

export default ProductBubble;
