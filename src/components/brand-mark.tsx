import Image from "next/image";

/**
 * Approved moon/book/sakura artwork cropped from the original user image.
 * The wordmark and accessible link name are supplied by the parent.
 */
export function BrandMark({size = 56}: {size?: number}) {
  return (
    <Image
      src="/art/yomikura-approved.webp"
      alt=""
      width={size}
      height={size}
      className="ym-brand-mark-image"
      draggable={false}
    />
  );
}
