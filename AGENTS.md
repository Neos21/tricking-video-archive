# AGENTS.md

AI エージェントが守るべきルール。


## 実装ルール

- `default export` は使用しない
    - ツールが要求する `vite.config.ts`・`eslint.config.ts` のみ例外とする
- 関数は `function` で書かず `const` で宣言する
- 1つの TSX ファイルにつき1つのコンポーネントのみ宣言する
- コンポーネントの Props 型は同じ TSX ファイル内に `type Props` として定義する
- モーダルは `dialog` 要素を使わず、操作元のコンポーネント内に `modal modal-open` の条件付き表示で実装する
- フォームの送信イベントは `react` から Type Import した `SubmitEvent` を使用する
- Fetch API 時に AbortController は使用しない
- `useState` は必ず型引数を明記する
- `input`・`button` は必ず `type` 属性を先頭に記述する
- Boolean の変数・引数・Props は `is`・`has`・`can`・`needs`・`should` などで始まる名前にする
- `catch` 句の引数名は `error` にする
- デザインは最後に調整し、className は基本的な表示・操作に必要な指定に絞る
- UI に `aria-*`・`role`・`id`・`autoFocus` 属性を付けない
- 入力要素に `name` 属性を付けず、フォームの入力値は React の State で管理する
- URL の安全性検証は開発サーバでのみ行い、公開 JSON DB には安全な値が入っているものとして扱う
- 関数・クラス・クラスプロパティ・メソッド・`export` するもの・`type` の各プロパティにはドキュメンテーションコメントを書く
- TSX の式は必ず `()` で囲む
- コメントで「。」は使わない。1行目で概要を説明し、補足があれば「 : 」や「・」でその後ろに書く (もしくは改行する)
- 配列型の型宣言は `string[]` とせず `Array<string>` のように書く
- `null`・`undefined`・空文字・空白文字列の判定は共通の `isEmpty` ヘルパーを積極的に利用する
- `null`・`undefined` との比較は `== null`・`!= null` と曖昧比較で積極的に書いて良い。それ以外の場合は厳密等価比較を原則とする
    - Boolean 以外は Truthy・Falsy な条件比較をせず、`if(value == null)` などのように比較演算子を書く
    - Boolean は `if(isOk)`・`if(!isOk)` と書いて良い。`=== true`・`=== false` は不要
- `class` 内の全てのフィールドプロパティ・メソッドにはアクセス修飾子を明記する
    - `public` プロパティ → `private` プロパティ → コンストラクタ → `public` メソッド → `private` メソッド、の順で並べる
- 変数名・引数名を省略しない。長くなって良いので元の型やクラス名と同名の変数名を記し区別が付くようにする
    - 悪い例 : `const service = new VideosService();`
    - 良い例 : `const videosService = new VideosService();`


## ディレクトリ構成

```
src/
├ index.html
├ main.tsx
├ app.tsx
├ components/    本番公開時に使用する UI コンポーネント
├ helpers/       本番公開時に使用するヘルパー関数
├ services/      本番公開時に使用するビジネスロジック (`class` で定義する)
├ types/         本番公開時のファイルが使用する型定義 (`interface` ではなく `type` で宣言する)
└ dev/           開発サーバでのみ使用するファイルはこの配下に入れる
  ├ components/  開発時のみ使用する UI コンポーネント
  ├ helpers/     開発時のみ使用するヘルパー関数
  ├ services/    開発時のみ使用するビジネスロジック (`class` で定義する)
  └ types/       開発時のみ使用する型定義

dev/
├ api.ts                開発サーバのエントリポイント・ルーティングコントローラの定義
├ routes/               ルーティングコントローラ (`/api` 配下のパスとファイル名を揃える)
│ └ videos.ts          `/api/videos` 配下のルーティングコントローラ・動画情報を登録・編集・削除する処理の受付
├ helpers/              ヘルパー関数
└ services/             ビジネスロジック (`class` で定義する)
   └ videos-service.ts  動画情報を登録・編集・削除するビジネスロジック
```
