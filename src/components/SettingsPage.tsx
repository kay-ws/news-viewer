import { Layout } from './Layout';
import { CATEGORY_KEYWORDS, BREAKING_KEYWORDS } from '../keywords';
import type { CustomKeywords } from '../kv';
import type { Category } from '../rss-fetcher';

const CATEGORY_LABEL: Record<Category, string> = {
  disaster:      '災害',
  crime:         '事件',
  politics:      '政治',
  sports:        'スポーツ',
  international: '国際',
  other:         'その他',
};

const CATEGORY_COLOR: Record<Category, string> = {
  disaster:      '#ff3030',
  crime:         '#ff00ff',
  politics:      '#ff8800',
  sports:        '#00ff88',
  international: '#4488ff',
  other:         '#00ffff',
};

const ALL_CATEGORIES: Category[] = ['disaster', 'crime', 'politics', 'sports', 'international'];

function KeywordTag({ word, custom }: { word: string; custom?: boolean }) {
  return (
    <span style={`
      display: inline-block;
      font-size: 11px;
      padding: 2px 8px;
      border-radius: 2px;
      border: 1px solid ${custom ? '#00ffcc44' : '#334455'};
      background: ${custom ? '#00ffcc11' : 'transparent'};
      color: ${custom ? '#00ffcc' : '#778899'};
      letter-spacing: 0.04em;
    `}>
      {word}
    </span>
  );
}

function CategorySection({
  category,
  customKeywords,
}: {
  category: Category;
  customKeywords: string[];
}) {
  const color = CATEGORY_COLOR[category];
  const label = CATEGORY_LABEL[category];
  const defaults = CATEGORY_KEYWORDS[category] ?? [];

  return (
    <div
      id={`section-${category}`}
      style={`
        padding: 16px;
        border-radius: 4px;
        border-left: 3px solid ${color}44;
        background: rgba(18, 18, 28, 0.7);
      `}
    >
      <div style={`
        font-size: 11px;
        font-weight: bold;
        letter-spacing: 0.15em;
        color: ${color};
        margin-bottom: 12px;
        text-transform: uppercase;
      `}>
        {label}
      </div>

      {/* デフォルトキーワード */}
      <div style="margin-bottom: 10px;">
        <div style="font-size: 10px; color: #445566; letter-spacing: 0.08em; margin-bottom: 6px;">
          デフォルト
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 4px;">
          {defaults.map((kw) => <KeywordTag key={kw} word={kw} />)}
        </div>
      </div>

      {/* 追加済みキーワード */}
      <div
        id={`custom-${category}`}
        style="margin-bottom: 12px;"
      >
        {customKeywords.length > 0 && (
          <>
            <div style="font-size: 10px; color: #00ffcc88; letter-spacing: 0.08em; margin-bottom: 6px;">
              追加済み
            </div>
            <div style="display: flex; flex-wrap: wrap; gap: 4px;">
              {customKeywords.map((kw) => <KeywordTag key={kw} word={kw} custom />)}
            </div>
          </>
        )}
      </div>

      {/* 追加フォーム */}
      <form
        hx-post="/settings/keywords"
        hx-target={`#custom-${category}`}
        hx-swap="outerHTML"
        style="display: flex; gap: 8px;"
      >
        <input type="hidden" name="category" value={category} />
        <input
          type="text"
          name="keyword"
          placeholder="キーワードを追加..."
          required
          style={`
            flex: 1;
            background: rgba(0,0,0,0.3);
            border: 1px solid #223344;
            border-radius: 2px;
            padding: 4px 10px;
            font-size: 12px;
            color: #c8c8d8;
            outline: none;
            min-width: 0;
          `}
        />
        <button
          type="submit"
          style={`
            padding: 4px 14px;
            font-size: 11px;
            letter-spacing: 0.08em;
            border: 1px solid ${color}44;
            background: ${color}11;
            color: ${color};
            border-radius: 2px;
            cursor: pointer;
          `}
        >
          追加
        </button>
      </form>
    </div>
  );
}

export function SettingsPage({ customKeywords }: { customKeywords: CustomKeywords }) {
  return (
    <Layout>
      <header>
        <div style="display: flex; align-items: center; gap: 16px;">
          <a href="/" style="color: #445566; text-decoration: none; font-size: 13px;">← 戻る</a>
          <h1>SETTINGS</h1>
        </div>
        <span style="font-size: 11px; color: #445566; letter-spacing: 0.1em;">KEYWORDS</span>
      </header>

      <div style="padding: 20px 24px; max-width: 900px;">

        {/* BREAKING キーワード（表示のみ） */}
        <div style="margin-bottom: 28px;">
          <h2 style="
            font-size: 11px;
            font-weight: bold;
            letter-spacing: 0.18em;
            color: #ff3030;
            text-transform: uppercase;
            margin-bottom: 12px;
            padding-bottom: 8px;
            border-bottom: 1px solid #ff303033;
          ">
            ▍ BREAKING 判定キーワード
          </h2>
          <div style="display: flex; flex-wrap: wrap; gap: 4px;">
            {BREAKING_KEYWORDS.map((kw) => <KeywordTag key={kw} word={kw} />)}
          </div>
        </div>

        {/* カテゴリキーワード */}
        <h2 style="
          font-size: 11px;
          font-weight: bold;
          letter-spacing: 0.18em;
          color: #556677;
          text-transform: uppercase;
          margin-bottom: 16px;
          padding-bottom: 8px;
          border-bottom: 1px solid #2a3a4a;
        ">
          ▍ カテゴリキーワード
          <span style="font-weight: normal; color: #3a4a5a; margin-left: 8px;">
            シアン色 = 追加済み
          </span>
        </h2>

        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(380px, 1fr)); gap: 12px;">
          {ALL_CATEGORIES.map((cat) => (
            <CategorySection
              key={cat}
              category={cat}
              customKeywords={customKeywords[cat] ?? []}
            />
          ))}
        </div>
      </div>
    </Layout>
  );
}

// HTMX 部分更新用：カテゴリの追加済みキーワードブロックのみ返す
export function CustomKeywordsBlock({
  category,
  keywords,
}: {
  category: Category;
  keywords: string[];
}) {
  return (
    <div id={`custom-${category}`} style="margin-bottom: 12px;">
      {keywords.length > 0 && (
        <>
          <div style="font-size: 10px; color: #00ffcc88; letter-spacing: 0.08em; margin-bottom: 6px;">
            追加済み
          </div>
          <div style="display: flex; flex-wrap: wrap; gap: 4px;">
            {keywords.map((kw) => <KeywordTag key={kw} word={kw} custom />)}
          </div>
        </>
      )}
    </div>
  );
}
