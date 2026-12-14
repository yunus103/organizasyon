import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { sanityFetch } from "@/sanity/lib/client";
import { postsQuery } from "@/sanity/lib/queries";
import { Post } from "@/types";
import { groupPostsByTag, MIN_POSTS_TO_INDEX_TAG } from "@/lib/tags";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/layout/PageHero";
import { PostCard } from "@/components/blog/PostCard";

interface TagPageProps {
  params: Promise<{ tag: string }>;
}

const baseUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.nilayorganizasyon.com";

async function getTagGroups() {
  const posts = await sanityFetch<Post[]>({ query: postsQuery, tags: ["post"] });
  return groupPostsByTag(posts);
}

export async function generateStaticParams() {
  const groups = await getTagGroups();
  return [...groups.keys()].map((tag) => ({ tag }));
}

export async function generateMetadata({ params }: TagPageProps): Promise<Metadata> {
  const { tag } = await params;
  const group = (await getTagGroups()).get(tag);
  if (!group) return { title: "Etiket Bulunamadı" };

  const title = `${group.name} Etiketli Yazılar`;
  const description = `${group.name} ile ilgili blog yazıları: ${group.posts
    .slice(0, 3)
    .map((p) => p.title)
    .join(", ")}.`;

  return {
    title,
    description,
    alternates: { canonical: `/etiket/${tag}` },
    openGraph: { title, description, url: `${baseUrl}/etiket/${tag}`, type: "website" },
    ...(group.posts.length < MIN_POSTS_TO_INDEX_TAG && {
      robots: { index: false, follow: true },
    }),
  };
}

export default async function TagPage({ params }: TagPageProps) {
  const { tag } = await params;
  const group = (await getTagGroups()).get(tag);
  if (!group) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${group.name} Etiketli Yazılar`,
    url: `${baseUrl}/etiket/${tag}`,
    inLanguage: "tr-TR",
    hasPart: group.posts.slice(0, 20).map((p) => ({
      "@type": "BlogPosting",
      headline: p.title,
      url: `${baseUrl}/${p.slug}`,
      datePublished: p.publishedAt,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PageHero
        title={`#${group.name}`}
        breadcrumbs={[{ label: "Blog", href: "/blog" }, { label: `#${group.name}` }]}
      />

      <div className="pb-16 md:pb-24 md:-mt-8 relative z-20">
        <Container>
          <div className="bg-white rounded-3xl shadow-xl px-4 py-10 md:p-12 mb-12">
            <p className="text-center text-muted-foreground max-w-2xl mx-auto mb-12">
              &quot;{group.name}&quot; etiketiyle yazılmış {group.posts.length} yazı
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {group.posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </div>
        </Container>
      </div>
    </>
  );
}
