export function Layout({ children }: { children: unknown }) {
  return (
    <html lang="ja">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>News Viewer</title>
        <script src="https://unpkg.com/htmx.org@2.0.4" crossorigin="anonymous" />
        <style>{`
          *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

          body {
            background: #0d0d14;
            color: #c8c8d8;
            font-family: 'Hiragino Sans', 'Noto Sans JP', sans-serif;
            min-height: 100vh;
          }

          header {
            padding: 12px 24px;
            border-bottom: 1px solid rgba(0, 255, 255, 0.15);
            display: flex;
            align-items: center;
            justify-content: space-between;
            background: rgba(13, 13, 20, 0.95);
            position: sticky;
            top: 0;
            z-index: 10;
          }

          header h1 {
            font-size: 16px;
            letter-spacing: 0.15em;
            color: #00ffff;
            text-transform: uppercase;
          }

          .filters {
            display: flex;
            gap: 8px;
            padding: 12px 24px;
            border-bottom: 1px solid rgba(0, 255, 255, 0.08);
            flex-wrap: wrap;
          }

          /* ラジオボタンを非表示にしてラベルをボタン風に */
          .filters input[type=radio] {
            display: none;
          }

          .filters label,
          .filters button {
            padding: 4px 12px;
            font-size: 11px;
            letter-spacing: 0.1em;
            text-transform: uppercase;
            border: 1px solid rgba(0, 255, 255, 0.25);
            background: transparent;
            color: #88aaaa;
            cursor: pointer;
            border-radius: 2px;
            transition: all 0.2s;
            display: inline-block;
            user-select: none;
          }

          .filters label:hover,
          .filters button:hover,
          .filters input[type=radio]:checked + label {
            border-color: #00ffff;
            color: #00ffff;
            background: rgba(0, 255, 255, 0.06);
          }

          .day-filters label {
            font-size: 10px;
          }

          #news-list {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
            gap: 12px;
            padding: 16px 24px;
          }

          .htmx-indicator {
            display: none;
            padding: 8px 24px;
            font-size: 11px;
            letter-spacing: 0.1em;
            color: #00ffff;
          }

          .htmx-request .htmx-indicator { display: block; }
          .htmx-request.htmx-indicator { display: block; }

          .loading-msg {
            grid-column: 1 / -1;
            text-align: center;
            padding: 48px;
            color: #445566;
            font-size: 13px;
            letter-spacing: 0.1em;
          }
        `}</style>
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
