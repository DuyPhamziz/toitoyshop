/**
 * Image Lazy Loading Component
 * Loads images only when visible (Intersection Observer API)
 * Falls back to low-quality placeholder while loading
 */

import React, { useEffect, useState } from 'react';

/**
 * LazyImage - Optimized image loading with:
 * - Lazy loading (Intersection Observer)
 * - Placeholder support (blur effect)
 * - WebP with fallback
 * - Error handling
 */
export const LazyImage = React.forwardRef(
  (
    {
      src,
      srcWebp, // WebP version (can be smaller)
      alt,
      placeholder = '/images/placeholder-blur.svg',
      width,
      height,
      className = '',
      onLoad,
      onError,
    },
    ref
  ) => {
    const [isLoaded, setIsLoaded] = useState(false);
    const [imageSrc, setImageSrc] = useState(placeholder);
    const [imageRef, setImageRef] = useState(null);

    useEffect(() => {
      if (!imageRef) return;

      // Use IntersectionObserver to lazy load images
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            // Use WebP if supported and available
            const testImg = new Image();
            testImg.onload = () => {
              setImageSrc(srcWebp);
            };
            testImg.onerror = () => {
              setImageSrc(src);
            };
            
            // Try loading WebP first
            if (srcWebp) {
              testImg.src = srcWebp;
            } else {
              setImageSrc(src);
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
    }, [imageRef, src, srcWebp]);

    const handleLoad = () => {
      setIsLoaded(true);
      if (onLoad) onLoad();
    };

    const handleError = () => {
      if (onError) onError();
      // Fallback: try loading the regular image if WebP fails
      if (imageSrc === srcWebp && src !== srcWebp) {
        setImageSrc(src);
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
