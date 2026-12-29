import React, { useRef, useState } from 'react';

interface TiltCard3DProps {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
  glareColor?: string;
  onClick?: () => void;
}

export function TiltCard3D({
  children,
  className = '',
  intensity = 7,
  glareColor = 'rgba(52, 211, 153, 0.16)',
  onClick,
}: TiltCard3DProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<React.CSSProperties>({});
  const [glare, setGlare] = useState<{ x: number; y: number }>({ x: 50, y: 50 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * intensity * 2;
    const rotateX = (0.5 - py) * intensity * 2;
    setGlare({ x: px * 100, y: py * 100 });
    setStyle({
      transform: `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(6px)`,
    });
  };

  const handleLeave = () => {
    setStyle({ transform: 'rotateX(0deg) rotateY(0deg) translateZ(0px)' });
  };

  return (
    <div className="tilt-stage">
      <div
        ref={ref}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        onClick={onClick}
        style={style}
        className={`tilt-inner relative ${className}`}
      >
        <div
          className="tilt-glare"
          style={{
            background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, ${glareColor}, transparent 60%)`,
          }}
        />
        {children}
      </div>
    </div>
  );
}
