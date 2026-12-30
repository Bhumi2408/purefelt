import Image from "next/image";

/** Renders a CMS image ({ src, alt }). Outside links are shown as they are; our own files are optimised. */
export default function Img({ image, alt, className = "", sizes = "100vw", eager = false, ...props }) {
  if (!image?.src) return null;
  const outside = /^https?:/i.test(image.src);
  const sized = props.width ? props : { fill: true, ...props };
  return (
    <Image
      src={image.src}
      alt={alt ?? image.alt ?? ""}
      sizes={sizes}
      quality={85}
      unoptimized={outside}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      className={className}
      {...sized}
    />
  );
}
