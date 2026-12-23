"use client";
import { useState } from "react";
import Image from "next/image";

/**
 * Company logo on a white tile, so marks drawn for light backgrounds stay legible
 * in dark mode. Shows the company's initial when there is no logo or it fails to
 * load. Decorative: the company name is always written next to it.
 */
export default function CompanyLogo({
  src,
  company,
  size,
}: {
  src: string;
  company: string;
  size: number;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <span
      className="grid shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-white p-1"
      style={{ width: size, height: size }}
    >
      {src && !failed ? (
        <Image
          src={src}
          alt=""
          width={size}
          height={size}
          // next/image rejects hosts missing from next.config, and logos can come from anywhere.
          unoptimized={!src.startsWith("/")}
          onError={() => setFailed(true)}
          className="h-full w-full object-contain"
        />
      ) : (
        <span aria-hidden className="font-heading font-semibold text-blue-600">
          {company.charAt(0).toUpperCase()}
        </span>
      )}
    </span>
  );
}
