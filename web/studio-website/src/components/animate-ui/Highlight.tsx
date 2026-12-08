import React, { createContext, useContext, useId, useState, type ReactNode } from 'react';
import { motion } from 'motion/react';

interface HighlightContextValue {
  activeValue: string | null;
  layoutId: string;
  hover: boolean;
  pillClassName: string;
  setHoveredValue: (value: string | null) => void;
}

const HighlightContext = createContext<HighlightContextValue | null>(null);

interface HighlightProps {
  value: string | null;
  hover?: boolean;
  className?: string;
  pillClassName?: string;
  children: ReactNode;
}

export function Highlight({
  value,
  hover = true,
  className = '',
  pillClassName = 'nav-highlight-pill',
  children,
}: HighlightProps) {
  const [hoveredValue, setHoveredValue] = useState<string | null>(null);
  const layoutId = `animate-ui-highlight-${useId()}`;
  const effectiveValue = hover && hoveredValue !== null ? hoveredValue : value;

  return (
    <HighlightContext.Provider
      value={{
        activeValue: effectiveValue,
        layoutId,
        hover,
        pillClassName,
        setHoveredValue,
      }}
    >
      <div
        className={`animate-ui-highlight${className ? ` ${className}` : ''}`}
        onMouseLeave={() => {
          if (hover) setHoveredValue(null);
        }}
      >
        {children}
      </div>
    </HighlightContext.Provider>
  );
}

interface HighlightItemProps {
  value: string;
  className?: string;
  children: ReactNode;
}

export function HighlightItem({ value, className = '', children }: HighlightItemProps) {
  const ctx = useContext(HighlightContext);
  if (!ctx) return <>{children}</>;

  const isHighlighted = ctx.activeValue === value;

  return (
    <div
      className={`animate-ui-highlight__item${className ? ` ${className}` : ''}`}
      data-highlighted={isHighlighted ? 'true' : 'false'}
      onMouseEnter={() => {
        if (ctx.hover) ctx.setHoveredValue(value);
      }}
      onFocus={() => {
        if (ctx.hover) ctx.setHoveredValue(value);
      }}
      onBlur={() => {
        if (ctx.hover) ctx.setHoveredValue(null);
      }}
    >
      {isHighlighted && (
        <motion.span
          layoutId={ctx.layoutId}
          className={ctx.pillClassName}
          aria-hidden="true"
          transition={{
            type: 'spring',
            stiffness: 420,
            damping: 32,
            mass: 0.85,
          }}
        />
      )}
      {children}
    </div>
  );
}
