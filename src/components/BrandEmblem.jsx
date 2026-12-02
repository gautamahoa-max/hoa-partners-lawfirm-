import React from 'react';

/**
 * Render HQVN emblem automatically switching between light and dark artwork via OS prefers-color-scheme.
 */
export default function BrandEmblem({
  alt = 'Logo Công ty Luật TNHH Hoà Quyên (HQVN)',
  size = 44,
  loading,
}) {
  return (
    <picture className="w-full h-full block">
      <source
        media="(prefers-color-scheme: dark)"
        srcSet="/logo-hqvn-emblem-dark.webp"
        type="image/webp"
      />
      <source media="(prefers-color-scheme: dark)" srcSet="/logo-hqvn-emblem-dark.png" />
      <source srcSet="/logo-hqvn-emblem.webp" type="image/webp" />
      <img
        src="/logo-hqvn-emblem.png"
        alt={alt}
        width={size}
        height={size}
        loading={loading}
        decoding="async"
        className="w-full h-full object-contain"
      />
    </picture>
  );
}
