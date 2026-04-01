'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, useMotionValue, useMotionTemplate } from 'framer-motion';
import { EvervaultBackground } from '@/components/ui/evervault-background';
import { HoverSliderDemo } from '@/components/ui/hover-slider';
import Image from 'next/image';
import { AboutCard } from '@/components/about-card';

function cn(...classes: (string | undefined | null | boolean)[]): string {
  return classes.filter(Boolean).join(" ");
}

const CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0011001100110011"
const TYPING_WORDS = ['Software', 'Systems', 'Impact']

const SCOREBOARD_WORDS = ["DIGITAL", "STUDIO", "LABS"]
const SCOREBOARD_LETTERS = SCOREBOARD_WORDS.join(" ").split("")

function ScoreboardHeader({ className = "" }: { className?: string }) {
  const [displayText, setDisplayText] = useState([...SCOREBOARD_LETTERS])
  const animationRef = useRef<{ [key: string]: NodeJS.Timeout }>({})

  const startAnimation = useCallback(() => {
    // Clear any existing animations
    Object.values(animationRef.current).forEach((timeout) => clearTimeout(timeout))
    animationRef.current = {}

    // Calculate total animation duration
    const baseDelay = 60 // Base delay between letter animations (slower stagger)
    const letterDuration = 1200 // How long each letter takes to settle

    // Animate all letters
    SCOREBOARD_LETTERS.forEach((targetChar, index) => {
      // Skip spaces - they stay as spaces
      if (targetChar === " ") {
        setDisplayText((prev) => {
          const newText = [...prev]
          newText[index] = " "
          return newText
        })
        return
      }

      // Add random variation to settle time (±400ms)
      const randomVariation = (Math.random() - 0.5) * 800
      const settleTime = index * baseDelay + letterDuration + randomVariation
      let startTime: number | null = null

      const animate = (timestamp: number) => {
        if (!startTime) startTime = timestamp
        const elapsed = timestamp - startTime

        // If we've reached the settle time, show the final letter
        if (elapsed >= settleTime) {
          setDisplayText((prev) => {
            const newText = [...prev]
            newText[index] = targetChar
            return newText
          })
          return
        }

        // Otherwise show a random character (but stay in same position)
        setDisplayText((prev) => {
          const newText = [...prev]
          newText[index] = CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)]
          return newText
        })

        // Continue animation
        animationRef.current[index] = setTimeout(() => {
          requestAnimationFrame(animate)
        }, 45)
      }

      // Start the animation
      requestAnimationFrame(animate)
    })
  }, [])

  const handleMouseEnter = () => {
    startAnimation()
  }

  useEffect(() => {
    const timer = setTimeout(() => startAnimation(), 600);
    return () => clearTimeout(timer);
  }, [startAnimation]);

  return (
    <div 
      className={`h-[80px] flex justify-between items-center px-[4vw] bg-transparent cursor-pointer relative z-20 ${className}`}
      onMouseEnter={handleMouseEnter}
    >
      {displayText.map((char, index) => {
        // Map original letter positions to new positions for D, S, L emphasis
        const originalDIndex = 0; // D in DIGITAL
        const originalSIndex = 8; // S in STUDIO (D-I-G-I-T-A-L-SPACE-S)
        const originalLIndex = 15; // L in LABS (D-I-G-I-T-A-L-SPACE-S-T-U-D-I-O-SPACE-L)
        const isFirstLetter = index === originalDIndex || index === originalSIndex || index === originalLIndex;
        
        return (
          <span 
            key={index}
            className={`
              text-[clamp(12px,0.95vw,20px)] text-black/90 transition-all duration-300
              text-center
              ${isFirstLetter ? 'font-normal' : 'font-extralight'}
            `}
          >
            {char}
          </span>
        );
      })}
    </div>
  )
}

interface TextSplitProps {
  children: string;
  className?: string;
  topClassName?: string;
  bottomClassName?: string;
  maxMove?: number;
  falloff?: number;
}

