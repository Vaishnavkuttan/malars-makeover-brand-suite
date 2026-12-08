import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';

interface MouseEnterContextValue {
  isMouseEntered: boolean;
}

const MouseEnterContext = createContext<MouseEnterContextValue>({ isMouseEntered: false });

export function useMouseEnter() {
  return useContext(MouseEnterContext);
}

interface CardContainerProps {
  children: ReactNode;
  className?: string;
  containerClassName?: string;
}

export function CardContainer({
  children,
  className = '',
  containerClassName = '',
}: CardContainerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isMouseEntered, setIsMouseEntered] = useState(false);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    if (!isMouseEntered) {
      setIsMouseEntered(true);
    }
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const { left, top, width, height } = el.getBoundingClientRect();
    const rawX = (e.clientX - left - width / 2) / 26;
    const rawY = (top + height / 2 - e.clientY) / 26;
    const rotateY = Math.max(-10, Math.min(10, rawX));
    const rotateX = Math.max(-10, Math.min(10, rawY));
    const px = ((e.clientX - left) / width) * 100;
    const py = ((e.clientY - top) / height) * 100;
    el.style.transform = `rotateY(${rotateY.toFixed(2)}deg) rotateX(${rotateX.toFixed(2)}deg)`;
    el.style.setProperty('--td-sheen-x', `${px.toFixed(1)}%`);
    el.style.setProperty('--td-sheen-y', `${py.toFixed(1)}%`);
  };

  const handleMouseEnter = () => {
    setIsMouseEntered(true);
  };

  const handleMouseLeave = () => {
    setIsMouseEntered(false);
    const el = containerRef.current;
    if (!el) return;
    el.style.transform = 'rotateY(0deg) rotateX(0deg)';
  };

  return (
    <MouseEnterContext.Provider value={{ isMouseEntered }}>
      <div
        className={`three-d-card-perspective${containerClassName ? ` ${containerClassName}` : ''}`}
      >
        <div
          ref={containerRef}
          onMouseEnter={handleMouseEnter}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className={`three-d-card-stage${isMouseEntered ? ' is-hovered' : ''}${
            className ? ` ${className}` : ''
          }`}
        >
          {children}
        </div>
      </div>
    </MouseEnterContext.Provider>
  );
}

interface CardBodyProps {
  children: ReactNode;
  className?: string;
}

export function CardBody({ children, className = '' }: CardBodyProps) {
  return (
    <div className={`three-d-card-body${className ? ` ${className}` : ''}`}>
      <span className="three-d-card-sheen" aria-hidden="true" />
      {children}
    </div>
  );
}

interface CardItemProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  translateX?: number;
  translateY?: number;
  translateZ?: number;
  rotateX?: number;
  rotateY?: number;
  rotateZ?: number;
  style?: CSSProperties;
}

export function CardItem({
  as: Tag = 'div',
  children,
  className = '',
  translateX = 0,
  translateY = 0,
  translateZ = 0,
  rotateX = 0,
  rotateY = 0,
  rotateZ = 0,
  style,
  ...rest
}: CardItemProps) {
  const ref = useRef<HTMLElement>(null);
  const { isMouseEntered } = useMouseEnter();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (isMouseEntered && !reduce) {
      el.style.transform = `translateX(${translateX}px) translateY(${translateY}px) translateZ(${translateZ}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg)`;
    } else {
      el.style.transform =
        'translateX(0px) translateY(0px) translateZ(0px) rotateX(0deg) rotateY(0deg) rotateZ(0deg)';
    }
  }, [isMouseEntered, translateX, translateY, translateZ, rotateX, rotateY, rotateZ]);

  return (
    <Tag
      ref={ref}
      className={`three-d-card-item${className ? ` ${className}` : ''}`}
      style={style}
      {...rest}
    >
      {children}
    </Tag>
  );
}
