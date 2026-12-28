import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Retired effects (SCOPE.md). Their install URLs still work; only the page has moved.
  redirects: async () => [
    {
      source: "/effects/tilt-card",
      destination: "/effects/cipher-card",
      permanent: true,
    },
    {
      source: "/effects/chase-border-card",
      destination: "/effects/electric-border-card",
      permanent: true,
    },
    {
      source: "/effects/reveal-card",
      destination: "/effects/weigh-card",
      permanent: true,
    },
    {
      source: "/effects/lens-card",
      destination: "/effects/analyzer-card",
      permanent: true,
    },
    // Hidden, not retired (lib/registry.ts), so the redirect is a temporary one.
    {
      source: "/effects/depth-image",
      destination: "/#group-image",
      permanent: false,
    },
  ],
};

export default nextConfig;
