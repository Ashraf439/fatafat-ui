import { useState } from "react";
import { cn } from "@/lib/utils";
import { initials, optimizedImage, optimizedSrcSet } from "@/lib/images";

/**
 * <img> with Cloudinary optimisation, responsive sizes, lazy loading, and a tinted initials tile when
 * there is no image or it fails to load. Fills its parent; size the parent.
 *   sizes:    how wide the image renders (CSS sizes syntax), so the browser picks the right srcset entry
 *   priority: above-the-fold image: load eagerly with high fetch priority instead of lazily
 */
export function SmartImage({ src, alt, name, width, height, sizes, priority = false, className, imgClassName }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const optimized = optimizedImage(src, { width, height });
  const srcSet = sizes ? optimizedSrcSet(src, { width, height }) : undefined;
  const showFallback = !optimized || failedSrc === optimized;

  return (
    <div className={cn("relative overflow-hidden bg-secondary", className)}>
      {showFallback ? (
        <div className="flex size-full items-center justify-center bg-gradient-to-br from-accent to-secondary text-2xl font-extrabold text-primary/60">
          {initials(name ?? alt ?? "")}
        </div>
      ) : (
        <img
          src={optimized}
          srcSet={srcSet}
          sizes={srcSet ? sizes : undefined}
          alt={alt ?? name ?? ""}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          onError={() => setFailedSrc(optimized)}
          className={cn("size-full object-cover", imgClassName)}
        />
      )}
    </div>
  );
}
