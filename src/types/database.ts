/** 動画の視聴先 URL とサービスへの公開日 */
export type VideoLink = {
  url: string;
  published_date?: string;
};

/** 使用楽曲のタイトル・URL・リリース日 */
export type Soundtrack = {
  title: string;
  url?: string;
  release_date?: string;
};

/** アーカイブに保存する動画情報 */
export type Video = {
  id: number;
  title: string;
  original_release_date?: string;
  links?: Array<VideoLink>;
  soundtracks?: Array<Soundtrack>;
  notes?: string;
};

/** JSON DB 全体の構造 */
export type Database = {
  videos: Array<Video>;
};

/** サーバが採番する ID を除く動画の入力データ */
export type VideoInput = Omit<Video, 'id'>;
