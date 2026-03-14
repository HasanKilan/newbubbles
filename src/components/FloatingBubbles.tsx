import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { products, type CollectionTheme } from "@/data/products";

// Soft, open color palettes for each product collection
const themeColors: Record<CollectionTheme, {
  fill: string;
  fillMid: string;
  border: string;
  glow: string;
  rimStart: string;
  rimMid: string;
  rimEnd: string;
  shine: string;
  popColor: string;     // brighter color for pop particles
  popGlow: string;      // glow color for pop ring
}> = {
  rose: {
    fill: "rgba(255, 130, 160, 0.08)",
    fillMid: "rgba(255, 160, 180, 0.04)",
    border: "rgba(255, 140, 170, 0.2)",
    glow: "rgba(255, 130, 160, 0.06)",
    rimStart: "hsla(340, 80%, 75%, 0.08)",
    rimMid: "hsla(320, 70%, 70%, 0.12)",
    rimEnd: "hsla(350, 75%, 80%, 0.06)",
    shine: "rgba(255, 220, 230, 0.35)",
    popColor: "hsla(340, 85%, 70%, 0.8)",
    popGlow: "hsla(340, 80%, 75%, 0.5)",
  },
  sage: {
    fill: "rgba(120, 190, 80, 0.08)",
    fillMid: "rgba(150, 200, 100, 0.04)",
    border: "rgba(130, 190, 90, 0.2)",
    glow: "rgba(120, 190, 80, 0.06)",
    rimStart: "hsla(100, 60%, 65%, 0.08)",
    rimMid: "hsla(80, 70%, 60%, 0.12)",
    rimEnd: "hsla(110, 65%, 70%, 0.06)",
    shine: "rgba(220, 240, 200, 0.35)",
    popColor: "hsla(100, 70%, 60%, 0.8)",
    popGlow: "hsla(100, 65%, 65%, 0.5)",
  },
  teal: {
    fill: "rgba(80, 200, 210, 0.08)",
    fillMid: "rgba(100, 210, 220, 0.04)",
    border: "rgba(90, 200, 220, 0.2)",
    glow: "rgba(80, 200, 210, 0.06)",
    rimStart: "hsla(185, 70%, 65%, 0.08)",
    rimMid: "hsla(175, 80%, 60%, 0.12)",
    rimEnd: "hsla(190, 65%, 70%, 0.06)",
    shine: "rgba(200, 240, 245, 0.35)",
    popColor: "hsla(185, 75%, 60%, 0.8)",
    popGlow: "hsla(185, 70%, 65%, 0.5)",
  },
  amber: {
    fill: "rgba(240, 180, 60, 0.08)",
    fillMid: "rgba(245, 195, 90, 0.04)",
    border: "rgba(240, 180, 70, 0.2)",
    glow: "rgba(240, 180, 60, 0.06)",
    rimStart: "hsla(38, 85%, 65%, 0.08)",
    rimMid: "hsla(30, 90%, 60%, 0.12)",
    rimEnd: "hsla(42, 80%, 70%, 0.06)",
    shine: "rgba(255, 235, 180, 0.35)",
    popColor: "hsla(38, 90%, 60%, 0.8)",
    popGlow: "hsla(38, 85%, 65%, 0.5)",
  },
};

const themes: CollectionTheme[] = ["rose", "sage", "teal", "amber"];

// How close to a product card before the bubble "sticks" (in px)
const PRODUCT_PROXIMITY = 60;

interface BubbleData {
  id: number;
  x: number;
  y: number;
  size: number;
  vx: number;
  vy: number;
  hueShift: number;
  theme: CollectionTheme;
  nearCard: boolean;
  popped: boolean;
}

interface PoppingBubble {
  id: number;
  x: number;
  y: number;
  size: number;
  theme: CollectionTheme;
}

// Keep the export so existing imports don't break
export const productCardRefs = new Map<string, HTMLDivElement>();

