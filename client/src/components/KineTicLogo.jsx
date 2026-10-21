import React, { useState } from 'react';

/**
 * KineTic Brand Logo Component
 * Uses the user's authentic KineTic logo with the signature upward blue arrow on the 'i'.
 * Supports dark headers (variant="white") and light cards/surfaces (variant="original").
 */
export default function KineTicLogo({
  height = 30,
  variant = 'white',
  className = '',
  style = {}
}) {
  const [imgError, setImgError] = useState(false);

  // Fallback SVG in case image file is blocked or unavailable
  const renderFallbackSvg = () => {
    const textColor = variant === 'white' ? '#ffffff' : '#032048';
    const arrowColor = '#197ef3';

    return (
      <svg
        height={height}
        viewBox="0 0 176 52"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: 'block', verticalAlign: 'middle', ...style }}
        className={className}
      >
        <text
          x="0"
          y="42"
          fontFamily="system-ui, -apple-system, 'Public Sans', 'Inter', sans-serif"
          fontWeight="900"
          fontSize="44"
          letterSpacing="-1px"
          fill={textColor}
        >
          Kine
        </text>
        <text
          x="102"
          y="42"
          fontFamily="system-ui, -apple-system, 'Public Sans', 'Inter', sans-serif"
          fontWeight="900"
          fontSize="44"
          letterSpacing="-1px"
          fill={textColor}
        >
          T
        </text>
        {/* 'i' stem */}
        <rect x="135" y="19" width="10" height="23" rx="1.5" fill={textColor} />
        {/* signature upward momentum arrow above 'i' */}
        <polygon points="140,2 149,14 143,14 143,17 137,17 137,14 131,14" fill={arrowColor} />
        <text
          x="150"
          y="42"
          fontFamily="system-ui, -apple-system, 'Public Sans', 'Inter', sans-serif"
          fontWeight="900"
          fontSize="44"
          letterSpacing="-1px"
          fill={textColor}
        >
          c
        </text>
      </svg>
    );
  };

  const imageSrc = variant === 'white' ? '/kinetic-logo-white.png' : '/kinetic-logo-crop.png';

  if (imgError) {
    return renderFallbackSvg();
  }

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        lineHeight: 1,
        ...style
      }}
      className={className}
    >
      <img
        src={imageSrc}
        alt="KineTic"
        style={{
          height: `${height}px`,
          width: 'auto',
          display: 'block',
          objectFit: 'contain'
        }}
        onError={() => setImgError(true)}
      />
    </div>
  );
}
