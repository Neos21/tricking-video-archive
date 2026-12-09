# Tricking Video Archive

__[Enter The WebSite](https://neos21.github.io/tricking-video-archive/)__

2000年代を中心とした Tricking・Parkour・Free-Running などの動画情報を収集・整理・公開するための動画アーカイブサイト。

当時、個人サイトなどで公開されていた動画について、現在視聴可能な動画の URL、初版公開時期、使用楽曲などの情報を記録する。動画そのものが現存しない場合でも、当時の記憶や断片的な情報を記録できるようにする。


## アーキテクチャ

本プロジェクトは単一の React プロジェクトで2つの動作形態を実現する。

- 一般公開 : GitHub Pages にて、React SPA として登録データを一覧表示する
    - 公開環境ではサーバサイド処理やデータベースサーバを必要としない、完全な静的 Web アプリケーションとして動作させる
    - データベースとなる単一 JSON ファイルを Fetch API で読み取り表示する
- ローカル開発サーバ : Vite Dev Server にて、React SPA から開発サーバ用 API をコールし、データベースとなる単一 JSON ファイルを編集する

### JSON データベース

全ての動画情報を単一の JSON ファイル `public/db.json` に格納する。このファイルを本アプリケーションにおけるデータベースとして扱う。

データ構造は以下のような形式を想定する。

```json
{
  "videos": [
    {
      "id": 1,
      "title": "KJER - Kjermatrickz Director's Cut",
      "original_release_date": "2002 頃",
      "notes": "StreetTrickz.com は KJER 氏のチーム",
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
      ]
    }
  ]
}
```

- 各動画には一意かつ永続的な ID を付与する
    - YouTube などの動画サービスが発行する ID を作品自体の ID として使用しない
- 初版公開時期と、各動画サービスへの投稿日を個別に管理する
- 初版公開時期は曖昧な情報も保持できる文字列型とする (日付が確定しているモノは `YYYY-MM-DD` 形式で記し、曖昧なモノは `YYYY-MM 頃` や `YYYY 前後` など自由表記できるようにする)
- 動画 URL および BGM は複数登録できるようにする
- 動画 URL が存在しない作品も登録できるようにする
- 出演者・チーム・撮影場所などは備考欄 `notes` に自由記述する (複数行テキストとして扱う)
- JSON ファイルは可読性のある2スペースインデント付きの形式で保存する

公開用ビルドには JSON ファイルのみを同梱し、サーバサイドコード (API) およびデータ登録・編集用の UI コンポーネントを含めない。

- 開発時のみ利用するコンポーネントは `import.meta.env.DEV` 条件内で動的に読み込み、API は Vite プラグインの `configureServer` で登録する
    - `DEV` 環境変数は Vite によって定義されている
- Fetch API の取得先は `import.meta.env.BASE_URL` を基準に組み立てる


## Links

- [Neo's World](https://neos21.net/)
