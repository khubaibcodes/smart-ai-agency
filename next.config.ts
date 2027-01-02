import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    return [
      {
        source: "/voice-agents",
        destination: "/services/voice-ai-agents",
        permanent: true,
      },
      {
        source: "/services/ai-voice-agents",
        destination: "/services/voice-ai-agents",
        permanent: true,
      },
      {
        source: "/industries/trades",
        destination: "/industries/home-services",
        permanent: true,
      },
      // One page per search: these covered the same topic as the target.
      {
        source: "/industries/dental",
        destination: "/ai-receptionist-for-dentists",
        permanent: true,
      },
      {
        source: "/resources/field-2026-12-21-extra",
        destination: "/resources/dentists-callback-guide",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
