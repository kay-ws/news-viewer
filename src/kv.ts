import type { Category } from './rss-fetcher';

const KV_KEY = 'custom_keywords';

export type CustomKeywords = Partial<Record<Category, string[]>>;

export async function getCustomKeywords(kv: KVNamespace): Promise<CustomKeywords> {
  const raw = await kv.get(KV_KEY);
  if (!raw) return {};
  try {
    return JSON.parse(raw) as CustomKeywords;
  } catch {
    return {};
  }
}

export async function addCustomKeyword(
  kv: KVNamespace,
  category: Category,
  keyword: string,
): Promise<CustomKeywords> {
  const current = await getCustomKeywords(kv);
  const existing = current[category] ?? [];
  if (existing.includes(keyword)) return current;

  const updated: CustomKeywords = {
    ...current,
    [category]: [...existing, keyword],
  };
  await kv.put(KV_KEY, JSON.stringify(updated));
  return updated;
}
