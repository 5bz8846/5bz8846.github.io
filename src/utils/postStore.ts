import { BlogPost } from '../types';

const STORAGE_KEY = 'hacker_research_blog_posts_v2';
let memoryPostsCache: BlogPost[] | null = null;

export function getAllPostsFromStorage(): BlogPost[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved !== null) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        const posts = parsed.map((p) => ({
          ...p,
          imageUrl: p.imageUrl || '',
          published: p.published !== false,
        }));
        memoryPostsCache = posts;
        return posts;
      }
    }
  } catch (err) {
    console.error('Failed to parse stored posts:', err);
  }

  if (memoryPostsCache !== null) {
    return memoryPostsCache;
  }

  // Initialize empty state
  const initial: BlogPost[] = [];
  memoryPostsCache = initial;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  } catch (err) {
    console.error('Failed to save initial posts:', err);
  }
  return initial;
}

export function getStoredPosts(includeUnpublished: boolean = false): BlogPost[] {
  const all = getAllPostsFromStorage();
  if (includeUnpublished) {
    return all;
  }
  return all.filter((p) => p.published !== false);
}

export function saveStoredPosts(posts: BlogPost[]): void {
  memoryPostsCache = posts;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
    window.dispatchEvent(new Event('posts_updated'));
  } catch (err) {
    console.warn('LocalStorage quota exceeded when saving posts, relying on in-memory cache:', err);
    window.dispatchEvent(new Event('posts_updated'));
  }
}

export function addStoredPost(newPostData: Omit<BlogPost, 'id'>): BlogPost {
  const currentPosts = getAllPostsFromStorage();
  
  const rawSlug = newPostData.slug?.trim() || newPostData.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'post';

  let uniqueId = rawSlug;
  let counter = 1;
  while (currentPosts.some((p) => p.id === uniqueId || p.slug === uniqueId)) {
    uniqueId = `${rawSlug}-${counter}`;
    counter++;
  }

  const newPost: BlogPost = {
    ...newPostData,
    slug: uniqueId,
    id: uniqueId,
    published: newPostData.published !== false,
  };

  const updated = [newPost, ...currentPosts];
  saveStoredPosts(updated);
  return newPost;
}

export function updateStoredPost(id: string, updatedData: Partial<BlogPost>): BlogPost | null {
  const currentPosts = getAllPostsFromStorage();
  const index = currentPosts.findIndex((p) => p.id === id || p.slug === id);
  if (index === -1) return null;

  const existing = currentPosts[index];

  const updatedPost: BlogPost = {
    ...existing,
    ...updatedData,
    id: existing.id, // preserve immutable ID
    slug: updatedData.slug?.trim() || existing.slug || existing.id,
  };

  currentPosts[index] = updatedPost;
  saveStoredPosts(currentPosts);
  return updatedPost;
}

export function deleteStoredPost(id: string): BlogPost[] {
  const currentPosts = getAllPostsFromStorage();
  const updated = currentPosts.filter((p) => p.id !== id && p.slug !== id);
  saveStoredPosts(updated);
  return updated;
}

export function resetStoredPostsToDefault(): BlogPost[] {
  saveStoredPosts([]);
  return [];
}
