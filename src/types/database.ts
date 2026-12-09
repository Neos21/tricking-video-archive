/** 動画 URL 1件の情報 */
export type Link = {
  /** 動画 URL */
  url: string;
  /** 対象の動画サービスへの投稿日 (未入力許可) */
  published_date?: string;
};

/** 動画内で使用されている BGM 1件の情報 */
export type Soundtrack = {
  /** タイトル (「アーティスト名 - 曲名」の形式) */
  title: string;
  /** URL (試聴可能な URL・なければ未入力でも良い) */
  url?: string;
  /** 楽曲のリリース日 (未入力許可) */
  release_date?: string;
};

/** 動画1件の情報 */
export type Video = {
  /** ID */
  id: number;
  /** 動画タイトル */
  title: string;
  /** 動画の初公開時期 (未入力許可) */
  original_release_date?: string;
  /** 備考 (複数行可能・未入力許可) */
  notes?: string;
  /** 動画 URL (0件～複数件) */
  links?: Array<Link>;
  /** BGM 情報 (0件～複数件) */
  soundtracks?: Array<Soundtrack>;
};

/** JSON DB 全体の構造 */
export type Database = {
  /** 動画一覧 */
  videos: Array<Video>;
};
