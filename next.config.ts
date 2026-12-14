import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The gift letter reads its fonts and images from disk at run time.
  outputFileTracingIncludes: {
    "/api/stripe/webhook": ["./src/lib/donation-letter/assets/**/*"],
  },
  async redirects() {
    return [
      // Legacy location → canonical RFC 9116 path
      {
        source: "/security.txt",
        destination: "/.well-known/security.txt",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