const TextSplit: React.FC<TextSplitProps> = ({
  children,
  className,
  topClassName,
  bottomClassName,
  maxMove = 50,
  falloff = 0.3,
}) => {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const getOffset = (index: number) => {
    if (hoverIndex === null) return 0;
    const distance = Math.abs(index - hoverIndex);
    return Math.max(0, maxMove * (1 - distance * falloff));
  };

  return (
    <div className={cn("relative flex items-center justify-center gap-[0.06em] pt-[0.06em]", className)}>
      {children.split("").map((char, index) => {
        const offset = getOffset(index);
        const displayChar = char === " " ? "\u00A0" : char;

        return (
          <div
            key={`${char}-${index}`}
            className="relative flex flex-col h-[1em] w-auto leading-none"
            onMouseEnter={() => setHoverIndex(index)}
            onMouseLeave={() => setHoverIndex(null)}
          >
            <motion.span
              initial={false}
              animate={{
                y: `-${offset}%`,
              }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className={cn("overflow-hidden", topClassName)}
            >
              {displayChar}
            </motion.span>

            <motion.span
              initial={false}
              animate={{
                y: `${offset}%`,
              }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className={cn("overflow-hidden", bottomClassName)}
            >
              <span className="block -translate-y-1/2">{displayChar}</span>
            </motion.span>
          </div>
        );
      })}
    </div>
  );
};

interface ProximityGradientTextProps {
  children: string;
  className?: string;
  colors?: string[];
  proximityRadius?: number;
}

const ProximityGradientText: React.FC<ProximityGradientTextProps> = ({
  children,
  className,
  colors = ["#3b82f6", "#ffffff", "#ec4899", "#fbbf24", "#3b82f6"], // Blue, white, pink, yellow
  proximityRadius = 400, // Larger detection radius
}) => {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const opacity = useMotionValue(0);

  React.useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        mouseX.set(x);
        mouseY.set(y);
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const distance = Math.sqrt(
          Math.pow(x - centerX, 2) + Math.pow(y - centerY, 2)
        );
        
        if (distance < proximityRadius) {
          opacity.set(1);
        } else {
          opacity.set(0);
        }
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [proximityRadius, mouseX, mouseY, opacity]);

  const maskImage = useMotionTemplate`radial-gradient(circle ${300}px at ${mouseX}px ${mouseY}px, black 0%, black 50%, transparent 80%)`;
  
  const gradientStyle = {
    backgroundImage: `linear-gradient(45deg, ${colors.join(", ")}, ${colors[0]})`,
    backgroundSize: "400% 400%",
  };

  return (
    <div ref={containerRef} className={cn("relative w-full h-full", className)}>
      {/* Base black text - always visible */}
      <h2 className="text-[clamp(48px,6vw,80px)] font-light leading-[1.0] tracking-tighter text-left text-black relative z-10">
        {children}
      </h2>
      
      {/* Animated gradient text with cursor mask - colors moving and swirling */}
      <motion.div
        className="absolute inset-0 z-30 pointer-events-none"
        style={{
          WebkitMask: maskImage,
          mask: maskImage,
          opacity: opacity
        }}
        transition={{
          duration: 0.3,
          ease: "easeOut"
        }}
      >
        <motion.h2
          className="text-[clamp(48px,6vw,80px)] font-light leading-[1.0] tracking-tighter text-left text-transparent"
          style={{
            ...gradientStyle,
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
          }}
          animate={{
            backgroundPosition: [
              "0% 0%",
              "100% 0%",
              "100% 100%", 
              "0% 100%",
              "50% 50%",
              "0% 0%"
            ],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          {children}
        </motion.h2>
      </motion.div>
      
      {/* Subtle always-on gradient effect for better visibility */}
      <motion.div
        className="absolute inset-0 z-20 pointer-events-none opacity-10"
      >
        <motion.h2
          className="text-[clamp(48px,6vw,80px)] font-light leading-[1.0] tracking-tighter text-left text-transparent"
          style={{
            ...gradientStyle,
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
          }}
          animate={{
            backgroundPosition: [
              "0% 0%",
              "25% 25%",
              "50% 50%", 
              "75% 75%",
              "100% 100%",
              "0% 0%"
            ],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          {children}
        </motion.h2>
      </motion.div>
    </div>
  );
};

interface ImageMosaicProps {
  className?: string;
}

interface DSLLetterProps {
  letter: string;
}

const DSLLetter: React.FC<DSLLetterProps> = ({ letter }) => {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const opacity = useMotionValue(0);

  const proximityRadius = 200;
  const colors = ["#3b82f6", "#ec4899", "#fbbf24", "#3b82f6"];

  React.useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        mouseX.set(x);
        mouseY.set(y);
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const distance = Math.sqrt(
          Math.pow(x - centerX, 2) + Math.pow(y - centerY, 2)
        );
        
        if (distance < proximityRadius) {
          opacity.set(1);
        } else {
          opacity.set(0);
        }
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [proximityRadius, mouseX, mouseY, opacity]);

  const maskImage = useMotionTemplate`radial-gradient(circle ${300}px at ${mouseX}px ${mouseY}px, black 0%, black 50%, transparent 80%)`;
  
  const gradientStyle = {
    backgroundImage: `linear-gradient(45deg, ${colors.join(", ")}, ${colors[0]})`,
    backgroundSize: "400% 400%",
  };

  return (
    <div ref={containerRef} className="relative text-[clamp(48px,5vw,72px)] font-light leading-none">
      {/* Base black text - always visible */}
      <span className="block text-black relative z-10">
        {letter}
      </span>
      
      {/* Animated gradient text with cursor mask - colors moving and swirling */}
      <motion.div
        className="absolute inset-0 z-30 pointer-events-none"
        style={{
          WebkitMask: maskImage,
          mask: maskImage,
          opacity: opacity
        }}
        transition={{
          duration: 0.3,
          ease: "easeOut"
        }}
      >
        <motion.span
          className="block text-[clamp(48px,5vw,72px)] font-light leading-none text-transparent"
          style={{
            ...gradientStyle,
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
          }}
          animate={{
            backgroundPosition: [
              "0% 0%",
              "100% 0%",
              "100% 100%", 
              "0% 100%",
              "50% 50%",
              "0% 0%"
            ],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          {letter}
        </motion.span>
      </motion.div>
      
      {/* Subtle always-on gradient effect for better visibility */}
      <motion.div
        className="absolute inset-0 z-20 pointer-events-none opacity-10"
      >
        <motion.span
          className="block text-[clamp(48px,5vw,72px)] font-light leading-none text-transparent"
          style={{
            ...gradientStyle,
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
          }}
          animate={{
            backgroundPosition: [
              "0% 0%",
              "25% 25%",
              "50% 50%", 
              "75% 75%",
              "100% 100%",
              "0% 0%"
            ],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          {letter}
        </motion.span>
      </motion.div>
    </div>
  );
};

// Contact ("Let's create") mosaic: 5 Cloudinary portfolio tiles + 7 filler photos (candid / build-focused, not glossy stock)
const WORK_MOSAIC_IMAGES = [
  {
    src: "https://res.cloudinary.com/dsdfgoqow/image/upload/f_auto,q_auto,w_1200/v1773841883/Theforce-scs_jstkme.jpg",
    alt: "The Force — product screenshot",
    aspectRatio: "aspect-[16/9]",
    width: 1200,
    height: 675,
  },
  {
    src: "https://res.cloudinary.com/dsdfgoqow/image/upload/f_auto,q_auto,w_900/v1773841961/Remindpay-dash-scs_vibo92.jpg",
    alt: "Remindpay — dashboard",
    aspectRatio: "aspect-[3/4]",
    width: 900,
    height: 1200,
  },
  {
    src: "https://res.cloudinary.com/dsdfgoqow/image/upload/f_auto,q_auto,w_1000/v1773841834/Untitled_4_fopjsf.jpg",
    alt: "Studio work sample",
    aspectRatio: "aspect-[4/3]",
    width: 1000,
    height: 750,
  },
  {
    src: "https://res.cloudinary.com/dsdfgoqow/image/upload/f_auto,q_auto,w_1200/v1773841765/remindpay-SCS_rnvn6w.jpg",
    alt: "Remindpay — interface",
    aspectRatio: "aspect-[5/3]",
    width: 1200,
    height: 720,
  },
  {
    src: "https://res.cloudinary.com/dsdfgoqow/image/upload/f_auto,q_auto,w_900/v1773841563/JM_Website_Pic_uix4nz.jpg",
    alt: "JM — website",
    aspectRatio: "aspect-[3/4]",
    width: 900,
    height: 1200,
  },
]

/** Filler imagery until more client shots arrive: low-key workspaces, real build context */
const MOSAIC_STOCK_IMAGES = [
  {
    src: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1000&q=80",
    alt: "Engineering — shipping code",
    aspectRatio: "aspect-[16/9]",
    width: 1000,
    height: 563,
  },
  {
    src: "https://images.unsplash.com/photo-1531403009284-440f080d781e?auto=format&fit=crop&w=900&q=80",
    alt: "Product — sketches and iteration",
    aspectRatio: "aspect-[3/4]",
    width: 900,
    height: 1200,
  },
  {
    src: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1000&q=80",
    alt: "Team — working session",
    aspectRatio: "aspect-[4/3]",
    width: 1000,
    height: 750,
  },
  {
    src: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=900&q=80",
    alt: "Deep work at the desk",
    aspectRatio: "aspect-[3/4]",
    width: 900,
    height: 1200,
  },
  {
    src: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1000&q=80",
    alt: "Build — laptop and tooling",
    aspectRatio: "aspect-[16/9]",
    width: 1000,
    height: 563,
  },
  {
    src: "https://images.unsplash.com/photo-1587620962725-abab7fe55159?auto=format&fit=crop&w=1000&q=80",
    alt: "IDE — focus mode",
    aspectRatio: "aspect-[5/3]",
    width: 1000,
    height: 600,
  },
  {
    src: "https://images.unsplash.com/photo-1573164713714-d95e436ab8d6?auto=format&fit=crop&w=1000&q=80",
    alt: "Engineer at work — multiple displays",
    aspectRatio: "aspect-[4/3]",
    width: 1000,
    height: 750,
  },
]

/** Left (scrolls down): 3 portfolio + 3 stock */
const DESIGN_IMAGES = [
  WORK_MOSAIC_IMAGES[0],
  WORK_MOSAIC_IMAGES[1],
  WORK_MOSAIC_IMAGES[2],
  MOSAIC_STOCK_IMAGES[0],
  MOSAIC_STOCK_IMAGES[1],
  MOSAIC_STOCK_IMAGES[2],
]

/**
 * Right (scrolls up): 2 portfolio + 4 stock, mixed tile shapes so it doesn’t mirror the left strip
 */
const RIGHT_COLUMN_IMAGES = [
  { ...WORK_MOSAIC_IMAGES[3], aspectRatio: "aspect-[16/9]", width: 1200, height: 675 },
  { ...WORK_MOSAIC_IMAGES[4], aspectRatio: "aspect-[4/3]", width: 1000, height: 750 },
  { ...MOSAIC_STOCK_IMAGES[3], aspectRatio: "aspect-[16/9]", width: 1000, height: 563 },
  { ...MOSAIC_STOCK_IMAGES[4], aspectRatio: "aspect-[3/4]", width: 900, height: 1200 },
  { ...MOSAIC_STOCK_IMAGES[5], aspectRatio: "aspect-[3/4]", width: 900, height: 1200 },
  MOSAIC_STOCK_IMAGES[6],
]

const ImageMosaic: React.FC<ImageMosaicProps> = ({ className }) => {
  const leftColumnRef = React.useRef<HTMLDivElement>(null);
  const rightColumnRef = React.useRef<HTMLDivElement>(null);
  const leftScrollY = React.useRef(0);
  const rightScrollY = React.useRef(0);
  const rafIdRef = React.useRef<number | null>(null);
  const lastTsRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    const SPEED_LEFT = 18; // px/sec down
    const SPEED_RIGHT = 20; // px/sec up

    const step = (ts: number) => {
      const last = lastTsRef.current ?? ts;
      const dt = (ts - last) / 1000; // seconds
      lastTsRef.current = ts;

      leftScrollY.current += SPEED_LEFT * dt;
      rightScrollY.current -= SPEED_RIGHT * dt;

      if (leftColumnRef.current) {
        const leftHeight = Math.max(1, leftColumnRef.current.scrollHeight / 3);
        leftScrollY.current = leftScrollY.current % leftHeight;
        leftColumnRef.current.style.willChange = 'transform';
        leftColumnRef.current.style.transform = `translate3d(0, -${leftScrollY.current}px, 0)`;
      }

      if (rightColumnRef.current) {
        const rightHeight = Math.max(1, rightColumnRef.current.scrollHeight / 3);
        rightScrollY.current = ((rightScrollY.current % rightHeight) + rightHeight) % rightHeight;
        rightColumnRef.current.style.willChange = 'transform';
        rightColumnRef.current.style.transform = `translate3d(0, -${rightScrollY.current}px, 0)`;
      }

      rafIdRef.current = requestAnimationFrame(step);
    };

    rafIdRef.current = requestAnimationFrame(step);
    return () => {
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
      lastTsRef.current = null;
    };
  }, []);

  return (
    <div className={cn("w-full h-full bg-transparent relative", className)}>
      <div className="flex h-full gap-4 relative" style={{ height: 'calc(100% + 20rem)', transform: 'translateY(-10rem)' }}>
        {/* Left Column - Scrolling Down */}
        <div className="w-1/2 relative">
          <motion.div
            ref={leftColumnRef}
            className="flex flex-col gap-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
          >
            {/* Triple images for smoother infinite scroll */}
            {[...DESIGN_IMAGES, ...DESIGN_IMAGES, ...DESIGN_IMAGES].map((image, index) => (
              <motion.div
                key={`left-${index}`}
                className={cn(
                  "relative overflow-hidden rounded-lg",
                  image.aspectRatio,
                  "w-full flex-shrink-0"
                )}
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  width={image.width}
                  height={image.height}
                  className="w-full h-full object-cover grayscale opacity-80 hover:grayscale-0 hover:opacity-100 transition-all duration-700"
                  loading="lazy"
                />
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Right Column - Scrolling Up */}
        <div className="w-1/2 relative">
          <motion.div
            ref={rightColumnRef}
            className="flex flex-col gap-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
          >
            {[...RIGHT_COLUMN_IMAGES, ...RIGHT_COLUMN_IMAGES, ...RIGHT_COLUMN_IMAGES].map((image, index) => (
              <motion.div
                key={`right-${index}`}
                className={cn(
                  "relative overflow-hidden rounded-lg",
                  image.aspectRatio,
                  "w-full flex-shrink-0"
                )}
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  width={image.width}
                  height={image.height}
                  className="w-full h-full object-cover grayscale opacity-80 hover:grayscale-0 hover:opacity-100 transition-all duration-700"
                  loading="lazy"
                />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

// DSL Animation Component for Footer
const DSLAnimation = () => {
  const [isHovering, setIsHovering] = useState(false);
  const [animationStage, setAnimationStage] = useState(0);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Get the DSL area position (responsive to screen size) - closer to edge to match About Us
      const dslAreaX = window.innerWidth <= 480 ? 24 : window.innerWidth <= 768 ? 32 : 48; // Closer to edge
      const dslAreaY = window.innerWidth <= 480 ? 24 : window.innerWidth <= 768 ? 32 : 48; // Closer to edge

      // Define the vertical DSL area (where stacked letters occupy) - adjusted for tighter spacing
      const verticalDSLArea = {
        left: dslAreaX - 30, // Adjusted hover area
        right: dslAreaX + 30,
        top: dslAreaY - 15, // More forgiving hover area
        bottom: dslAreaY + 90, // Extended for 3 letters with tighter spacing
      };

      // Check if cursor is directly over the vertical DSL area
      const isOverVerticalDSL =
        e.clientX >= verticalDSLArea.left &&
        e.clientX <= verticalDSLArea.right &&
        e.clientY >= verticalDSLArea.top &&
        e.clientY <= verticalDSLArea.bottom;

      setIsHovering(isOverVerticalDSL);
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Animation sequence on hover
  useEffect(() => {
    if (isHovering) {
      // Start the full animation sequence with smoother timing
      setAnimationStage(1); // Start falling
      
      const timer1 = setTimeout(() => setAnimationStage(2), 300); // Extended fall phase
      const timer2 = setTimeout(() => setAnimationStage(3), 600); // Extended bounce phase  
      const timer3 = setTimeout(() => setAnimationStage(4), 900); // Extended final position
      
      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
        clearTimeout(timer3);
      };
    } else {
      // Return to stacked position with delay to prevent glitches
      const timer = setTimeout(() => setAnimationStage(0), 150);
      return () => clearTimeout(timer);
    }
  }, [isHovering]);

  // Use animation stage for positioning
  const currentStage = animationStage;

  const getLetterAnimation = (letterIndex: number, stage: number) => {
    // D = index 0, S = index 1, L = index 2

    // Base stacked positions - tighter spacing to match About Us section
    const stackedPositions = [
      { x: 0, y: 0 },   // D at top (FIXED ANCHOR POINT)
      { x: 0, y: 60 },  // S in middle (reduced from 80 to 60)
      { x: 0, y: 120 }  // L at bottom (reduced from 160 to 120)
    ];

    // Horizontal positions - D stays fixed, S and L move to align with D horizontally
    const horizontalPositions = [
      { x: 0, y: 0 },    // D NEVER MOVES - stays at anchor point
      { x: 60, y: 0 },   // S moves right and up to align with D (reduced from 80 to 60)
      { x: 120, y: 0 }   // L moves right and up to align with D (reduced from 160 to 120)
    ];

    // Animation stages
    if (stage === 0) {
      // Initial stacked position
      return stackedPositions[letterIndex];
    }

    // D never moves - always stays at its fixed position
    if (letterIndex === 0) {
      return stackedPositions[0]; // D always stays at (0,0)
    }

    const stacked = stackedPositions[letterIndex];
    const horizontal = horizontalPositions[letterIndex];

    // Animation sequence positions for S and L only
    if (stage === 1) {
      // Start movement - slight shift
      return {
        x: stacked.x + (horizontal.x - stacked.x) * 0.1,
        y: stacked.y + (horizontal.y - stacked.y) * 0.1,
        rotate: 0
      };
    }

    if (stage === 2) {
      // Mid animation - 60% towards final position
      return {
        x: stacked.x + (horizontal.x - stacked.x) * 0.6,
        y: stacked.y + (horizontal.y - stacked.y) * 0.6,
        rotate: 0
      };
    }

    if (stage === 3) {
      // Near final - slight overshoot for bounce effect (only S and L)
      const overshoot = 1.05;
      return {
        x: stacked.x + (horizontal.x - stacked.x) * overshoot,
        y: stacked.y + (horizontal.y - stacked.y) * overshoot,
        rotate: 0
      };
    }

    if (stage === 4) {
      // Final position with subtle continuous movement
      const bounceOffset = Math.sin(Date.now() * 0.003 + letterIndex) * 0.5;
      return {
        x: horizontal.x + bounceOffset * 0.02,
        y: horizontal.y + Math.abs(bounceOffset) * 0.02,
        rotate: 0
      };
    }

    // Default fallback to stacked
    return stackedPositions[letterIndex];
  };

  const letters = ["D", "S", "L"];

  return (
    <div className="absolute left-4 top-4 md:left-[3rem] md:top-[3rem] z-30">
      <div className="relative w-[180px] h-[180px]">
        {letters.map((letter, index) => (
          <motion.div
            key={letter}
            className="absolute text-[clamp(48px,5vw,72px)] font-light text-white leading-none select-none cursor-pointer"
            style={{
              width: "60px",
              height: "60px", 
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            animate={getLetterAnimation(index, currentStage)}
            transition={{
              type: "spring",
              stiffness: 60,
              damping: 25,
              duration: 0.8,
            }}
          >
            {letter}
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default function Home() {




  // About section expandable cards
  const [expandedAboutCard, setExpandedAboutCard] = useState<'technical' | 'methodology' | null>(null);

  // Work / AlexBox: hide \work label when 3D scene is in immersive mode
  const [workAlexboxImmersive, setWorkAlexboxImmersive] = useState(false);
  useEffect(() => {
    const h = (e: Event) => {
      const ce = e as CustomEvent<{ active: boolean }>;
      if (ce.detail && typeof ce.detail.active === "boolean") {
        setWorkAlexboxImmersive(ce.detail.active);
      }
    };
    window.addEventListener("dsl-alexbox-immersive", h);
    return () => window.removeEventListener("dsl-alexbox-immersive", h);
  }, []);

  // Typing animation state
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [currentText, setCurrentText] = useState('');
  const [isTyping, setIsTyping] = useState(true);
  const [typingStarted, setTypingStarted] = useState(false);

  // Start typing animation after footer comes into view
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !typingStarted) {
          setTimeout(() => {
            setTypingStarted(true);
          }, 800);
        }
      },
      { threshold: 0.3 }
    );

    const footerElement = document.getElementById('footer');
    if (footerElement) {
      observer.observe(footerElement);
    }

    return () => observer.disconnect();
  }, [typingStarted]);

  // Main typing logic
  useEffect(() => {
    if (!typingStarted) return;

    const currentWord = TYPING_WORDS[currentWordIndex];
    let timeoutId: NodeJS.Timeout;

    if (isTyping) {
      // Typing forward
      if (currentText.length < currentWord.length) {
        timeoutId = setTimeout(() => {
          setCurrentText(currentWord.slice(0, currentText.length + 1));
        }, 80 + Math.random() * 60);
      } else {
        // Pause at end of word
        timeoutId = setTimeout(() => {
          setIsTyping(false);
        }, 1200 + Math.random() * 400);
      }
    } else {
      // Typing backward
      if (currentText.length > 0) {
        timeoutId = setTimeout(() => {
          setCurrentText(currentText.slice(0, -1));
        }, 40 + Math.random() * 30);
      } else {
        // Move to next word
        timeoutId = setTimeout(() => {
          setCurrentWordIndex((prev) => (prev + 1) % TYPING_WORDS.length);
          setIsTyping(true);
        }, 300 + Math.random() * 200);
      }
    }

    return () => clearTimeout(timeoutId);
  }, [currentText, isTyping, currentWordIndex, typingStarted]);



  // Set viewport height for mobile
  useEffect(() => {
    const vh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty('--vh', `${vh}px`);

    const handleResize = () => {
        const vh = window.innerHeight * 0.01;
        document.documentElement.style.setProperty('--vh', `${vh}px`);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);



  return (
    <div className="scroll-container">
      
      {/* Section 1: Hero */}
      <section id="home" className="section-container bg-[#F8F9FA] relative">
        
        {/* Evervault Background Effect - only on hero section */}
        <EvervaultBackground />
        
        {/* Header Letters with Scoreboard Effect */}
        <ScoreboardHeader />

        <div className="relative flex-1 z-10 flex flex-col justify-between h-full px-[4vw] pt-[12vh] pb-[5vh] md:block md:p-0">
          
          {/* Main Headline */}
          <div className="md:absolute md:left-[4vw] md:top-[15vh]">
            <h1 className="text-[clamp(32px,5.2vw,108px)] font-extralight leading-[1.05] tracking-[-0.02em] text-black max-w-[85vw] md:max-w-[65vw]">
              We build the technical infrastructure for the next generation of industry leaders.
            </h1>
          </div>

          {/* Start a Project - bottom right */}
          <a
            href="#contact"
            className="absolute right-[4vw] bottom-[8vh] text-black text-[13px] font-normal tracking-[0.08em] uppercase underline hover:text-black/80 transition-colors duration-300 md:block"
          >
            Start a Project
          </a>

          {/* Desktop Body Text Paragraph */}
          <div className="absolute right-[4vw] w-[30vw] max-w-[360px] hidden md:block" style={{ top: 'calc(40vh + 1.5in)' }}>
            <p className="text-[14px] font-light leading-[1.7] text-black/80">
              Digital Studio Labs is a San Francisco-based engineering firm. From AI automation to custom web platforms, we architect, instrument, and scale the systems that define ambitious companies.
            </p>
          </div>

          {/* Mobile Body Text Paragraph */}
          <div className="md:hidden mt-auto mb-8 w-full max-w-[380px]">
             <p className="text-[14px] font-light leading-[1.7] text-black/80">
              Digital Studio Labs is a San Francisco-based engineering firm. From AI automation to custom web platforms, we architect, instrument, and scale the systems that define ambitious companies.
            </p>
          </div>

          {/* Navigation */}
          <nav className="md:absolute md:left-[4vw] md:bottom-[8vh]">
            <ul className="space-y-[10px]">
              <li><a href="#about" className="text-[13px] font-light tracking-[0.05em] uppercase text-black/70 hover:text-black hover:tracking-[0.1em] transition-all duration-300 underline-offset-4">About</a></li>
              <li><a href="#companies" className="text-[13px] font-light tracking-[0.05em] uppercase text-black/70 hover:text-black hover:tracking-[0.1em] transition-all duration-300 underline-offset-4">Work</a></li>
              <li><a href="#about-overview" className="text-[13px] font-light tracking-[0.05em] uppercase text-black/70 hover:text-black hover:tracking-[0.1em] transition-all duration-300 underline-offset-4">Team</a></li>
              <li><a href="#contact" className="text-[13px] font-light tracking-[0.05em] uppercase text-black/70 hover:text-black hover:tracking-[0.1em] transition-all duration-300 underline-offset-4">Contact</a></li>
            </ul>
          </nav>

        </div>
      </section>

      {/* Section 2: About Section */}
      <section id="about" className="section-container">
        <div className="relative w-full h-full bg-black">
          {/* \about label in top left */}
          <div className="absolute left-[4vw] top-[4rem] z-30">
            <TextSplit
              className="text-[clamp(12px,1.4vw,18px)] font-mono text-white/40 tracking-[0.1em]"
              topClassName="text-white/40"
              bottomClassName="text-white/40"
              maxMove={40}
              falloff={0.3}
            >
              \about
            </TextSplit>
          </div>

          {/* Main content area */}
          <div className="absolute inset-0 flex flex-col">
            {/* Top section - Body copy centered, wide block (wider than tall) */}
            <div className="h-[60%] md:h-[58%] bg-black flex items-center justify-center px-5 md:px-[6vw]">
              <div className="text-center w-full max-w-[min(70rem,88vw)] flex items-center justify-center">
                <p className="text-[clamp(13px,1.6vw,19px)] font-light text-white/90 leading-[1.65] md:leading-[1.75] tracking-wide">
                  We believe the best technical foundations are built on trust, not just code. Digital Studio Labs is a specialized partner for founders who need more than a standard development shop. We are the bridge between ambitious concepts and production-ready reality. By viewing code as a craft and partnerships as a long-term investment, we eliminate technical debt before it starts. Whether we are architecting AI automation or custom web platforms, we treat your baseline as our own. We ship with a level of care and empirical rigor that ensures your vision is built to scale.
                </p>
              </div>
            </div>

            {/* Bottom section - Image left, cards right; whole row height expands when a card is open */}
            <motion.div
              className="flex flex-col md:flex-row min-h-0"
              initial={false}
              animate={{ height: expandedAboutCard ? '58%' : '42%' }}
              transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              {/* Left - Abstract image (hidden on mobile to save space) */}
              <div className="hidden md:block w-[50%] h-full relative overflow-hidden shrink-0">
                <Image
                  src="https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&h=800"
                  alt="Digital network visualization"
                  width={1200}
                  height={800}
                  className="w-full h-full object-cover"
                  priority
                />
                <div className="absolute inset-0 bg-black/20" />
              </div>

              {/* Right - Two expandable cards */}
              <div className="w-full md:w-[50%] h-full flex flex-col md:flex-row min-h-0">
                <button
                  type="button"
                  onClick={() => setExpandedAboutCard((c) => (c === 'technical' ? null : 'technical'))}
                  className={`w-full md:w-[50%] flex-1 md:flex-initial md:h-full flex flex-col justify-center px-5 py-3 md:px-8 md:py-6 text-left transition-colors duration-500 group cursor-pointer border-0 ${expandedAboutCard === 'technical' ? 'bg-neutral-900' : 'bg-white hover:bg-neutral-900'}`}
                >
                  <div className="flex items-center space-x-3 mb-2 md:mb-5">
                    <div className={`w-6 h-[1px] transition-all duration-500 ${expandedAboutCard === 'technical' ? 'bg-white/40 w-10' : 'bg-black/30 group-hover:bg-white/40 group-hover:w-10'}`} />
                    <h3 className={`text-[14px] font-normal tracking-[0.04em] transition-colors duration-500 ${expandedAboutCard === 'technical' ? 'text-white' : 'text-black group-hover:text-white'}`}>
                      Technical Excellence
                    </h3>
                  </div>
                  <p className={`text-[13px] font-light leading-[1.7] transition-colors duration-500 ${expandedAboutCard === 'technical' ? 'text-white/70' : 'text-black/60 group-hover:text-white/70'}`}>
                    Production-grade software, AI systems, and automation engineered for measurable impact from day one.
                  </p>
                  {expandedAboutCard === 'technical' && (
                    <p className="text-[13px] font-light text-white/70 leading-[1.7] mt-4">
                      We ship with CI/CD, observability, and security from day one. Stack choices are driven by your constraints and goals, whether that’s Next.js and React, Node backends, or cloud-native infra. Every system is documented, tested, and built to evolve.
                    </p>
                  )}
                </button>

                <div className="h-[0.5px] md:h-full w-full md:w-[0.5px] bg-neutral-200 shrink-0" />

                <button
                  type="button"
                  onClick={() => setExpandedAboutCard((c) => (c === 'methodology' ? null : 'methodology'))}
                  className={`w-full md:w-[50%] flex-1 md:flex-initial md:h-full flex flex-col justify-center px-5 py-3 md:px-8 md:py-6 text-left transition-colors duration-500 group cursor-pointer border-0 ${expandedAboutCard === 'methodology' ? 'bg-neutral-900' : 'bg-white hover:bg-neutral-900'}`}
                >
                  <div className="flex items-center space-x-3 mb-2 md:mb-5">
                    <div className={`w-6 h-[1px] transition-all duration-500 ${expandedAboutCard === 'methodology' ? 'bg-white/40 w-10' : 'bg-black/30 group-hover:bg-white/40 group-hover:w-10'}`} />
                    <h3 className={`text-[14px] font-normal tracking-[0.04em] transition-colors duration-500 ${expandedAboutCard === 'methodology' ? 'text-white' : 'text-black group-hover:text-white'}`}>
                      R&D Methodology
                    </h3>
                  </div>
                  <p className={`text-[13px] font-light leading-[1.7] transition-colors duration-500 ${expandedAboutCard === 'methodology' ? 'text-white/70' : 'text-black/60 group-hover:text-white/70'}`}>
                    Prototype, instrument, iterate. Empirical methodology that turns ambiguity into sustainable business outcomes.
                  </p>
                  {expandedAboutCard === 'methodology' && (
                    <p className="text-[13px] font-light text-white/70 leading-[1.7] mt-4">
                      We establish a baseline, build a minimal prototype, then instrument and measure. Data guides the next iteration: no big-bang releases. This reduces risk and keeps outcomes aligned with your vision as requirements evolve.
                    </p>
                  )}
                </button>
              </div>
            </motion.div>
          </div>

        </div>
      </section>

      {/* Section 3: About Us content card */}
      <section id="companies" className="section-container">
        <div className="relative w-full h-full">
          {/* \work label in top left corner (desktop only) */}
          <div
            className={cn(
              "hidden md:block absolute left-[4vw] top-[4rem] z-30 transition-opacity duration-500",
              workAlexboxImmersive ? "opacity-0 pointer-events-none" : "opacity-100",
            )}
          >
            <TextSplit
              className="text-[clamp(12px,1.4vw,18px)] font-mono text-black/35 tracking-[0.1em]"
              topClassName="text-black/35"
              bottomClassName="text-black/35"
              maxMove={40}
              falloff={0.3}
            >
              \work
            </TextSplit>
          </div>
          <AboutCard />
        </div>
      </section>

      {/* Section 4: Team */}
      <section id="about-overview" className="section-container">
        <div className="relative w-full h-full bg-black">
          {/* \team label in top left corner (desktop only) */}
          <div className="hidden md:block absolute left-[4vw] top-[4rem] z-30">
            <TextSplit
              className="text-[clamp(12px,1.4vw,18px)] font-mono text-white/40 tracking-[0.1em]"
              topClassName="text-white/40"
              bottomClassName="text-white/40"
              maxMove={40}
              falloff={0.3}
            >
              \team
            </TextSplit>
          </div>
          
          {/* Team content */}
          <div className="absolute inset-0 flex md:items-center justify-center px-0 md:px-[4vw]">
            <div className="w-full h-full md:h-auto max-w-none md:max-w-[1020px]">
              <HoverSliderDemo />
            </div>
          </div>
        </div>
      </section>


      {/* Section 5: Contact/Partnership */}
      <section id="contact" className="section-container bg-white">
        <div className="relative w-full h-full py-[2rem] md:py-[4rem] px-5 md:px-[4vw] flex flex-col justify-center md:justify-start overflow-y-auto md:overflow-hidden">
          
          {/* \contact label in top left corner */}
          <div className="hidden md:block absolute left-[4vw] top-[4rem] z-30">
            <TextSplit
              className="text-[clamp(12px,1.4vw,18px)] font-mono text-black/30 tracking-[0.1em]"
              topClassName="text-black/30"
              bottomClassName="text-black/30"
              maxMove={40}
              falloff={0.3}
            >
              \contact
            </TextSplit>
          </div>
          
          {/* D/S/L Stacked Letters - Bottom Right (hidden on mobile) */}
          <div className="hidden md:flex absolute right-[3rem] bottom-[3rem] flex-col items-center gap-[0.5rem] z-20">
            <DSLLetter letter="D" />
            <DSLLetter letter="S" />
            <DSLLetter letter="L" />
          </div>

          {/* Main Content — centered on mobile, positioned on desktop */}
          <div className="relative md:absolute md:left-[4vw] md:top-[10rem] md:max-w-[35vw] w-full max-w-[400px] mx-auto md:mx-0">
              
              {/* Animated Headline */}
              <div className="relative mb-5 md:mb-[2.5rem]">
                <ProximityGradientText
                  colors={["#3b82f6", "#ec4899", "#fbbf24", "#3b82f6"]}
                  proximityRadius={500}
                >
                  LET&apos;S CREATE
                </ProximityGradientText>
              </div>

              {/* Contact Form */}
              <form className="space-y-3.5 md:space-y-[1.5rem]" onSubmit={(e) => { e.preventDefault(); }}>
                <p className="text-[13px] md:text-[14px] font-light text-black/60 leading-[1.7]">
                  Tell us about your project. We respond within one business day.
                </p>
                <input
                  type="text"
                  placeholder="Your name"
                  required
                  className="w-full bg-transparent border-b border-black/15 focus:border-black px-0 py-2.5 text-[16px] md:text-[14px] font-light text-black placeholder:text-black/30 focus:outline-none transition-colors duration-300"
                />
                <input
                  type="email"
                  placeholder="Email address"
                  required
                  className="w-full bg-transparent border-b border-black/15 focus:border-black px-0 py-2.5 text-[16px] md:text-[14px] font-light text-black placeholder:text-black/30 focus:outline-none transition-colors duration-300"
                />
                <input
                  type="tel"
                  placeholder="Phone number"
                  className="w-full bg-transparent border-b border-black/15 focus:border-black px-0 py-2.5 text-[16px] md:text-[14px] font-light text-black placeholder:text-black/30 focus:outline-none transition-colors duration-300"
                />
                <textarea
                  placeholder="Tell us about your project"
                  rows={2}
                  className="w-full bg-transparent border-b border-black/15 focus:border-black px-0 py-2.5 text-[16px] md:text-[14px] font-light text-black placeholder:text-black/30 focus:outline-none transition-colors duration-300 resize-none"
                />
                <div className="flex items-center gap-4 pt-1">
                  <button
                    type="submit"
                    className="px-10 py-3.5 bg-black text-white text-[13px] font-normal tracking-[0.08em] uppercase hover:bg-neutral-800 transition-colors duration-300"
                  >
                    Send Message
                  </button>
                </div>
                <div>
                  <a 
                    href="mailto:hello@digitalstudiolabs.com"
                    className="text-[12px] font-light text-black/40 hover:text-black/70 transition-colors duration-300"
                  >
                    or email hello@digitalstudiolabs.com directly
                  </a>
                </div>
              </form>

              {/* Mobile: quick contact options below form */}
              <div className="md:hidden mt-8 pt-6 border-t border-black/[0.08]">
                <div className="flex items-start gap-6">
                  <div>
                    <h4 className="text-[11px] font-medium tracking-[0.1em] uppercase text-black/50 mb-2">Email</h4>
                    <a href="mailto:hello@digitalstudiolabs.com" className="text-[13px] font-light text-black/70">
                      hello@digitalstudiolabs.com
                    </a>
                  </div>
                  <div>
                    <h4 className="text-[11px] font-medium tracking-[0.1em] uppercase text-black/50 mb-2">Based in</h4>
                    <p className="text-[13px] font-light text-black/70">San Francisco, CA</p>
                  </div>
                </div>
              </div>
          </div>

          {/* Image Mosaic (hidden on mobile and small tablets) */}
          <div className="hidden lg:block absolute left-[45vw] top-[-8rem] bottom-0 w-[520px] z-10 overflow-hidden"
               style={{backgroundColor: 'transparent'}}>
            <ImageMosaic className="w-full h-full" />
          </div>

        </div>
      </section>

      {/* Section 6: Footer */}
      <section id="footer" className="section-container bg-black relative overflow-y-auto md:overflow-hidden">

        <div className="relative w-full h-full py-6 md:py-[4rem] px-5 md:px-[4vw] flex flex-col">
          
          {/* D/S/L Animated Letters - Top Left */}
          <DSLAnimation />

          {/* Animated Welcome Section */}
          <motion.div 
            className="mt-12 md:mt-[6rem] mb-4 md:mb-[4rem] text-center"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true, margin: "-100px" }}
          >
            <motion.div
              className="relative inline-block"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.3 }}
              viewport={{ once: true }}
            >
              <h2 className="text-[clamp(24px,4.5vw,64px)] font-extralight leading-[1.1] text-white mb-4 md:mb-[2rem] tracking-[0.02em] flex items-center justify-center flex-wrap">
                <span className="mr-4">Let&apos;s Build</span>
                <motion.span 
                  className="text-white inline-block relative min-w-[120px] text-left"
                  initial={{ opacity: 0, scale: 0.8, y: 20 }}
                  animate={{ 
                    opacity: typingStarted ? 1 : 0, 
                    scale: typingStarted ? 1 : 0.8,
                    y: typingStarted ? 0 : 20
                  }}
                  transition={{ 
                    duration: 0.8, 
                    delay: 0.3, 
                    type: "spring",
                    stiffness: 100,
                    damping: 15
                  }}
                >
                  {/* Main text with character-by-character entrance */}
                  <span className="relative">
                    {currentText.split('').map((char, index) => (
                      <motion.span
                        key={`${currentWordIndex}-${index}`}
                        className="inline-block"
                        initial={{ opacity: 0, y: 10, scale: 0.8 }}
                        animate={{ 
                          opacity: 1, 
                          y: 0, 
                          scale: 1,
                          color: ['#ffffff', '#e5e7eb', '#ffffff']
                        }}
                        transition={{ 
                          duration: 0.2,
                          delay: index * 0.03,
                          scale: { type: "spring", stiffness: 300, damping: 20 },
                          color: { duration: 0.8, repeat: Infinity, repeatType: "reverse" }
                        }}
                      >
                        {char}
                      </motion.span>
                    ))}
                  </span>

                  {/* Subtle underline accent */}
                  <motion.div
                    className="absolute bottom-0 left-0 h-[1px] bg-white/20"
                    animate={{
                      width: ['0%', '100%', '0%'],
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  />
                </motion.span>
              </h2>
            </motion.div>
            <motion.p 
              className="text-[15px] font-light text-white/50 leading-[1.7] max-w-[480px] mx-auto"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              viewport={{ once: true }}
            >
              Custom software, AI systems, and automation that deliver measurable business impact. Let&apos;s talk.
            </motion.p>
          </motion.div>

          {/* Main Footer Content */}
          <div className="max-w-[1200px] mx-auto w-full">
            
            <motion.div 
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-[4rem] mb-6 md:mb-[4rem]"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 0.8, staggerChildren: 0.1 }}
              viewport={{ once: true, margin: "-100px" }}
            >
              
              {/* Newsletter & Company Info */}
              <motion.div 
                className="lg:col-span-5"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
              >
                <div className="space-y-[2rem]">
                  <div>
                    <h3 className="text-[clamp(18px,2vw,24px)] font-extralight text-white mb-[0.75rem] tracking-[0.02em]">
                      Digital Studio Labs
                    </h3>
                    <p className="text-[13px] font-light text-white/50 leading-[1.6] max-w-[380px]">
                      Custom software, automation, and AI systems built with rigorous methodology. 
                      Security, privacy, and reliability from day one.
                    </p>
                  </div>

                  {/* Newsletter Signup */}
              <div className="space-y-[1rem]">
                    <h4 className="text-[14px] font-light text-white/80 tracking-[0.04em]">
                      Stay in the Loop
                    </h4>
                    <div className="relative group max-w-[400px]">
                      <input
                        type="email"
                        placeholder="Enter your email address"
                        className="w-full bg-transparent border border-white/20 rounded-none px-4 py-3 text-white placeholder:text-white/40 text-[14px] font-light focus:outline-none focus:border-white transition-all duration-300"
                      />
                      <motion.button
                        className="absolute right-0 top-0 h-full px-6 bg-white text-black text-[14px] font-light hover:bg-gray-100 transition-all duration-300"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        Subscribe
                      </motion.button>
                </div>
                    <p className="text-[11px] font-light text-white/30">
                      Insights on AI, automation, and technical innovation.
                    </p>
              </div>
                </div>
              </motion.div>

              {/* Navigation Grid */}
              <div className="lg:col-span-7">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-[2rem]">
                  
                  {/* Services */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.1 }}
                    viewport={{ once: true }}
                  >
                    <h3 className="text-[13px] md:text-[14px] font-medium text-white mb-3 md:mb-[2rem] tracking-wide uppercase">
                      Services
                    </h3>
                    <div className="space-y-2 md:space-y-[1.2rem]">
                      {[
                        { name: "Custom Software Development", href: "#companies" },
                        { name: "AI & Machine Learning Systems", href: "#companies" },
                        { name: "Computer Vision Analytics", href: "#companies" },
                        { name: "Workflow Automation", href: "#companies" },
                        { name: "Data Engineering & ETL", href: "#companies" }
                      ].map((item, index) => (
                        <motion.a 
                          key={index}
                          href={item.href} 
                          className="block text-[12px] md:text-[14px] font-light text-white/60 hover:text-white transition-all duration-300 group"
                          whileHover={{ x: 4 }}
                        >
                          <span className="flex items-center">
                            <span className="w-0 h-[1px] bg-white group-hover:w-4 transition-all duration-300 mr-0 group-hover:mr-2"></span>
                            {item.name}
                          </span>
                        </motion.a>
                      ))}
                </div>
                  </motion.div>

                  {/* Solutions */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    viewport={{ once: true }}
                  >
                    <h3 className="text-[13px] md:text-[14px] font-medium text-white mb-3 md:mb-[2rem] tracking-wide uppercase">
                      Solutions
                    </h3>
                    <div className="space-y-2 md:space-y-[1.2rem]">
                      {[
                        { name: "Internal Tools", href: "#companies" },
                        { name: "Customer Applications", href: "#companies" },
                        { name: "Data & ETL Pipelines", href: "#companies" },
                        { name: "Intelligent Agents", href: "#companies" },
                        { name: "Analytics Dashboards", href: "#companies" }
                      ].map((item, index) => (
                        <motion.a 
                          key={index}
                          href={item.href} 
                          className="block text-[12px] md:text-[14px] font-light text-white/60 hover:text-white transition-all duration-300 group"
                          whileHover={{ x: 4 }}
                        >
                          <span className="flex items-center">
                            <span className="w-0 h-[1px] bg-white group-hover:w-4 transition-all duration-300 mr-0 group-hover:mr-2"></span>
                            {item.name}
                          </span>
                        </motion.a>
                      ))}
              </div>
                  </motion.div>

                  {/* Company */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.3 }}
                    viewport={{ once: true }}
                  >
                    <h3 className="text-[13px] md:text-[14px] font-medium text-white mb-3 md:mb-[2rem] tracking-wide uppercase">
                      Company
                    </h3>
                    <div className="space-y-2 md:space-y-[1.2rem]">
                      {[
                        { name: "Our Team", href: "#about-overview" },
                        { name: "About", href: "#about" },
                        { name: "Our Work", href: "#companies" },
                        { name: "Contact", href: "#contact" }
                      ].map((item, index) => (
                        <motion.a 
                          key={index}
                          href={item.href} 
                          className="block text-[12px] md:text-[14px] font-light text-white/60 hover:text-white transition-all duration-300 group"
                          whileHover={{ x: 4 }}
                        >
                          <span className="flex items-center">
                            <span className="w-0 h-[1px] bg-white group-hover:w-4 transition-all duration-300 mr-0 group-hover:mr-2"></span>
                            {item.name}
                          </span>
                        </motion.a>
                      ))}
                    </div>
                  </motion.div>

                </div>
              </div>

            </motion.div>

            {/* Contact & Social Section */}
            <motion.div 
              className="border-t border-white/[0.08] pt-4 md:pt-[2rem] mb-4 md:mb-[2rem]"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
            >
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-[2rem] lg:gap-[4rem]">
                
                {/* Contact Info */}
                <div>
                  <h3 className="text-[14px] font-light text-white/80 mb-[1.5rem] tracking-[0.04em]">
                    Connect With Us
                  </h3>
                  <div className="space-y-[1.5rem]">
                    <motion.a
                    href="mailto:hello@digitalstudiolabs.com"
                      className="group flex items-center space-x-3 text-white/70 hover:text-white transition-colors duration-300"
                      whileHover={{ x: 4 }}
                    >
                      <div className="w-6 h-6 rounded-full border border-white/20 flex items-center justify-center group-hover:border-white transition-colors duration-300">
                        <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                      </div>
                      <span className="text-[14px] font-light">hello@digitalstudiolabs.com</span>
                    </motion.a>
                    <div className="flex items-start space-x-3 text-white/60">
                      <div className="w-6 h-6 rounded-full border border-white/20 flex items-center justify-center mt-0.5">
                        <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                      </div>
                      <div className="text-[14px] font-light leading-[1.5]">
                    Remote-first team<br />
                    Based in the US
                      </div>
                    </div>
                </div>
              </div>

                {/* Social Links */}
                <div>
                  <h3 className="text-[14px] font-light text-white/80 mb-[1.5rem] tracking-[0.04em]">
                    Follow Our Journey
                  </h3>
                  <div className="flex space-x-4">
                    {[
                      { name: "GitHub", href: "https://github.com/HiNala", icon: <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg> },
                      { name: "LinkedIn", href: "https://linkedin.com", icon: <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg> },
                      { name: "X", href: "https://x.com", icon: <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg> },
                    ].map((social) => (
                      <motion.a
                        key={social.name}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group relative"
                        whileHover={{ scale: 1.1, y: -2 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 hover:border-white transition-all duration-300">
                          {social.icon}
                        </div>
                      </motion.a>
                    ))}
                  </div>
            </div>

              </div>
            </motion.div>

            {/* Bottom Section */}
            <motion.div 
              className="border-t border-white/[0.06] pt-[1.5rem]"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              viewport={{ once: true }}
            >
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                
                {/* Copyright */}
                <p className="text-[13px] font-light text-white/40">
                  © {new Date().getFullYear()} Digital Studio Labs. All rights reserved.
                </p>
                
                {/* Legal Links */}
                <div className="flex flex-wrap gap-6">
                  {[
                    { name: "Privacy Policy", href: "#" },
                    { name: "Terms of Service", href: "#" },
                    { name: "Cookies", href: "#" }
                  ].map((link, index) => (
                    <motion.a 
                      key={index}
                      href={link.href} 
                      className="text-[13px] font-light text-white/40 hover:text-white/70 transition-colors duration-300"
                      whileHover={{ y: -1 }}
                    >
                      {link.name}
                    </motion.a>
                  ))}
                </div>
                
              </div>
            </motion.div>

          </div>

        </div>
      </section>

    </div>
  );
}
