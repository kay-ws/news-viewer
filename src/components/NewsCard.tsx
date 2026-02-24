import type { NewsItem, Category } from '../rss-fetcher';

const CATEGORY_COLOR: Record<Category, string> = {
  disaster:      '#ff3030',
  crime:         '#ff00ff',
  politics:      '#ff8800',
  sports:        '#00ff88',
  international: '#4488ff',
  other:         '#00ffff',
};

const CATEGORY_LABEL: Record<Category, string> = {
  disaster:      '災害',
  crime:         '事件',
  politics:      '政治',
  sports:        'スポーツ',
  international: '国際',
  other:         'その他',
};

function timeAgo(dateStr: string): string {
  const JST = 9 * 60 * 60 * 1000;
  const now = Date.now();
  const diff = now - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60_000);

  if (minutes < 1) return 'たった今';
  if (minutes < 60) return `${minutes}分前`;

  // JST 日付で「今日か否か」を判定
  const nowJst = new Date(now + JST);
  const artJst = new Date(new Date(dateStr).getTime() + JST);
  const sameDay =
    nowJst.getUTCFullYear() === artJst.getUTCFullYear() &&
    nowJst.getUTCMonth()    === artJst.getUTCMonth()    &&
    nowJst.getUTCDate()     === artJst.getUTCDate();

  if (sameDay) {
    return `${Math.floor(minutes / 60)}時間前`;
  }

  // 別日（昨日以前）→ M/D HH:mm 表示
  const hh = String(artJst.getUTCHours()).padStart(2, '0');
  const mm = String(artJst.getUTCMinutes()).padStart(2, '0');
  return `${artJst.getUTCMonth() + 1}/${artJst.getUTCDate()} ${hh}:${mm}`;
}

export function NewsCard({ item }: { item: NewsItem }) {
  const primaryColor = CATEGORY_COLOR[item.categories[0]];

  return (
    <a
      href={item.link}
      target="_blank"
      rel="noopener noreferrer"
      style={`
        display: block;
        padding: 14px;
        border-radius: 4px;
        border-left: 3px solid ${primaryColor};
        background: rgba(18, 18, 28, 0.7);
        text-decoration: none;
        transition: background 0.2s;
        ${item.isBreaking ? `box-shadow: 0 0 12px rgba(255,48,48,0.15);` : ''}
      `}
    >
      <div style="display: flex; gap: 6px; align-items: center; flex-wrap: wrap; margin-bottom: 8px;">
        {item.categories.map((cat) => {
          const color = CATEGORY_COLOR[cat];
          return (
            <span key={cat} style={`
              font-size: 10px;
              padding: 2px 6px;
              border: 1px solid ${color}40;
              background: ${color}10;
              color: ${color};
              letter-spacing: 0.08em;
              text-transform: uppercase;
              border-radius: 2px;
              font-weight: bold;
            `}>
              {CATEGORY_LABEL[cat]}
            </span>
          );
        })}
        {item.isBreaking && (
          <span style="
            font-size: 10px;
            padding: 2px 6px;
            border: 1px solid rgba(255,48,48,0.4);
            background: rgba(255,48,48,0.1);
            color: #ff3030;
            letter-spacing: 0.08em;
            text-transform: uppercase;
            border-radius: 2px;
            font-weight: bold;
          ">
            BREAKING
          </span>
        )}
      </div>

      <p style="
        font-size: 13px;
        line-height: 1.55;
        color: #dde;
        margin-bottom: 10px;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      ">
        {item.title}
      </p>

      <div style="display: flex; justify-content: space-between; font-size: 10px; color: #556677; letter-spacing: 0.06em;">
        <span style="text-transform: uppercase;">{item.source}</span>
        <span>{timeAgo(item.publishedAt)}</span>
      </div>
    </a>
  );
}
