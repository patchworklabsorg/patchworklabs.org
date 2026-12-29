"use client";

import Image from "next/image";
import { useState } from "react";

// The quilt block of a digital card, and the button that swaps it for the QR
// code of the same page.
export default function CardArt({
  slug,
  name,
  block,
  seam,
  children,
}: {
  slug: string;
  name: string;
  block: string;
  seam: string;
  children: React.ReactNode;
}) {
  const [showQr, setShowQr] = useState(false);

  return (
    <>
      <div
        className={`relative aspect-square w-full border-b-2 border-dashed ${seam}`}
      >
        <Image
          key={showQr ? "qr" : "block"}
          src={`/team/cards/${slug}${showQr ? "-qr" : ""}.svg`}
          alt={showQr ? `QR code for the card of ${name}` : block}
          fill
          priority
          unoptimized
        />
      </div>
      <div className="p-6">
        {children}
        <button
          type="button"
          onClick={() => setShowQr(!showQr)}
          className="stitch mt-3 min-h-12 w-full cursor-pointer px-5 font-medium text-ink transition-colors hover:text-grape"
        >
          {showQr ? "Show my quilt block" : "Show my QR code"}
        </button>
      </div>
    </>
  );
}
