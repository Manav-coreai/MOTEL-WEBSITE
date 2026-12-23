import { ReactNode, useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { Building2 } from 'lucide-react';

const REVEAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface TextRevealProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  className?: string;
  delay?: number;
  immediate?: boolean;
  mode?: 'words' | 'line';
}

export function TextReveal({
  text,
  as = 'h2',
  className = '',
  delay = 0,
  immediate = false,
  mode = 'words',
}: TextRevealProps) {
  const Tag = motion[as];

  if (mode === 'line') {
    return (
      <span className="block overflow-hidden">
        <Tag
          className={className}
          initial={{ y: '100%', opacity: 0.05 }}
          {...(immediate
            ? { animate: { y: '0%', opacity: 1 } }
            : {
                whileInView: { y: '0%', opacity: 1 },
                viewport: { once: true, amount: 'some' },
              })}
          transition={{ duration: 0.65, delay, ease: REVEAL_EASE }}
        >
          {text}
        </Tag>
      </span>
    );
  }

  const words = text.split(' ');
  return (
    <Tag className={className}>
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]"
        >
          <motion.span
            className="inline-block will-change-transform"
            initial={{ y: '105%', opacity: 0.05 }}
            {...(immediate
              ? { animate: { y: '0%', opacity: 1 } }
              : {
                  whileInView: { y: '0%', opacity: 1 },
                  viewport: { once: true, amount: 'some' },
                })}
            transition={{
              duration: 0.6,
              delay: delay + Math.min(index * 0.03, 0.36),
              ease: REVEAL_EASE,
            }}
          >
            {word}
            {index < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

interface FadeInBlockProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  immediate?: boolean;
}

export function FadeInBlock({
  children,
  className = '',
  delay = 0,
  immediate = false,
}: FadeInBlockProps) {
  return (
    <motion.div
      className={className}
      initial={{ y: 14, opacity: 0.05 }}
      {...(immediate
        ? { animate: { y: 0, opacity: 1 } }
        : {
            whileInView: { y: 0, opacity: 1 },
            viewport: { once: true, amount: 'some' },
          })}
      transition={{ duration: 0.55, delay: Math.min(delay, 0.35), ease: REVEAL_EASE }}
    >
      {children}
    </motion.div>
  );
}

interface ParallaxFrameProps {
  children: ReactNode;
  className?: string;
  offset?: number;
}

export function ParallaxFrame({
  children,
  className = '',
  offset = 20,
}: ParallaxFrameProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  return (
    <div ref={containerRef} className={`relative overflow-hidden ${className}`}>
      <motion.div
        style={{ y }}
        className="w-full h-[112%] -mt-[6%] will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

export function ScrollProgressLine() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2px] bg-[#C8A46B] origin-left z-50 pointer-events-none"
    />
  );
}

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  priority?: boolean;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'Pinehaven Sanctuary',
  priority = false,
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#141412] border border-[#2A2722] text-[#B5AFA4] p-6 text-center ${className}`}
      >
        <Building2 className="w-7 h-7 mb-2 text-[#C8A46B]" strokeWidth={1.5} />
        <span className="font-display text-sm text-[#F4F1EA]">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
