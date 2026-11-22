import Image from "next/image";

/**
 * The single, universal Yomikura mark. Its violet backdrop is part of the
 * artwork, so the same asset is used in Washi Light and Sumi Dark.
 * Wordmark and link accessible name are supplied by each parent.
 */
export function BrandMark({size = 56}: {size?: number}) {
  return (
    <Image
      src="/art/yomikura-mark-plum.webp"
      alt=""
      width={size}
      height={size}
      className="ym-brand-mark-image"
      draggable={false}
    />
  );
}
