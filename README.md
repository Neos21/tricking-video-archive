# Tricking Video Archive

2000年代を中心とした Tricking・Parkour・Free-Running などの動画に関する情報を収集・整理・公開するための動画アーカイブサイト。

当時、個人サイトやチームの公式サイトなどで公開されていた動画について、現在視聴可能な動画の URL、初版公開時期、使用楽曲、出演者、撮影場所などの情報を記録する。

動画そのものが現存しない場合でも、当時の記憶や断片的な情報を記録できるようにする。


## プロジェクトの目的

- 過去に公開された動画に関する情報を保存・整理する
- YouTube・Dailymotion・Vimeo・Internet Archive などに現存する動画へのリンクを集約する
- 同一作品の再投稿・ミラー動画を複数登録できるようにする
- 動画内で使用されている BGM に関する情報を記録する
- 情報が不完全な動画についても登録し、後から情報を追記できるようにする


## アーキテクチャ

本プロジェクトは単一の React プロジェクトで2つの動作形態を実現する。

- 一般公開 : GitHub Pages にて、React SPA として登録データを一覧表示する
    - 公開環境ではサーバサイド処理やデータベースサーバを必要としない、完全な静的 Web アプリケーションとして動作させる
    - `useEffect` 内でデータベースとなる単一 JSON ファイルを Fetch API で読み取り表示する
- ローカル開発サーバ : Vite Dev Server にて、React SPA から開発サーバ用 API をコールし、データベースとなる単一 JSON ファイルを読み書きする

公開用画面と編集用画面は別々に実装せず、可能な限り同じ React コンポーネントを使用する。

原則として、React・Vite および Node.js 標準ライブラリで実現できる機能については、追加のライブラリを導入しない。

フロントエンドデザインには TailwindCSS・daisyUI を使用する。


## JSON データベース

すべての動画情報を単一の JSON ファイル `public/db.json` に格納する。このファイルを本アプリケーションにおけるデータベースとして扱う。

- 動画ごとに個別の JSON ファイルを作成したり、リレーショナルデータベースのように情報を複数のテーブルへ正規化したりすることは行わない
- アプリケーション起動時に JSON ファイル全体を読み込み、検索・ソート・フィルタリングなどの処理はブラウザ上で行う

初期のデータ構造は以下のような形式を想定する。

```json
{
  "videos": [
    {
      "id": 1,
      "title": "StreetTrickz - Kjermatrickz Director's Cut",
      "original_release_date": "2002 頃",
      "links": [
        {
          "url": "https://www.youtube.com/watch?v=XXXXXXXXXXX",
          "published_date": "2006-07-15"
        },
        {
          "url": "https://www.youtube.com/watch?v=YYYYYYYYYYY",
          "published_date": "2009-06-15"
        }
      ],
      "soundtracks": [
        {
          "title": "Rob Dougan - Chateau",
          "url": "https://www.youtube.com/watch?v=ZZZZZZZZZZZ",
          "release_date": "1997-08-25"
        }
      ],
      "notes": "StreetTrickz は KJER 氏のチーム"
    }
  ]
}
```

データ構造は暫定的なものとし、実際の動画情報の入力・整理を進めながら拡張する。

### データ管理上の方針

- 各動画には一意かつ永続的な ID を付与する
- YouTube などの動画サービスが発行する ID を作品自体の ID として使用しない
- 初版公開時期と、各動画サービスへの投稿日を個別に管理する
- 初版公開時期は曖昧な情報も保持できる文字列型とする (日付が確定しているモノは `YYYY-MM-DD` 形式で記し、曖昧なモノは `YYYY-MM 頃` や `YYYY 前後` など自由表記できるようにする)
- 動画 URL および BGM は複数登録できるようにする
- 動画 URL が存在しない作品も登録できるようにする
- BGM・出演者・撮影場所などの情報が不明でも登録できるようにする
- 出演者・チーム・撮影場所などは備考欄 `notes` に自由記述する (複数行テキストとして改行コード `\n` を保持する)
- JSON ファイルは可読性のある2スペースインデント付きの形式で保存する
- データの変更履歴 (JSON ファイルそのもの) は Git によって管理する

公開用ビルドには JSON ファイルのみを同梱することとし、サーバサイドコード (API) およびデータ登録・編集用の UI コンポーネントを含めない。

本プロジェクトでは、動画情報そのものの保存・蓄積を最も重要な目的とする。アプリケーションの実装や使用するライブラリが将来的に変更された場合でも、JSON データベース単体で情報を参照・再利用できるようにする。特定のデータベース製品、外部 API、ホスティングサービスなどへの依存は可能な限り少なくする。


## 開発・ビルド

Node.js 22.12 以降（または 24 以降）と npm を使用する。

```sh
npm install
npm run dev
```

開発時は http://localhost:5173/tricking-video-archive/ を開く。
現時点では開発時も `public/db.json` を読み取る。編集 API は未実装。
開発時のみ画面下部に API 疎通確認ボタンを表示し、`/api/example` に JSON を POST する。
レスポンスは `{ "message": "開発用 API と疎通できました", "received": <送信した JSON> }` として画面に表示する。
フロントエンドの雛形は `src/dev-example.tsx`、Vite 開発サーバ専用の API は `dev/api.ts` に配置する。
コンポーネントは `import.meta.env.DEV` 条件内で動的に読み込み、API は Vite プラグインの `configureServer` で登録する。
これらは公開ビルドには含まれず、`npm run preview` でも API は動作しない。
動画情報は `public/db.json` の `videos` 配列に追加する。初期状態は空配列。
検索は作品名・初版公開時期・楽曲名・備考を対象とし、空白で区切ったキーワードのすべてに一致する作品を表示する。
初版公開時期は自由記述のため、並べ替えは日付への変換を行わず文字列表記順（数値を考慮）とし、未登録の作品は末尾に表示する。

```sh
npm run build
npm run preview
```

ビルド結果は `dist/` に出力する。プレビューは http://localhost:4173/tricking-video-archive/ で確認する。
HTML のエントリーポイントは `src/index.html` とし、ビルド後は `dist/index.html`・`dist/scripts.js`・`dist/styles.css` を出力する。
GitHub Pages には `dist/` の内容を公開する（リポジトリのソースをそのまま公開する構成ではない）。
リポジトリの Settings → Pages → Build and deployment → Source を `GitHub Actions` に設定する。
`.github/workflows/deploy-to-github-pages.yaml` により、`master` ブランチへの Push または Actions 画面からの手動実行でビルド・公開する。

- Vite の `base` は `/tricking-video-archive/` に設定している
- JSON は `public/db.json` から `dist/db.json` にコピーされ、公開先では https://neos21.github.io/tricking-video-archive/db.json になる
- Fetch API の取得先と画面内の JSON リンクは `import.meta.env.BASE_URL` を基準に組み立てる
- 画面は単一 URL で動作し、History API によるルーティングやサーバ側のフォールバック設定を必要としない
- 公開資材に編集用 UI やサーバ API は含まれない


## Links

- [Neo's World](https://neos21.net/)
