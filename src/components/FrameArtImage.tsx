import { useState } from 'react';
import { FrameItem } from '../data/catalog';

interface FrameArtImageProps {
  frame: FrameItem;
  alt: string;
  className?: string;
  /** Запасная заливка внутри рамки, если изображение недоступно */
  showFallbackTitle?: boolean;
}

/** Изображение рамки Pixar 3D с устойчивым CSS-фолбэком при ошибке загрузки */
export function FrameArtImage({
  frame,
  alt,
  className = '',
  showFallbackTitle = true,
}: FrameArtImageProps) {
  const [failed, setFailed] = useState(false);

  if (!frame.image || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center rounded-xl p-4 ${frame.borderClass} ${className}`}
      >
        {showFallbackTitle && (
          <span className="text-center font-display text-xs font-medium text-ink-muted">
            {frame.name}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={frame.image}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
