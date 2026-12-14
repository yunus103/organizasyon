import { turkishSlugify } from "@/sanity/lib/slugify";
import { Post } from "@/types";

export type TagGroup = { slug: string; name: string; posts: Post[] };

export function tagSlug(tag: string) {
  return turkishSlugify(tag);
}

// Tags with different spelling but the same slug ("Düğün" / "düğün") collapse into one page.
export function groupPostsByTag(posts: Post[]): Map<string, TagGroup> {
  const groups = new Map<string, TagGroup>();
  for (const post of posts) {
    for (const tag of post.tags ?? []) {
      const slug = tagSlug(tag);
      if (!slug) continue;
      const group = groups.get(slug) ?? { slug, name: tag.trim(), posts: [] };
      if (!group.posts.some((p) => p.id === post.id)) group.posts.push(post);
      groups.set(slug, group);
    }
  }
  return groups;
}

// Single-post tag pages are thin content; keep them crawlable but out of the index.
export const MIN_POSTS_TO_INDEX_TAG = 2;
