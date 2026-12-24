import type { MetadataRoute } from "next";
import { APP_NAME } from "@/lib/i18n";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: APP_NAME, short_name: APP_NAME, id: "/", start_url: "/", display: "standalone", background_color: "#f7f4f2", theme_color: "#f7f4f2",
    icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png" }],
  };
}
