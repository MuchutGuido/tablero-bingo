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
    turbopack: {
      // En Windows, si `next dev` arranca con la unidad en minúscula (d:\ en vez de D:\,
      // como pasa en la terminal de VS Code o en Git Bash), Turbopack queda en un bucle:
      // CPU al máximo, memoria creciendo y páginas que tardan minutos en cargar.
      root: process.cwd().replace(/^[a-z]:/, (unidad) => unidad.toUpperCase()),
    },
  };
}
