import { isEmpty } from '../helpers/is-empty';

import type { Video } from '../types/database';
import type { ReactElement } from 'react';

/** Props */
type Props = {
  /** JSON DB の取得中か否か */
  isLoading: boolean;
  /** 動画一覧 */
  videos: Array<Video>;
  /** JSON DB の取得時に発生したエラーメッセージ */
  errorMessage: string;
};

/** 読み込み状態・取得エラー・動画一覧を表示する */
export const VideoTable = ({ isLoading, videos, errorMessage }: Props): ReactElement => {
  if(isLoading) return (
    <p>アーカイブを読み込んでいます…</p>
  );
  
  if(!isEmpty(errorMessage)) return (
    <div>
      <p>データを読み込めませんでした。</p>
      <p>{errorMessage}</p>
    </div>
  );
  
  if(videos.length === 0) return (
    <p>動画情報はまだ登録されていません。</p>
  );
  
  return (
    <>
      <p>{videos.length} 件</p>
      <div className="overflow-x-auto">
        <table className="table border">
          <thead>
            <tr>
              <th>公開時期</th>
              <th>タイトル</th>
              <th>URL</th>
              <th>BGM</th>
              <th>備考</th>
            </tr>
          </thead>
          <tbody>
            {videos.map(video => (
              <tr key={video.id}>
                <td>{isEmpty(video.original_release_date) ? '-' : video.original_release_date}</td>
                <td>{isEmpty(video.title) ? '-' : video.title}</td>
                <td>
                  {(video.links?.length ?? 0) === 0 ? '-' : video.links?.map((link, index) => (
                    <div key={index}>  {/* eslint-disable-line @eslint-react/no-array-index-key */}
                      {isEmpty(link.url) ? '-' : (
                        <a className="link" href={link.url} target="_blank" rel="noopener noreferrer">
                          {isEmpty(link.published_date) ? '-' : link.published_date}
                        </a>
                      )}
                    </div>
                  ))}
                </td>
                <td>
                  {(video.soundtracks?.length ?? 0) === 0 ? '-' : video.soundtracks?.map((soundtrack, index) => (
                    <div key={index}>  {/* eslint-disable-line @eslint-react/no-array-index-key */}
                      {isEmpty(soundtrack.url) ? (isEmpty(soundtrack.title) ? '-' : soundtrack.title) : (
                        <a className="link" href={soundtrack.url} target="_blank" rel="noopener noreferrer">
                          {isEmpty(soundtrack.title) ? '-' : soundtrack.title}
                        </a>
                      )}
                      {!isEmpty(soundtrack.release_date) && (<> ({soundtrack.release_date})</>)}
                    </div>
                  ))}
                </td>
                <td className="whitespace-pre-wrap">{isEmpty(video.notes) ? '-' : video.notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};
