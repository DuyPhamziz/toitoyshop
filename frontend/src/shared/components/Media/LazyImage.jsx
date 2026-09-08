/**
 * Image Lazy Loading Component
 * Loads images only when visible (Intersection Observer API)
 * Falls back to low-quality placeholder while loading
 */

import React, { useEffect, useState } from 'react';
import { getProductFallbackImage } from '../../utils/imageUtils';

/**
 * LazyImage - Optimized image loading with:
 * - Lazy loading (Intersection Observer)
 * - Placeholder support (blur effect)
 * - WebP with fallback
 * - Smart fallback error handling
 */
export const LazyImage = React.forwardRef(
  (
    {
      src,
      srcWebp, // WebP version (can be smaller)
      alt,
      placeholder,
      width,
      height,
      className = '',
      onLoad,
      onError,
      onClick,
    },
    ref
  ) => {
    const fallbackImage = getProductFallbackImage(alt || src);
    const initialPlaceholder = placeholder || fallbackImage;
    const [isLoaded, setIsLoaded] = useState(false);
    const [imageSrc, setImageSrc] = useState(initialPlaceholder);
    const [imageRef, setImageRef] = useState(null);

    const resolvedTargetSrc =
      src && !src.includes("placeholder.svg") && !src.includes("placeholder-blur.svg")
        ? src
        : fallbackImage;

    useEffect(() => {
      if (!imageRef) return;

      // Use IntersectionObserver to lazy load images
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            // Use WebP if supported and available
            const testImg = new Image();
            testImg.onload = () => {
              setImageSrc(srcWebp || resolvedTargetSrc);
            };
            testImg.onerror = () => {
              setImageSrc(resolvedTargetSrc);
            };
            
            // Try loading WebP first
            if (srcWebp) {
              testImg.src = srcWebp;
            } else {
              testImg.src = resolvedTargetSrc;
            }

            observer.unobserve(imageRef);
          }
        },
        {
          rootMargin: '50px', // Start loading 50px before visible
          threshold: 0,
        }
      );

      observer.observe(imageRef);

      return () => {
        if (imageRef) observer.unobserve(imageRef);
      };
    }, [imageRef, resolvedTargetSrc, srcWebp]);

    const handleLoad = () => {
      setIsLoaded(true);
      if (onLoad) onLoad();
    };

    const handleError = (e) => {
      if (onError) onError(e);
      if (imageSrc !== fallbackImage) {
        setImageSrc(fallbackImage);
      }
    };

    return (
      <img
        ref={(el) => {
          setImageRef(el);
          if (ref) {
            if (typeof ref === 'function') {
              ref(el);
            } else {
              ref.current = el;
            }
          }
        }}
        src={imageSrc}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        className={`
          ${className}
          ${isLoaded ? 'opacity-100' : 'opacity-75'}
          transition-opacity duration-300
        `}
        onLoad={handleLoad}
        onError={handleError}
        onClick={onClick}
      />
    );
  }
);

LazyImage.displayName = 'LazyImage';

/**
 * ImageOptimizer - Provides responsive image with srcSet
 * Loads appropriate size based on viewport
 */
export const ResponsiveImage = React.memo(
  ({ src, alt, className = '', onLoad }) => {
    return (
      <LazyImage
        src={src}
        alt={alt}
        className={className}
        onLoad={onLoad}
      />
    );
  }
);

ResponsiveImage.displayName = 'ResponsiveImage';

export default LazyImage;
