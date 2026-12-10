import { useState, useEffect } from 'react';
import defaultAxpLogo from '../assets/images/axp_group_logo.png';

const DEFAULT_AXP_LOGO = defaultAxpLogo;

interface BrandLogoProps {
  logoUrl: string | null;
  size?: 'sm' | 'md' | 'lg' | 'hub';
  className?: string;
}

export function BrandLogo({ logoUrl, size = 'md', className = '' }: BrandLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const usingDefaultLogo = !logoUrl;
  const resolvedSrc = logoUrl || DEFAULT_AXP_LOGO;

  useEffect(() => {
    setImgFailed(false);
  }, [resolvedSrc]);

  const sizeMap = {
    sm: 'h-8 sm:h-9 max-w-[140px]',
    md: 'h-11 max-w-[190px]',
    lg: 'h-16 sm:h-20 max-w-[260px]',
    hub: 'h-7 w-11 object-contain',
  };

  if (!imgFailed) {
    return (
      <img
        src={resolvedSrc}
        alt="AXP Group"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`object-contain select-none ${
          usingDefaultLogo ? 'brightness-0 invert' : ''
        } ${sizeMap[size]} ${className}`}
      />
    );
  }

  if (size === 'hub') {
    return (
      <div
        className={`flex h-11 w-11 items-center justify-center rounded-full bg-[#080B12] border border-[#D4AF37]/60 text-[#F3D37A] font-display font-extrabold text-sm tracking-wider select-none ${className}`}
      >
        AXP
      </div>
    );
  }

  return (
    <span
      className={`font-display font-bold tracking-wide text-[#F8FAFC] whitespace-nowrap select-none ${
        size === 'lg' ? 'text-2xl' : 'text-lg'
      } ${className}`}
    >
      AXP <span className="text-[#D4AF37]">GROUP</span>
    </span>
  );
}
