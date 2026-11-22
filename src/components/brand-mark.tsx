import Image from "next/image";

/**
 * One restrained, transparent SVG mark for both Washi Light and Sumi Dark.
 * The wordmark and accessible link name are supplied by the parent.
 */
export function BrandMark({size = 56}: {size?: number}) {
  return (
    <Image
      src="/art/yomikura-mark-editorial.svg"
      alt=""
      width={size}
      height={size}
      className="ym-brand-mark-image"
      draggable={false}
    />
  );
}
