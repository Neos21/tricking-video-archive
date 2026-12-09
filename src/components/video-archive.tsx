import { useMemo, useState } from 'react';

import { isEmpty } from '../helpers/is-empty';
import { VideoCard } from './video-card';

import type { Video } from '../types/database';
import type { ReactElement } from 'react';

/** 動画一覧の表示に必要なデータと再取得処理 */
type Props = {
  videos: Array<Video>;
  isLoading: boolean;
  error: string;
  onRetry: () => void;
}

/** 動画一覧と既存の検索・並べ替え操作を表示する */
export const VideoArchive = ({ videos, isLoading, error, onRetry }: Props): ReactElement => {
  const [query, setQuery] = useState('');
  const [availability, setAvailability] = useState('all');
  const [sort, setSort] = useState('id');
  
  const filteredVideos = useMemo(() => {
    const terms = query.normalize('NFKC').toLocaleLowerCase('ja').trim().split(/\s+/).filter(term => !isEmpty(term));
    return videos.filter(video => {
      const hasLinks = (video.links?.length ?? 0) > 0;
      if(availability === 'linked' && !hasLinks) return false;
      if(availability === 'unlinked' && hasLinks) return false;
      const text = [video.title, video.original_release_date, video.notes,
        ...(video.soundtracks ?? []).map(soundtrack => soundtrack.title)].join(' ').normalize('NFKC').toLocaleLowerCase('ja');
      return terms.every(term => text.includes(term));
    }).sort((firstVideo, secondVideo) => {
      if(sort === 'title') {
        const titleComparison = firstVideo.title.localeCompare(secondVideo.title, 'ja');
        return titleComparison !== 0 ? titleComparison : firstVideo.id - secondVideo.id;
      }
      if(sort === 'date') {
        if(isEmpty(firstVideo.original_release_date)) {
          return !isEmpty(secondVideo.original_release_date) ? 1 : firstVideo.id - secondVideo.id;
        }
        if(isEmpty(secondVideo.original_release_date)) return -1;
        const dateComparison = (firstVideo.original_release_date ?? '').localeCompare(secondVideo.original_release_date ?? '', 'ja', { numeric: true });
        return dateComparison !== 0 ? dateComparison : firstVideo.id - secondVideo.id;
      }
      return firstVideo.id - secondVideo.id;
    });
  }, [videos, query, availability, sort]);
  
  return (
    <>
      <div>
        <label className="block"><span>アーカイブを検索</span><input className="input" type="search" placeholder="作品名・楽曲・出演者・撮影場所など" value={query} onChange={event => setQuery(event.target.value)} /></label>
        <label className="block"><span>動画リンク</span><select className="select" value={availability} onChange={event => setAvailability(event.target.value)}><option value="all">すべて</option><option value="linked">URL あり</option><option value="unlinked">URL 未登録</option></select></label>
        <label className="block"><span>並べ替え</span><select className="select" value={sort} onChange={event => setSort(event.target.value)}><option value="id">ID 順</option><option value="title">作品名順</option><option value="date">初版公開時期順（表記順）</option></select></label>
      </div>
      {isLoading ? <p>アーカイブを読み込んでいます…</p>
        : !isEmpty(error) ? <div><div><p>データを読み込めませんでした。</p><p>{error}</p></div><button className="btn" onClick={onRetry}>再読み込み</button></div>
        : <>
          <p>{videos.length} 件中 {filteredVideos.length} 件を表示</p>
          {filteredVideos.length > 0 ? <div>{filteredVideos.map(video => <VideoCard key={video.id} video={video} />)}</div>
            : <div><h2>{videos.length > 0 ? '検索条件に一致する作品はありません。' : '動画情報はまだ登録されていません。'}</h2><p>{videos.length > 0 ? 'キーワードや絞り込み条件を変更してください。' : '情報が追加されると、ここにアーカイブが表示されます。'}</p></div>}
        </>}
    </>
  );
};
