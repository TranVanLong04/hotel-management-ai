import { useState } from 'react';
import { BedDouble } from 'lucide-react';
import localHeroFallback from '@/assets/hero.png';

interface LuxuryImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackSrc?: string;
  priority?: boolean;
}

/**
 * Component hiển thị ảnh tối ưu cho trang chủ:
 * - Tự động lazy-loading (trừ ảnh ưu tiên LCP như Hero slide đầu tiên)
 * - Cơ chế fallback đa tầng: Ảnh chính -> Ảnh dự phòng -> Placeholder sang trọng
 */
export function LuxuryImage({
  src,
  alt,
  className = '',
  fallbackSrc = localHeroFallback,
  priority = false,
}: LuxuryImageProps) {
  const [stage, setStage] = useState<'primary' | 'fallback' | 'placeholder'>('primary');
  const [loaded, setLoaded] = useState(false);

  const handleError = () => {
    if (stage === 'primary' && fallbackSrc && fallbackSrc !== src) {
      setStage('fallback');
    } else {
      setStage('placeholder');
    }
  };

  if (stage === 'placeholder') {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#0B132B] via-[#162447] to-[#1C2B4D] p-6 text-center text-[#E5D3B3] ${className}`}
      >
        <BedDouble className="h-10 w-10 text-[#C9A96E]" />
        <span className="font-['Playfair_Display',Georgia,serif] text-sm font-semibold tracking-wide text-white">
          Grand Luxury Hotel
        </span>
      </div>
    );
  }

  const activeSrc = stage === 'primary' ? src : fallbackSrc;

  return (
    <img
      src={activeSrc}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      onLoad={() => setLoaded(true)}
      onError={handleError}
      className={`transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-85'} ${className}`}
    />
  );
}
