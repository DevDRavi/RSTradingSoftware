'use client';

import { useState, useRef } from 'react';

export default function TiltCard({ children, className = '', style = {}, ...props }) {
  const cardRef = useRef(null);
  const [transform, setTransform] = useState('perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)');
  const [glareStyle, setGlareStyle] = useState({ opacity: 0 });

  const handleMouseMove = (e) => {
    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const maxTilt = 10; // degrees

    const rotX = -((y - centerY) / centerY) * maxTilt;
    const rotY = ((x - centerX) / centerX) * maxTilt;

    setTransform(`perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale(1.025)`);

    const glarePercentX = (x / rect.width) * 100;
    const glarePercentY = (y / rect.height) * 100;

    setGlareStyle({
      opacity: 0.35,
      background: `radial-gradient(circle at ${glarePercentX}% ${glarePercentY}%, rgba(255, 255, 255, 0.25) 0%, transparent 65%)`,
    });
  };

  const handleMouseLeave = () => {
    setTransform('perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)');
    setGlareStyle({ opacity: 0, transition: 'opacity 0.4s ease' });
  };

  return (
    <div
      ref={cardRef}
      className={`tilt-card ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        ...style,
        transform,
        transformStyle: 'preserve-3d',
        transition: 'transform 0.1s ease-out, box-shadow 0.2s ease',
        position: 'relative',
      }}
      {...props}
    >
      {/* Dynamic light reflection/glare layer */}
      <div
        className="tilt-card-glare"
        style={{
          ...glareStyle,
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 5,
          borderRadius: 'inherit',
          mixBlendMode: 'overlay',
        }}
      />
      {/* 3D content wrapper */}
      <div style={{ transform: 'translateZ(15px)', transformStyle: 'preserve-3d', height: '100%' }}>
        {children}
      </div>
    </div>
  );
}
