import { lazy, Suspense } from 'react';

import { isEmpty } from '../helpers/is-empty';

import type { Video } from '../types/database';
import type { ReactElement } from 'react';

/** Props */
type Props = {
  /** 動画一覧 */
  videos: Array<Video>;
  /** 登録・編集・削除成功後に一覧を再取得する処理 */
  onSaved: () => void;
};

/** 開発時のみ登録・編集 UI を読み込む : 公開ビルドには含めない */
const VideoEditor = import.meta.env.DEV ? lazy(() => import('../dev/components/video-editor').then(module => ({ default: module.VideoEditor }))) : null;

/** 動画一覧 : 開発時は登録・編集ボタンを表示する */
export const VideoTable = ({ videos, onSaved }: Props): ReactElement => {
  return (
    <>
      {VideoEditor != null && (
        <Suspense fallback={null}>
          <div className="mb-4 text-right">
            <VideoEditor onSaved={onSaved} />
          </div>
        </Suspense>
      )}
      
      {videos.length === 0 ? (
        <p className="text-sm">動画情報はまだ登録されていません。</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="table-videos table table-xs">
            <colgroup>
              <col className="w-[10%] min-w-[7em]" />
              <col className="w-[30%] min-w-[10em]" />
              <col className="w-[10%] min-w-[7em]" />
              <col className="w-[25%] min-w-[10em]" />
              <col className="w-[25%] min-w-[10em]" />
              {VideoEditor != null && (<col className="w-px" />)}
            </colgroup>
            <thead>
              <tr>
                <th>公開時期</th>
                <th>動画タイトル</th>
                <th>動画 URL</th>
                <th>BGM・リリース日</th>
                <th>備考</th>
                {VideoEditor != null && (<th>編集</th>)}
              </tr>
            </thead>
            <tfoot>
              <tr>
                <th>公開時期</th>
                <th>動画タイトル</th>
                <th>動画 URL</th>
                <th>BGM・リリース日</th>
                <th>備考</th>
                {VideoEditor != null && (<th>編集</th>)}
              </tr>
            </tfoot>
            <tbody>
              {videos.map(video => (
                <tr key={video.id}>
                  <td className="whitespace-nowrap">{isEmpty(video.original_release_date) ? '-' : video.original_release_date}</td>
                  <td>{isEmpty(video.title) ? '-' : video.title}</td>
                  <td>
                    {(video.links?.length ?? 0) === 0 ? '-' : video.links?.map((link, index) => (
                      <div key={index}>  {/* eslint-disable-line @eslint-react/no-array-index-key */}
                        {isEmpty(link.url) ? '-' : (
                          <a href={link.url} className="link link-info link-hover" target="_blank" rel="noopener noreferrer">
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
                          <a href={soundtrack.url} className="link link-info link-hover" target="_blank" rel="noopener noreferrer">
                            {isEmpty(soundtrack.title) ? '-' : soundtrack.title}
                          </a>
                        )}
                        {!isEmpty(soundtrack.release_date) && (
                          <> ({soundtrack.release_date})</>
                        )}
                      </div>
                    ))}
                  </td>
                  <td className="whitespace-pre-wrap">{isEmpty(video.notes) ? '-' : video.notes}</td>
                  
                  {VideoEditor != null && (
                    <td className="whitespace-nowrap">
                      <Suspense fallback={null}>
                        <VideoEditor video={video} onSaved={onSaved} />
                      </Suspense>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
};
