import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/photo-**",
      },
    ],
  },
  // three.js ships ESM that benefits from being transpiled together with R3F/drei.
  transpilePackages: ["three"],
  // Fija la raíz del proyecto (evita que un package-lock.json en carpetas superiores la confunda).
  turbopack: { root: process.cwd() },
};

export default nextConfig;