// Check if a bubble center is within a product card bounding box + margin
const isBubbleNearProductCard = (bx: number, by: number, bSize: number): boolean => {
  const bcx = bx + bSize / 2;
  const bcy = by + bSize / 2;
  for (const el of productCardRefs.values()) {
    const rect = el.getBoundingClientRect();
    const expandedLeft = rect.left - PRODUCT_PROXIMITY;
    const expandedRight = rect.right + PRODUCT_PROXIMITY;
    const expandedTop = rect.top - PRODUCT_PROXIMITY;
    const expandedBottom = rect.bottom + PRODUCT_PROXIMITY;
    if (bcx >= expandedLeft && bcx <= expandedRight && bcy >= expandedTop && bcy <= expandedBottom) {
      return true;
    }
  }
  return false;
};

const FloatingBubbles = ({ count: defaultCount }: { count?: number }) => {
  // Use a ref for the bubble physics data to avoid React re-renders on every frame
  const bubblesData = useRef<BubbleData[]>([]);
  // We only use state for the initial render of the DOM nodes
  const [renderedBubbles, setRenderedBubbles] = useState<BubbleData[]>([]);
  
  const [poppingBubbles, setPoppingBubbles] = useState<PoppingBubble[]>([]);
  
  // A global shield to prevent ghost-clicks on mobile devices from falling through
  // to the product cards right after popping a bubble
  const [clickShieldActive, setClickShieldActive] = useState(false);
  
  const animFrameRef = useRef<number>();
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Refs to the actual DOM elements so we can transform them directly
  const bubbleEls = useRef<Map<number, HTMLDivElement>>(new Map());

  // Set up a function to add/update bubble element refs
  const setBubbleRef = useCallback((id: number, el: HTMLDivElement | null) => {
    if (el) {
      bubbleEls.current.set(id, el);
    } else {
      bubbleEls.current.delete(id);
    }
  }, []);

  // Initialize bubbles
  useEffect(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    
    // Determine responsive bubble count if not explicitly provided
    let actualCount = defaultCount;
    if (!actualCount) {
      if (w < 640) actualCount = 12;       // Mobile
      else if (w < 1024) actualCount = 15; // Tablet
      else actualCount = 25;               // Desktop
    }

    const initial: BubbleData[] = [];
    
    for (let i = 0; i < actualCount; i++) {
      let x = 0, y = 0, size = 22 + Math.random() * 30;
      let isSafe = false;
      let attempts = 0;
      
      // Try to find a spawn position that isn't already near a product card
      // After 20 attempts, just spawn it anyway to prevent infinite loops
      while (!isSafe && attempts < 20) {
        x = Math.random() * (w - 60) + 30;
        y = Math.random() * (h - 60) + 30;
        
        // Use a slightly smaller proximity check for spawning so they can start somewhat close but not ON it
        // We'll temporarily hijack the isBubbleNearProductCard by modifying the size param
        isSafe = !isBubbleNearProductCard(x, y, size * 0.5); 
        attempts++;
      }

      initial.push({
        id: i,
        x,
        y,
        size,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        hueShift: Math.random() * 360,
        theme: themes[Math.floor(Math.random() * themes.length)],
        nearCard: false,
        popped: false,
      });
    }
    
    bubblesData.current = initial;
    setRenderedBubbles(initial);
  }, [defaultCount]);

  // Main animation loop — directly mutates DOM!
  useEffect(() => {
    const animate = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      
      // We only update bubbles that haven't been popped
      for (let i = 0; i < bubblesData.current.length; i++) {
        const b = bubblesData.current[i];
        if (b.popped) continue;
        
        b.x += b.vx;
        b.y += b.vy;

        // Add very subtle wobble for organic soap bubble feeling
        b.vx += (Math.random() - 0.5) * 0.02;
        b.vy += (Math.random() - 0.5) * 0.02;

        // Dampen velocity to keep gentle
        b.vx *= 0.999;
        b.vy *= 0.999;

        // Bounce off edges
        if (b.x <= 0 || b.x >= w - b.size) b.vx = -b.vx;
        if (b.y <= 0 || b.y >= h - b.size) b.vy = -b.vy;

        // Clamp
        b.x = Math.max(0, Math.min(w - b.size, b.x));
        b.y = Math.max(0, Math.min(h - b.size, b.y));

        // Check if near product card periodically (doing this every frame is okay since Math is fast, 
        // but could be optimized if needed)
        const isNear = isBubbleNearProductCard(b.x, b.y, b.size);
        b.nearCard = isNear;

        // Update the DOM directly!
        const el = bubbleEls.current.get(b.id);
        if (el) {
          // Use CSS transform for much better performance than setting left/top
          el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0) scale(${isNear ? 1.15 : 1})`;
          
          // Update the box shadow if state changed
          const tc = themeColors[b.theme];
          const shadowAttr = el.getAttribute('data-shadow-state');
          const currentShadowState = isNear ? 'near' : 'far';
          
          if (shadowAttr !== currentShadowState) {
            const bodyEl = el.querySelector('.bubble-body') as HTMLDivElement;
            if (bodyEl) {
              bodyEl.style.boxShadow = isNear
                ? `inset 0 0 ${b.size * 0.3}px ${tc.glow}, 0 2px ${b.size * 0.4}px rgba(0,0,0,0.03), 0 0 ${b.size * 0.5}px ${tc.popGlow}, 0 0 ${b.size}px ${tc.glow}`
                : `inset 0 0 ${b.size * 0.3}px ${tc.glow}, 0 2px ${b.size * 0.4}px rgba(0,0,0,0.03), 0 0 ${b.size * 0.2}px ${tc.glow}`;
            }
            el.setAttribute('data-shadow-state', currentShadowState);
          }
        }
      }
      
      animFrameRef.current = requestAnimationFrame(animate);
    };
    
    animFrameRef.current = requestAnimationFrame(animate);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  // Pop a bubble: mark it popped, remove from DOM via state, show pop animation, respawn later
  const popBubble = useCallback((bubbleId: number) => {
    const bubbleIndex = bubblesData.current.findIndex(b => b.id === bubbleId);
    if (bubbleIndex === -1) return;
    
    const bubble = bubblesData.current[bubbleIndex];
    bubble.popped = true; // Mark as popped instantly to stop physics
    
    // Add to popping state for the explosion animation
    setPoppingBubbles((p) => [
      ...p,
      {
        id: bubble.id + Date.now(), // Generate a unique ID for the pop to avoid key collisions
        x: bubble.x + bubble.size / 2,
        y: bubble.y + bubble.size / 2,
        size: bubble.size,
        theme: bubble.theme,
      },
    ]);

    // Activate click shield to catch ghost clicks on mobile
    setClickShieldActive(true);

    // Update React state to actually unmount the old bubble DOM node
    setRenderedBubbles(prev => {
      const next = [...prev];
      const idx = next.findIndex(b => b.id === bubbleId);
      if (idx !== -1) {
        next.splice(idx, 1);
      }
      return next;
    });

    // Clean up pop animation after it completes
    setTimeout(() => {
      setPoppingBubbles((p) => p.slice(1)); // Remove the oldest pop
    }, 900);

    // Deactivate click shield after 400ms (enough time to catch the ghost click)
    setTimeout(() => {
      setClickShieldActive(false);
    }, 400);

    // Respawn a new bubble after a delay
    setTimeout(() => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const newId = Date.now() + Math.random();
      const size = 22 + Math.random() * 30;
      
      let x = 0, y = 0;
      let isSafe = false;
      let attempts = 0;
      
      while (!isSafe && attempts < 20) {
        x = Math.random() * (w - 60) + 30;
        y = Math.random() * (h - 60) + 30;
        isSafe = !isBubbleNearProductCard(x, y, size * 0.5); 
        attempts++;
      }
      
      const newBubble: BubbleData = {
        id: newId,
        x,
        y,
        size,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        hueShift: Math.random() * 360,
        theme: themes[Math.floor(Math.random() * themes.length)],
        nearCard: false,
        popped: false,
      };
      
      // Add back to physics data
      bubblesData.current.push(newBubble);
      
      // Tell React to render it
      setRenderedBubbles(prev => [...prev, newBubble]);
    }, 3000);
  }, []);

  // Dodge: bubble flees towards the nearest product card
  const dodgeBubble = useCallback((bubbleId: number, pointerX: number, pointerY: number) => {
    const bubble = bubblesData.current.find(b => b.id === bubbleId);
    if (!bubble || bubble.popped) return;

    // If near a product card, don't dodge — let the user pop it
    if (bubble.nearCard) return;

    // Find the closest product card
    let closestCardX = window.innerWidth / 2;
    let closestCardY = window.innerHeight / 2;
    let minCardDist = Infinity;

    for (const el of productCardRefs.values()) {
      const rect = el.getBoundingClientRect();
      const cardCX = rect.left + rect.width / 2;
      const cardCY = rect.top + rect.height / 2;
      
      const dist = Math.sqrt((bubble.x - cardCX) ** 2 + (bubble.y - cardCY) ** 2);
      if (dist < minCardDist) {
        minCardDist = dist;
        closestCardX = cardCX;
        closestCardY = cardCY;
      }
    }

    // Determine the ideal angle: straight towards the closest product card
    let fleeAngle = Math.atan2(closestCardY - bubble.y, closestCardX - bubble.x);
    
    // Add a little randomness so it still feels like a playful, unpredictable bubble
    fleeAngle += (Math.random() - 0.5) * 0.5;

    const dodgeDist = 120 + Math.random() * 80;
    const newX = bubble.x + Math.cos(fleeAngle) * dodgeDist;
    const newY = bubble.y + Math.sin(fleeAngle) * dodgeDist;

    // Clamp to viewport
    const w = window.innerWidth;
    const h = window.innerHeight;
    const clampedX = Math.max(10, Math.min(w - bubble.size - 10, newX));
    const clampedY = Math.max(10, Math.min(h - bubble.size - 10, newY));

    // Update the physics reference directly
    bubble.x = clampedX;
    bubble.y = clampedY;
    bubble.vx = Math.cos(fleeAngle) * 3.0; // Slightly faster to reach the card
    bubble.vy = Math.sin(fleeAngle) * 3.0;
  }, []);

  // Listen for pointer/touch proximity at document level
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent | TouchEvent) => {
      let px: number, py: number;
      if ("touches" in e) {
        px = e.touches[0].clientX;
        py = e.touches[0].clientY;
      } else {
        px = e.clientX;
        py = e.clientY;
      }

      // Find bubbles close to pointer (using the fresh ref data!)
      const closeBubbles = bubblesData.current.filter((b) => {
        if (b.popped) return false;
        const bcx = b.x + b.size / 2;
        const bcy = b.y + b.size / 2;
        const dist = Math.sqrt((bcx - px) ** 2 + (bcy - py) ** 2);
        return dist < b.size * 1.5 + 40;
      });

      if (closeBubbles.length > 0) {
        // Find the absolute closest to the pointer
        let closest = closeBubbles[0];
        let minDist = Infinity;
        
        for (const b of closeBubbles) {
          const dist = Math.sqrt(
            (b.x + b.size / 2 - px) ** 2 + (b.y + b.size / 2 - py) ** 2
          );
          if (dist < minDist) {
            minDist = dist;
            closest = b;
          }
        }

        requestAnimationFrame(() => {
          dodgeBubble(closest.id, px, py);
        });
      }
    };

    document.addEventListener("pointermove", handlePointerMove, { passive: true });
    // @ts-ignore - TS thinks touchmove listener types are wrong
    document.addEventListener("touchmove", handlePointerMove, { passive: true });

    return () => {
      document.removeEventListener("pointermove", handlePointerMove);
      // @ts-ignore
      document.removeEventListener("touchmove", handlePointerMove);
    };
  }, [dodgeBubble]);

  // Handle tap/click — pop if near product card, dodge otherwise
  const handleBubbleTap = useCallback(
    (bubbleId: number, e: React.MouseEvent | React.PointerEvent | React.TouchEvent) => {
      e.stopPropagation();
      e.preventDefault(); // Prevent touch-to-click synthesis on mobile
      
      const bubble = bubblesData.current.find(b => b.id === bubbleId);
      if (!bubble) return;
      
      let clientX, clientY;
      if ('touches' in e && e.touches.length > 0) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      } else {
        clientX = (e as React.MouseEvent).clientX;
        clientY = (e as React.MouseEvent).clientY;
      }
      
      if (bubble.nearCard) {
        popBubble(bubble.id);
      } else {
        dodgeBubble(bubble.id, clientX, clientY);
      }
    },
    [dodgeBubble, popBubble]
  );

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none z-20 overflow-hidden"
    >
      {/* Invisible shield to catch mobile ghost-clicks immediately after popping */}
      {clickShieldActive && (
        <div 
          className="fixed inset-0 z-50 pointer-events-auto" 
          style={{ touchAction: "none" }}
          onClick={(e) => { e.stopPropagation(); e.preventDefault(); }}
          onTouchStart={(e) => { e.stopPropagation(); e.preventDefault(); }}
          onPointerDown={(e) => { e.stopPropagation(); e.preventDefault(); }}
        />
      )}

      {/* Floating soap bubbles */}
      {renderedBubbles.map((b) => {
        const tc = themeColors[b.theme];
        // We initialize the position to 0,0 and let the animate loop translate3d it instantly.
        return (
          <div
            key={b.id}
            ref={(el) => setBubbleRef(b.id, el)}
            className="absolute rounded-full cursor-pointer pointer-events-auto"
            data-shadow-state="far"
            style={{
              left: 0,
              top: 0,
              transform: `translate3d(${b.x}px, ${b.y}px, 0)`,
              width: b.size,
              height: b.size,
              // Add a hardware acceleration hint and a transition for scale/transform changes smoothly via dodge
              transition: "transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
              willChange: "transform", 
              touchAction: "none", // Prevent browser handling of gestures on the bubble
            }}
            onPointerDownCapture={(e) => handleBubbleTap(b.id, e)}
            onClickCapture={(e) => {
              e.stopPropagation();
              e.preventDefault();
            }}
          >
            {/* Soap bubble body */}
            <div
              className="bubble-body absolute inset-0 rounded-full transition-shadow duration-300"
              style={{
                background: `radial-gradient(circle at 30% 30%, 
                  ${tc.fill} 0%, 
                  ${tc.fillMid} 40%, 
                  rgba(255,255,255,0.01) 70%,
                  transparent 100%)`,
                border: `1.5px solid ${tc.border}`,
                boxShadow: `inset 0 0 ${b.size * 0.3}px ${tc.glow}, 0 2px ${b.size * 0.4}px rgba(0,0,0,0.03), 0 0 ${b.size * 0.2}px ${tc.glow}`,
              }}
            />

            {/* Colored rim glow */}
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background: `conic-gradient(
                  from ${b.hueShift}deg,
                  ${tc.rimStart},
                  ${tc.rimMid},
                  ${tc.rimEnd},
                  ${tc.rimMid},
                  ${tc.rimStart}
                )`,
                mask: `radial-gradient(circle, transparent 60%, black 75%, black 100%)`,
                WebkitMask: `radial-gradient(circle, transparent 60%, black 75%, black 100%)`,
              }}
            />

            {/* Primary bright glare — top left crescent */}
            <div
              className="absolute rounded-full"
              style={{
                width: b.size * 0.4,
                height: b.size * 0.2,
                top: b.size * 0.1,
                left: b.size * 0.12,
                background:
                  "linear-gradient(180deg, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.25) 50%, rgba(255,255,255,0) 100%)",
                borderRadius: "50%",
                transform: "rotate(-25deg)",
                filter: "blur(0.8px)",
              }}
            />

            {/* Small bright dot — secondary specular highlight */}
            <div
              className="absolute rounded-full"
              style={{
                width: b.size * 0.14,
                height: b.size * 0.1,
                bottom: b.size * 0.16,
                right: b.size * 0.18,
                background: "rgba(255,255,255,0.7)",
                borderRadius: "50%",
                filter: "blur(0.5px)",
              }}
            />
          </div>
        );
      })}

      {/* Pop explosion effects */}
      <AnimatePresence>
        {poppingBubbles.map((pb) => {
          const tc = themeColors[pb.theme];
          return (
            <motion.div
              key={`pop-${pb.id}`}
              className="absolute pointer-events-none"
              style={{
                left: pb.x,
                top: pb.y,
                transform: "translate(-50%, -50%)",
              }}
              initial={{ opacity: 1 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.85 }}
            >
              {/* Burst ring */}
              <motion.div
                className="absolute rounded-full"
                style={{
                  width: pb.size,
                  height: pb.size,
                  left: -pb.size / 2,
                  top: -pb.size / 2,
                  border: `2px solid ${tc.popGlow}`,
                }}
                initial={{ scale: 0.8, opacity: 1 }}
                animate={{ scale: 3.5, opacity: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              />

              {/* Second burst ring — slightly delayed */}
              <motion.div
                className="absolute rounded-full"
                style={{
                  width: pb.size * 0.7,
                  height: pb.size * 0.7,
                  left: -(pb.size * 0.35),
                  top: -(pb.size * 0.35),
                  border: `1.5px solid ${tc.popColor}`,
                }}
                initial={{ scale: 0.5, opacity: 0.8 }}
                animate={{ scale: 2.8, opacity: 0 }}
                transition={{ duration: 0.45, ease: "easeOut", delay: 0.05 }}
              />

              {/* Water droplet particles */}
              {Array.from({ length: 14 }).map((_, i) => {
                const angle = (i / 14) * Math.PI * 2 + Math.random() * 0.3;
                const dist = 25 + Math.random() * 40;
                const dropSize = 3 + Math.random() * 5;
                return (
                  <motion.div
                    key={i}
                    className="absolute rounded-full"
                    style={{
                      width: dropSize,
                      height: dropSize,
                      background: `radial-gradient(circle, ${tc.popColor}, ${tc.popGlow})`,
                      boxShadow: `0 0 4px ${tc.popGlow}`,
                    }}
                    initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                    animate={{
                      x: Math.cos(angle) * dist,
                      y: Math.sin(angle) * dist + 12, // gravity
                      opacity: 0,
                      scale: 0.15,
                    }}
                    transition={{
                      duration: 0.4 + Math.random() * 0.3,
                      ease: "easeOut",
                    }}
                  />
                );
              })}

              {/* Tiny mist/spray particles */}
              {Array.from({ length: 8 }).map((_, i) => {
                const angle = (i / 8) * Math.PI * 2 + Math.random();
                const dist = 12 + Math.random() * 18;
                return (
                  <motion.div
                    key={`mist-${i}`}
                    className="absolute rounded-full"
                    style={{
                      width: 2 + Math.random() * 3,
                      height: 2 + Math.random() * 3,
                      background: "rgba(255, 255, 255, 0.7)",
                    }}
                    initial={{ x: 0, y: 0, opacity: 0.9, scale: 1 }}
                    animate={{
                      x: Math.cos(angle) * dist * 0.7,
                      y: Math.sin(angle) * dist * 0.7,
                      opacity: 0,
                      scale: 0,
                    }}
                    transition={{
                      duration: 0.3 + Math.random() * 0.2,
                      ease: "easeOut",
                    }}
                  />
                );
              })}

              {/* Central flash */}
              <motion.div
                className="absolute rounded-full"
                style={{
                  width: pb.size * 0.7,
                  height: pb.size * 0.7,
                  left: -(pb.size * 0.35),
                  top: -(pb.size * 0.35),
                  background: `radial-gradient(circle,
                    rgba(255,255,255,0.6),
                    ${tc.popGlow},
                    transparent)`,
                }}
                initial={{ scale: 0.5, opacity: 1 }}
                animate={{ scale: 3, opacity: 0 }}
                transition={{ duration: 0.35 }}
              />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};

export default FloatingBubbles;
