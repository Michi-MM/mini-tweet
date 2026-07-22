# mini-tweet

シンプルな X (旧 Twitter) 風のミニアプリです。メール/パスワードでログインし(二段階認証なし)、投稿するとタイムラインに表示されます。フレームワークやビルドツールは使わず、素の HTML/CSS/JS + Supabase JS SDK だけで動きます。

## 構成

- `site/` — 静的サイト本体(GitHub Pages で配信されるのはこのフォルダ)
  - `index.html` / `style.css` / `app.js` — ログイン・投稿・タイムラインの UI とロジック
  - `config.js` — Supabase の接続情報
- `supabase/migrations/` — データベーススキーマ(profiles / posts テーブル、RLS ポリシー)
- `.github/workflows/deploy-pages.yml` — push するたびに GitHub Pages へ自動デプロイする GitHub Actions

## データベース設計

- `profiles`: ユーザー ID とユーザー名。新規登録時にトリガーで自動作成されます。
- `posts`: 投稿内容・投稿者・投稿日時。
- 両テーブルとも Row Level Security (RLS) を有効化:
  - 誰でも閲覧可能 (`select`)
  - 自分の行だけ挿入・更新可能 (`insert` / `update` は `auth.uid()` と一致する行のみ)

## 環境変数・APIキーについて

`site/config.js` には Supabase の **URL** と **anon (publishable) キー** を直接書いています。これは Supabase の公式クイックスタートと同じ標準的なやり方で、このキーはブラウザに埋め込まれる前提の「公開キー」です。安全性は上記の RLS ポリシーによって担保されています(anon キーだけでは他人の投稿を書き換えたりはできません)。

一方で、データベースへ無制限にアクセスできる **service_role キー** や **DB パスワード** はこのリポジトリのどこにも含まれておらず、今後も含めない方針です。ローカルでそれらを使う場合は `.env` に書いてください(`.gitignore` 済みです)。

## ローカルで動かす

ビルド不要です。`site/` を任意の静的サーバーで配信するだけで動作します。

```bash
cd site
python3 -m http.server 8000
# http://localhost:8000 を開く
```

## デプロイ (GitHub Pages)

1. GitHub リポジトリの **Settings > Pages** で、Source を **GitHub Actions** に設定してください(最初の1回だけ手動設定が必要です)。
2. `main` ブランチに push すると `.github/workflows/deploy-pages.yml` が自動実行され、`site/` の内容が公開されます。
3. デプロイ後の URL は Actions の実行結果、または Settings > Pages に表示されます。

## Supabase プロジェクト

- プロジェクト名: `mini-tweet`
- リージョン: `ap-northeast-1` (Tokyo)
- 認証はデフォルトのメール/パスワード方式のみを使用しています(二段階認証は未設定)。
