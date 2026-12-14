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
    ];
  },
};

export default nextConfig;
