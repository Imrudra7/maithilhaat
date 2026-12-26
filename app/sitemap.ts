import type { MetadataRoute } from "next";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://maithilart.in";
  const staticRoutes = [
    "",
    "/shop",
    "/about",
    "/contact",
    "/shipping-policy",
    "/refund-policy",
    "/privacy-policy",
    "/terms",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1.0 : 0.7,
  }));

  try {
    const apiBase = process.env.NEXT_PUBLIC_API_URL || "https://server.maithilart.in";
    const res = await fetch(`${apiBase}/product/api/public/all`, {
      next: { revalidate: 3600 },
    });
    if (res.ok) {
      const json = await res.json();
      const products: Array<{ slug?: string; updatedAt?: string }> = Array.isArray(json?.data)
        ? json.data
        : [];
      const productRoutes = products
        .filter((p) => Boolean(p.slug))
        .map((p) => ({
          url: `${baseUrl}/product/${p.slug}`,
          lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
          changeFrequency: "daily" as const,
          priority: 0.9,
        }));
      return [...staticRoutes, ...productRoutes];
    }
  } catch {
    // Fallback to static routes if backend is unreachable during build
  }

  return staticRoutes;
}
