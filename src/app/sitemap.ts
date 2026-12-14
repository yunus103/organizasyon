import { MetadataRoute } from "next";
import { sanityFetch } from "@/sanity/lib/client";
import { projectsQuery, servicesQuery, postsQuery } from "@/sanity/lib/queries";
import { Project, Service, Post } from "@/types";
import { groupPostsByTag, MIN_POSTS_TO_INDEX_TAG } from "@/lib/tags";

const baseUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.nilayorganizasyon.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Fetch dynamic routes
  const [services, projects, posts] = await Promise.all([
    sanityFetch<Service[]>({ query: servicesQuery, tags: ["service"] }),
    sanityFetch<Project[]>({ query: projectsQuery, tags: ["project"] }),
    sanityFetch<Post[]>({ query: postsQuery, tags: ["post"] }),
  ]);

  const serviceUrls = services.map((service) => ({
    url: `${baseUrl}/hizmetler/${service.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const projectUrls = projects.map((project) => ({
    url: `${baseUrl}/etkinliklerimiz/${project.slug}`,
    lastModified: project.date ? new Date(project.date) : new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const postUrls = posts.map((post) => ({
    url: `${baseUrl}/${post.slug}`,
    lastModified: post.publishedAt ? new Date(post.publishedAt) : new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  // Only indexable tag pages belong in the sitemap (see MIN_POSTS_TO_INDEX_TAG)
  const tagUrls = [...groupPostsByTag(posts).values()]
    .filter((g) => g.posts.length >= MIN_POSTS_TO_INDEX_TAG)
    .map((g) => ({
      url: `${baseUrl}/etiket/${g.slug}`,
      lastModified: new Date(
        Math.max(...g.posts.map((p) => new Date(p.publishedAt || Date.now()).getTime()))
      ),
      changeFrequency: "weekly" as const,
      priority: 0.5,
    }));

  const staticUrls = [
    {
      url: `${baseUrl}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 1,
    },
    {
      url: `${baseUrl}/hakkimizda`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/hizmetler`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/etkinliklerimiz`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/iletisim`,
      lastModified: new Date(),
      changeFrequency: "yearly" as const,
      priority: 0.7,
    },
  ];

  return [...staticUrls, ...serviceUrls, ...projectUrls, ...postUrls, ...tagUrls];
}
