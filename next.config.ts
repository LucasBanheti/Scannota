import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* @ts-ignore - Desabilita o erro do TS para a chave turbo enquanto o Next.js atualiza os tipos */
  turbo: {
    rules: {
      "*.svg": {
        loaders: ["@svgr/webpack"],
        as: "*.js",
      },
    },
  },
  // Se você tiver outras configurações como 'images', coloque-as aqui abaixo
};

export default nextConfig;
