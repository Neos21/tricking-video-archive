import type { Video } from '../../types/database';

/** サーバ側で採番する ID を除く動画の入力データ */
export type VideoInput = Omit<Video, 'id'>;
