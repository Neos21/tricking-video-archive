import { isEmpty } from '../helpers/is-empty';
import { ExternalLink } from './external-link';

import type { Video } from '../types/database';
import type { ReactElement } from 'react';

/** 動画カードに表示する動画情報 */
type Props = {
  video: Video;
}

/** 動画の公開時期・リンク・使用楽曲・備考を表示する */
export const VideoCard = ({ video }: Props): ReactElement => {
  return (
    <article>
      <div>
        <header>
          <p>初版公開 : {!isEmpty(video.original_release_date) ? video.original_release_date : '不明'}</p>
          <h2>{video.title}</h2>
        </header>
        <section>
          <h3>動画リンク</h3>
          {(video.links?.length ?? 0) > 0 ? (
            <ul>
              {video.links!.map(videoLink => (
                <li key={JSON.stringify(videoLink)}>
                  <ExternalLink url={videoLink.url}>{new URL(videoLink.url).hostname}</ExternalLink>
                  <span>投稿日 : {!isEmpty(videoLink.published_date) ? videoLink.published_date : '不明'}</span>
                </li>
              ))}
            </ul>
          ) : <p>動画 URL は未登録です。作品の情報のみ保存しています。</p>}
        </section>
        <section>
          <h3>使用楽曲</h3>
          {(video.soundtracks?.length ?? 0) > 0 ? (
            <ul>
              {video.soundtracks!.map(soundtrack => (
                <li key={JSON.stringify(soundtrack)}>
                  <ExternalLink url={soundtrack.url}>{soundtrack.title}</ExternalLink>
                  {!isEmpty(soundtrack.release_date) && <span>発売日 : {soundtrack.release_date}</span>}
                </li>
              ))}
            </ul>
          ) : <p>未登録</p>}
        </section>
        {!isEmpty(video.notes) && <section><h3>備考</h3><p className="whitespace-pre-wrap">{video.notes}</p></section>}
      </div>
    </article>
  );
};

