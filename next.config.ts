import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

export default function nextConfig(phase: string): NextConfig {
  const esDesarrollo = phase === PHASE_DEVELOPMENT_SERVER;

  return {
    output: "export",
    // Rutas relativas para que el sitio exportado funcione abierto con file:// (Electron).
    // Solo en el build: en `next dev` un assetPrefix relativo impide que React hidrate la
    // página (los botones y el formulario quedan sin manejadores de eventos).
    assetPrefix: esDesarrollo ? undefined : "./",
    trailingSlash: true,
    images: {
      unoptimized: true, // No hay servidor que optimice imágenes en un sitio estático.
    },
  };
}
