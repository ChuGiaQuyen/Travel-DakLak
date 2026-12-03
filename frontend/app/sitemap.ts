import { MetadataRoute } from "next";
import { destinationApi, categoryApi, articleApi } from "@/lib/api/tourism";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://daklak-travel.vn";

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/destinations`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/categories`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/articles`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/map`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/travel-guide`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/itinerary-planner`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];

  let dynamicRoutes: MetadataRoute.Sitemap = [];

  try {
    const [destResp, catResp, artResp] = await Promise.allSettled([
      destinationApi.list({ per_page: 1000 }),
      categoryApi.list({ per_page: 100 }),
      articleApi.list({ per_page: 1000 }),
    ]);

    if (destResp.status === "fulfilled") {
      const destinations = destResp.value.data?.data || [];
      dynamicRoutes = dynamicRoutes.concat(
        destinations.map((d) => ({
          url: `${baseUrl}/destinations/${d.slug}`,
          lastModified: d.updated_at ? new Date(d.updated_at) : new Date(),
          changeFrequency: "weekly" as const,
          priority: 0.7,
        }))
      );
    }

    if (catResp.status === "fulfilled") {
      const categories = catResp.value.data?.data || [];
      dynamicRoutes = dynamicRoutes.concat(
        categories.map((c) => ({
          url: `${baseUrl}/categories/${c.slug}`,
          lastModified: c.updated_at ? new Date(c.updated_at) : new Date(),
          changeFrequency: "weekly" as const,
          priority: 0.6,
        }))
      );
    }

    if (artResp.status === "fulfilled") {
      const articles = artResp.value.data?.data || [];
      dynamicRoutes = dynamicRoutes.concat(
        articles.map((a) => ({
          url: `${baseUrl}/articles/${a.slug}`,
          lastModified: a.updated_at ? new Date(a.updated_at) : new Date(),
          changeFrequency: "weekly" as const,
          priority: 0.6,
        }))
      );
    }
  } catch {
    // If API unavailable, return static routes only
  }

  return [...staticRoutes, ...dynamicRoutes];
}
