import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Patak",
    short_name: "Patak",
    description: "A personal water tracker.",
    start_url: "/",
    display: "standalone",
    background_color: "#EEF6FF",
    theme_color: "#EEF6FF",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
