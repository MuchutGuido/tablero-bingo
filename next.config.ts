import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  assetPrefix: "./",
  trailingSlash: true,
  images: {
    unoptimized: true, // Evita que Next.js intente optimizar imágenes en el servidor (ya que no hay servidor)
  },
};

export default nextConfig;
