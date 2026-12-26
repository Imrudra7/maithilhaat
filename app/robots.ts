import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/checkout", "/payment", "/orders", "/profile", "/dashboard"],
      },
    ],
    sitemap: "https://maithilart.in/sitemap.xml",
  };
}
