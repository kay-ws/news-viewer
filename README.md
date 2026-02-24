# news-viewer

NHK の RSS フィードを取得・分類して表示する、サイバーパンク風ニュースリーダー。

## 元プロジェクト

[cyber-japanese-news](https://github.com/kiakiraki/cyber-japanese-news) の `rss-fetcher.ts` を移植しています。
サイバーな UI デザインも同プロジェクトのものを流用しました。

## 技術スタック

- **[Hono](https://hono.dev/)** — Cloudflare Workers 向け軽量 Web フレームワーク（JSX SSR）
- **[HTMX](https://htmx.org/)** — クライアントサイド JS なしでの部分更新・フィルタリング
- **[Cloudflare Workers](https://workers.cloudflare.com/)** — エッジランタイム
- **[Cloudflare KV](https://developers.cloudflare.com/kv/)** — カスタムキーワードの永続化
- **fast-xml-parser** — RSS パース

## 主な変更点（元プロジェクトとの差異）

### カテゴリ分類ロジックの改変

- キーワードを `src/keywords.ts` に分離し、カテゴリ別に管理
- 1 つの記事が複数カテゴリに属せるようにマルチカテゴリ対応
- 設定画面（`/settings`）からカテゴリごとにキーワードを追加可能（Cloudflare KV に保存）

### その他

- `isRecent`（30 分以内）フラグを追加し、最新ニュースを上段に分離表示
- `isBreaking` はキーワードマッチのみに限定
- 日付フィルタ（今日 / 昨日 / 2日前 / 3日前 / 全期間）を JST 基準で実装
- 60 秒ごとの自動更新（HTMX `every 60s`）

## URL

https://news-viewer.a3-works.workers.dev

## 開発

```bash
pnpm install
pnpm dev       # http://localhost:8787
```
