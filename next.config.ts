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
    ];
  },
};

export default nextConfig;
