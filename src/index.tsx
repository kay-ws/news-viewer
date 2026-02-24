import { Hono } from 'hono';
import { logger } from 'hono/logger';
import { fetchAllNews } from './rss-fetcher';
import type { Category } from './rss-fetcher';
import { Layout } from './components/Layout';
import { NewsCard } from './components/NewsCard';
import { SettingsPage, CustomKeywordsBlock } from './components/SettingsPage';
import { getCustomKeywords, addCustomKeyword } from './kv';

type Bindings = {
  KEYWORDS_KV: KVNamespace;
};

const app = new Hono<{ Bindings: Bindings }>();

app.use('*', logger());

// JST の「今日から N 日前」の日付範囲を返す
function jstDayRange(daysAgo: number): { start: number; end: number } {
  const JST = 9 * 60 * 60 * 1000;
  const nowJst = Date.now() + JST;
  const todayJst = new Date(nowJst);
  todayJst.setUTCHours(0, 0, 0, 0);
  const startJst = todayJst.getTime() - daysAgo * 86400_000;
  return { start: startJst - JST, end: startJst - JST + 86400_000 };
}

// ページ全体
app.get('/', (c) => {
  const categories: { value: Category | 'all'; label: string }[] = [
    { value: 'all',           label: '全て' },
    { value: 'disaster',      label: '災害' },
    { value: 'crime',         label: '事件' },
    { value: 'politics',      label: '政治' },
    { value: 'international', label: '国際' },
    { value: 'sports',        label: 'スポーツ' },
    { value: 'other',         label: 'その他' },
  ];

  const dateFilters = [
    { value: '0', label: '今日' },
    { value: '1', label: '昨日' },
    { value: '2', label: '2日前' },
    { value: '3', label: '3日前' },
    { value: '',  label: '全期間' },
  ];

  return c.html(
    <Layout>
      <header>
        <h1>NEWS VIEWER</h1>
        <a href="/settings" style="
          font-size: 11px;
          color: #445566;
          text-decoration: none;
          letter-spacing: 0.1em;
          padding: 4px 10px;
          border: 1px solid #223344;
          border-radius: 2px;
          transition: color 0.2s, border-color 0.2s;
        ">
          ⚙ SETTINGS
        </a>
      </header>

      {/* フィルタフォーム（ラジオボタンの状態をHTMXが自動シリアライズ） */}
      <form
        hx-get="/news"
        hx-target="#news-list"
        hx-trigger="load, change, submit, every 60s"
        hx-swap="innerHTML"
        hx-indicator="#loading"
      >
        {/* カテゴリフィルタ */}
        <div class="filters">
          {categories.map(({ value, label }) => (
            <>
              <input
                type="radio"
                name="category"
                id={`cat-${value}`}
                value={value}
                checked={value === 'all'}
              />
              <label for={`cat-${value}`}>{label}</label>
            </>
          ))}
          <button type="submit" style="margin-left: auto;">↻ 更新</button>
        </div>

        {/* 日付フィルタ */}
        <div class="filters day-filters" style="border-top: none; padding-top: 6px; padding-bottom: 10px;">
          {dateFilters.map(({ value, label }) => (
            <>
              <input
                type="radio"
                name="days"
                id={`days-${value === '' ? 'all' : value}`}
                value={value}
                checked={value === '0'}
              />
              <label for={`days-${value === '' ? 'all' : value}`}>{label}</label>
            </>
          ))}
        </div>
      </form>

      <div id="loading" class="htmx-indicator">読み込み中...</div>

      <div id="news-list">
        <p class="loading-msg">LOADING...</p>
      </div>
    </Layout>
  );
});

// ニュース一覧フラグメント（HTMXが部分取得する）
app.get('/news', async (c) => {
  const categoryParam = c.req.query('category');
  const category = (categoryParam && categoryParam !== 'all') ? categoryParam as Category : undefined;
  const daysParam = c.req.query('days');

  const customKeywords = await getCustomKeywords(c.env.KEYWORDS_KV);
  let news = await fetchAllNews(customKeywords);

  if (category) {
    news = news.filter((item) => item.categories.includes(category));
  }

  if (daysParam !== undefined && daysParam !== '') {
    const daysAgo = parseInt(daysParam, 10);
    if (!isNaN(daysAgo)) {
      const { start, end } = jstDayRange(daysAgo);
      news = news.filter((item) => {
        const t = new Date(item.publishedAt).getTime();
        return t >= start && t < end;
      });
    }
  }

  if (news.length === 0) {
    return c.html(
      <p class="loading-msg">該当するニュースがありません</p>
    );
  }

  const recentNews = news.filter((item) => item.isRecent);
  const olderNews  = news.filter((item) => !item.isRecent);

  return c.html(
    <>
      {recentNews.length > 0 && (
        <div style="grid-column: 1 / -1;">
          <h2 style="
            font-size: 11px;
            font-weight: bold;
            letter-spacing: 0.18em;
            color: #00ffcc;
            text-transform: uppercase;
            margin: 0 0 12px;
            padding-bottom: 8px;
            border-bottom: 1px solid #00ffcc44;
          ">
            ▍ 最新ニュース
            <span style="font-weight: normal; color: #00ffcc88; margin-left: 8px;">
              30分以内 · {recentNews.length}件
            </span>
          </h2>
          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 8px; margin-bottom: 24px;">
            {recentNews.map((item) => (
              <NewsCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      )}

      {recentNews.length > 0 && olderNews.length > 0 && (
        <hr style="grid-column: 1 / -1;
          border: none;
          border-top: 1px solid #1e2a3a;
          margin: 8px 0 24px;
        " />
      )}

      {olderNews.length > 0 && (
        <div style="grid-column: 1 / -1;">
          {recentNews.length > 0 && (
            <h2 style="
              font-size: 11px;
              font-weight: bold;
              letter-spacing: 0.18em;
              color: #556677;
              text-transform: uppercase;
              margin: 0 0 12px;
              padding-bottom: 8px;
              border-bottom: 1px solid #2a3a4a;
            ">
              ▍ ニュース
              <span style="font-weight: normal; color: #3a4a5a; margin-left: 8px;">
                {olderNews.length}件
              </span>
            </h2>
          )}
          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 8px;">
            {olderNews.map((item) => (
              <NewsCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      )}
    </>
  );
});

// 設定ページ
app.get('/settings', async (c) => {
  const customKeywords = await getCustomKeywords(c.env.KEYWORDS_KV);
  return c.html(<SettingsPage customKeywords={customKeywords} />);
});

// キーワード追加（HTMX POST）
app.post('/settings/keywords', async (c) => {
  const body = await c.req.parseBody();
  const category = body['category'] as Category;
  const keyword = (body['keyword'] as string)?.trim();

  if (!keyword || !category) {
    return c.html(<CustomKeywordsBlock category={category} keywords={[]} />);
  }

  const updated = await addCustomKeyword(c.env.KEYWORDS_KV, category, keyword);
  return c.html(
    <CustomKeywordsBlock category={category} keywords={updated[category] ?? []} />
  );
});

export default app;
