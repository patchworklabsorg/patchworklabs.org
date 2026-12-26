import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";

// A page that sets no openGraph or twitter gets the layout's, with the home
// page's title, description and URL. A page that sets one replaces the whole
// object, so the shared image and site fields are here too.
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const fullTitle = `${title} | Patchwork Labs`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description,
      url: `${SITE_URL}${path}`,
      siteName: "Patchwork Labs",
      type: "website",
      images: [
        {
          url: "/og.png",
          width: 1200,
          height: 630,
          alt: "Patchwork Labs: a community of makers, stitched together from around the world.",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: ["/og.png"],
    },
  };
}
