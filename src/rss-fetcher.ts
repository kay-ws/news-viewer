import { XMLParser } from 'fast-xml-parser';
import { BREAKING_KEYWORDS, CATEGORY_KEYWORDS } from './keywords';
import type { CustomKeywords } from './kv';

const RSS_FEEDS = [
  'https://news.web.nhk/n-data/conf/na/rss/cat0.xml', // 主要
  'https://news.web.nhk/n-data/conf/na/rss/cat1.xml', // 社会
  'https://news.web.nhk/n-data/conf/na/rss/cat3.xml', // 政治
  'https://news.web.nhk/n-data/conf/na/rss/cat4.xml', // 経済
  'https://news.web.nhk/n-data/conf/na/rss/cat5.xml', // 国際
];

const RECENT_THRESHOLD_MS = 30 * 60 * 1000; // 30分

export type Category = 'disaster' | 'crime' | 'politics' | 'sports' | 'international' | 'other';

export interface NewsItem {
  id: string;
  title: string;
  link: string;
  source: string;
  publishedAt: string;
  isBreaking: boolean;
  isRecent: boolean;
  categories: Category[];
}

interface RssItem {
  title?: string | { __cdata?: string };
  link?: string;
  pubDate?: string;
  'dc:date'?: string;
}

function hashString(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return Math.abs(hash).toString(36);
}

function extractText(value: string | { __cdata?: string } | undefined): string {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (value.__cdata) return value.__cdata;
  return '';
}

function classifyCategories(title: string, customKeywords: CustomKeywords): Category[] {
  const matched: Category[] = [];
  for (const [category, defaults] of Object.entries(CATEGORY_KEYWORDS)) {
    const extra = customKeywords[category as Category] ?? [];
    const all = [...defaults, ...extra];
    if (all.some((kw) => title.includes(kw))) {
      matched.push(category as Category);
    }
  }
  return matched.length > 0 ? matched : ['other'];
}

function checkIsBreaking(title: string): boolean {
  return BREAKING_KEYWORDS.some((kw) => title.includes(kw));
}

function checkIsRecent(publishedAt: string): boolean {
  return Date.now() - new Date(publishedAt).getTime() < RECENT_THRESHOLD_MS;
}

export async function fetchAllNews(customKeywords: CustomKeywords = {}): Promise<NewsItem[]> {
  const parser = new XMLParser({
    ignoreAttributes: false,
    cdataPropName: '__cdata',
  });

  const results = await Promise.allSettled(
    RSS_FEEDS.map(async (url) => {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const xml = await res.text();
      return parser.parse(xml);
    })
  );

  const allNews: NewsItem[] = [];
  const seenIds = new Set<string>();

  for (const result of results) {
    if (result.status !== 'fulfilled') continue;

    const parsed = result.value;
    const items: RssItem[] = parsed?.rss?.channel?.item ?? parsed?.['rdf:RDF']?.item ?? [];
    const itemList = Array.isArray(items) ? items : [items];

    for (const item of itemList) {
      const title = extractText(item.title);
      const link = typeof item.link === 'string' ? item.link : '';
      if (!title || !link) continue;

      const id = hashString(link);
      if (seenIds.has(id)) continue;
      seenIds.add(id);

      const publishedAt = new Date(
        item.pubDate ?? item['dc:date'] ?? new Date().toISOString()
      ).toISOString();

      allNews.push({
        id,
        title,
        link,
        source: 'nhk',
        publishedAt,
        isBreaking: checkIsBreaking(title),
        isRecent: checkIsRecent(publishedAt),
        categories: classifyCategories(title, customKeywords),
      });
    }
  }

  allNews.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  return allNews;
}
