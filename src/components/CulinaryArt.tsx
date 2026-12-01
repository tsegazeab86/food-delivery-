import React, { useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';
import type { MenuItem } from '../types/delivery';

interface FoodImageProps {
  src?: string;
  alt: string;
  illustration?: MenuItem['illustration'];
  isCoffeeCover?: boolean;
  className?: string;
}

export const CulinaryIllustration: React.FC<{
  type?: MenuItem['illustration'] | 'coffee-cover';
  label: string;
}> = ({ type, label }) => {
  if (type === 'coffee-cover') {
    return (
      <div className="w-full h-full bg-[#241A14] flex items-center justify-center relative overflow-hidden">
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <defs>
            <radialGradient id="coffeeGlow" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#5C3A21" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#241A14" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="400" height="300" fill="#241A14" />
          <rect width="400" height="300" fill="url(#coffeeGlow)" />
          {/* Traditional Jebena silhouette & Cini cup */}
          <circle cx="200" cy="172" r="54" fill="#3B2416" stroke="#D97706" strokeWidth="1.5" strokeOpacity="0.45" />
          <path d="M188 120 L212 120 L206 86 L194 86 Z" fill="#3B2416" stroke="#D97706" strokeWidth="1.5" strokeOpacity="0.45" />
          <path d="M192 86 C192 78 208 78 208 86" fill="none" stroke="#F59E0B" strokeWidth="1.5" strokeOpacity="0.6" />
          <path d="M150 164 C132 140 144 108 178 122" fill="none" stroke="#D97706" strokeWidth="4" strokeLinecap="round" strokeOpacity="0.55" />
          {/* Steam lines */}
          <path d="M194 68 Q188 54 196 42" fill="none" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.4" />
          <path d="M208 70 Q214 54 205 40" fill="none" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.4" />
          {/* Small Cini cup */}
          <path d="M268 186 C268 208 298 208 298 186 Z" fill="#F5F5F4" />
          <ellipse cx="283" cy="186" rx="15" ry="4" fill="#78350F" />
          <rect x="262" y="208" width="42" height="4" rx="2" fill="#D6D3D1" />
        </svg>
        <span className="sr-only">{label}</span>
      </div>
    );
  }

  const palette = {
    buna: { bg: '#F3ECE4', accent: '#6F4E37', secondary: '#C23B22' },
    tej: { bg: '#FBF5E6', accent: '#D97706', secondary: '#92400E' },
    juice: { bg: '#FDF3EA', accent: '#EA580C', secondary: '#15803D' },
    sambusa: { bg: '#F8F2E7', accent: '#B45309', secondary: '#78350F' },
    chechebsa: { bg: '#FBF1EA', accent: '#C23B22', secondary: '#D97706' },
    fries: { bg: '#FAF4E8', accent: '#CA8A04', secondary: '#B91C1C' },
    tiramisu: { bg: '#F4EFEA', accent: '#573B28', secondary: '#A16207' },
  }[type || 'buna'];

  return (
    <div
      className="w-full h-full flex items-center justify-center relative overflow-hidden"
      style={{ backgroundColor: palette.bg }}
    >
      <svg viewBox="0 0 160 120" className="w-full h-full" aria-hidden="true">
        <circle cx="80" cy="60" r="42" fill="#FFFFFF" fillOpacity="0.72" />
        {type === 'buna' && (
          <g>
            <path d="M58 56 C58 82 102 82 102 56 Z" fill="#FFFFFF" stroke={palette.accent} strokeWidth="2.5" />
            <ellipse cx="80" cy="56" rx="22" ry="6" fill={palette.accent} />
            <path d="M102 60 C112 60 112 72 100 72" fill="none" stroke={palette.accent} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M72 42 Q69 33 74 26" fill="none" stroke={palette.accent} strokeWidth="2" strokeLinecap="round" strokeOpacity="0.55" />
            <path d="M86 42 Q89 33 84 26" fill="none" stroke={palette.accent} strokeWidth="2" strokeLinecap="round" strokeOpacity="0.55" />
          </g>
        )}
        {type === 'tej' && (
          <g>
            <circle cx="80" cy="72" r="20" fill="#F59E0B" fillOpacity="0.85" stroke={palette.secondary} strokeWidth="2" />
            <path d="M73 30 L87 30 L84 54 L76 54 Z" fill="#FBBF24" fillOpacity="0.85" stroke={palette.secondary} strokeWidth="2" />
            <ellipse cx="80" cy="30" rx="8" ry="2.5" fill="#FEF3C7" stroke={palette.secondary} strokeWidth="1.5" />
          </g>
        )}
        {type === 'juice' && (
          <g>
            <path d="M64 38 L96 38 L90 88 L70 88 Z" fill="#FB923C" fillOpacity="0.88" stroke={palette.accent} strokeWidth="2" />
            <path d="M67 66 L93 66 L90 88 L70 88 Z" fill="#65A30D" fillOpacity="0.85" />
            <line x1="88" y1="24" x2="82" y2="54" stroke="#18181B" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}
        {type === 'sambusa' && (
          <g>
            <polygon points="56,78 82,40 98,78" fill="#D97706" stroke="#78350F" strokeWidth="2" strokeLinejoin="round" />
            <polygon points="72,82 96,46 112,82" fill="#F59E0B" stroke="#78350F" strokeWidth="2" strokeLinejoin="round" />
          </g>
        )}
        {type === 'chechebsa' && (
          <g>
            <ellipse cx="80" cy="68" rx="30" ry="14" fill="#C23B22" fillOpacity="0.88" />
            <ellipse cx="80" cy="63" rx="22" ry="9" fill="#F59E0B" fillOpacity="0.9" />
            <circle cx="80" cy="59" r="7" fill="#FFFBEB" />
          </g>
        )}
        {type === 'fries' && (
          <g>
            <rect x="64" y="34" width="6" height="30" rx="2" fill="#FACC15" stroke="#A16207" strokeWidth="1.5" />
            <rect x="74" y="28" width="6" height="36" rx="2" fill="#FDE047" stroke="#A16207" strokeWidth="1.5" />
            <rect x="84" y="32" width="6" height="32" rx="2" fill="#FACC15" stroke="#A16207" strokeWidth="1.5" />
            <rect x="92" y="38" width="6" height="26" rx="2" fill="#EAB308" stroke="#A16207" strokeWidth="1.5" />
            <path d="M58 54 L102 54 L96 88 L64 88 Z" fill="#C23B22" />
          </g>
        )}
        {type === 'tiramisu' && (
          <g>
            <rect x="54" y="48" width="52" height="32" rx="4" fill="#FEF3C7" stroke="#573B28" strokeWidth="2" />
            <rect x="54" y="48" width="52" height="8" rx="2" fill="#573B28" />
            <rect x="54" y="64" width="52" height="5" fill="#78350F" fillOpacity="0.65" />
          </g>
        )}
      </svg>
      <span className="sr-only">{label}</span>
    </div>
  );
};

export const FoodImage: React.FC<FoodImageProps> = ({
  src,
  alt,
  illustration,
  isCoffeeCover,
  className = '',
}) => {
  const [errored, setErrored] = useState(false);

  if (isCoffeeCover) {
    return (
      <div className={className}>
        <CulinaryIllustration type="coffee-cover" label={alt} />
      </div>
    );
  }

  if (!src && illustration) {
    return (
      <div className={className}>
        <CulinaryIllustration type={illustration} label={alt} />
      </div>
    );
  }

  if (!src || errored) {
    return (
      <div
        className={`bg-[#F3F1EC] flex flex-col items-center justify-center text-zinc-500 p-4 ${className}`}
      >
        <UtensilsCrossed className="w-7 h-7 mb-1.5 opacity-60" />
        <span className="text-xs font-medium text-center line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      className={className}
      loading="lazy"
    />
  );
};
