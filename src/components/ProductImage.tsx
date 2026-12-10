import { useState } from "react";
import { cn } from "../utils/cn";

/**
 * Product photo with a graceful branded fallback.
 * If an image path has a typo or the file is missing, customers see an elegant
 * monogram tile instead of a broken-image icon.
 */
export default function ProductImage({
  src,
  alt,
  className,
  width,
  height,
}: {
  src?: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return (
      <div
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        data-testid="image-fallback"
        className={cn("flex items-center justify-center bg-gradient-to-br from-cream to-linen", className)}
      >
        <span className="font-cinzel text-2xl font-bold text-champagne select-none" dir="ltr" aria-hidden>
          M<span className="text-brand/60">.</span>
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      width={width}
      height={height}
      onError={() => setFailedSrc(src)}
      className={className}
    />
  );
}
