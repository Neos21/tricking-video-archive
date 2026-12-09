import { useEffect, useMemo, useState } from 'react';

import { isDatabase } from './helpers/is-database';
import { safeUrl } from './helpers/safe-url';

import type { Video } from './types/database';
import type { ReactElement, ReactNode } from 'react';

/** HTTP(S) URL を別タブで開くリンクを表示する */
const ExternalLink = ({ url, children }: { url: string | undefined; children: ReactNode }): ReactElement => {
  const href = safeUrl(url);
  return href != null ? <a className="link link-primary" href={href} target="_blank" rel="noopener noreferrer">{children} ↗</a> : <span>{children}</span>;
};

/** 動画の公開時期・リンク・使用楽曲・備考を表示する */
const VideoCard = ({ video }: { video: Video }): ReactElement => {
  return (
    <article className="card border border-base-300 bg-base-100 shadow-sm" aria-labelledby={`video-${video.id}`}>
      <div className="card-body gap-5">
        <header>
          <p className="mb-2 text-sm text-base-content/60">初版公開 : {video.original_release_date != null && video.original_release_date !== '' ? video.original_release_date : '不明'}</p>
          <h2 className="card-title wrap-break-word" id={`video-${video.id}`}>{video.title}</h2>
        </header>
        <section aria-label="動画リンク">
          <h3 className="mb-2 font-semibold">動画リンク</h3>
          {(video.links?.length ?? 0) > 0 ? (
            <ul className="space-y-2">
              {video.links!.map(videoLink => (
                <li key={JSON.stringify(videoLink)}>
                  <ExternalLink url={videoLink.url}>{safeUrl(videoLink.url) != null ? new URL(videoLink.url).hostname : '無効な動画 URL'}</ExternalLink>
                  <span className="ml-2 text-sm text-base-content/60">投稿日 : {videoLink.published_date != null && videoLink.published_date !== '' ? videoLink.published_date : '不明'}</span>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-base-content/60">動画 URL は未登録です。作品の情報のみ保存しています。</p>}
        </section>
        <section aria-label="使用楽曲">
          <h3 className="mb-2 font-semibold">使用楽曲</h3>
          {(video.soundtracks?.length ?? 0) > 0 ? (
            <ul className="space-y-2">
              {video.soundtracks!.map(soundtrack => (
                <li key={JSON.stringify(soundtrack)}>
                  <ExternalLink url={soundtrack.url}>{soundtrack.title}</ExternalLink>
                  {soundtrack.release_date != null && soundtrack.release_date !== '' && <span className="ml-2 text-sm text-base-content/60">発売日 : {soundtrack.release_date}</span>}
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-base-content/60">未登録</p>}
        </section>
        {video.notes != null && video.notes !== '' && <section aria-label="備考"><h3 className="mb-2 font-semibold">備考</h3><p className="leading-relaxed wrap-break-word whitespace-pre-wrap">{video.notes}</p></section>}
      </div>
    </article>
  );
};

/** JSON DB を取得し、動画アーカイブの一覧を表示する */
export const App = (): ReactElement => {
  const [videos, setVideos] = useState<Array<Video>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState('');
  const [availability, setAvailability] = useState('all');
  const [sort, setSort] = useState('id');
  
  useEffect(() => {
    const abortController = new AbortController();
    /** 動画データを取得して読み込み状態を更新する */
    const load = async (): Promise<void> => {
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}db.json`, { signal: abortController.signal });
        if(!response.ok) throw new Error(`HTTP ${response.status}`);
        const database: unknown = await response.json();
        if(!isDatabase(database)) throw new Error('JSON のデータ形式が正しくありません');
        if(!abortController.signal.aborted) setVideos(database.videos);
      }
      catch(cause) {
        if(!abortController.signal.aborted) setError(cause instanceof Error ? cause.message : '不明なエラー');
      }
      finally {
        if(!abortController.signal.aborted) setLoading(false);
      }
    };
    void load();
    return (): void => abortController.abort();
  }, [attempt]);
  
  /** エラーを解除して動画データの再取得を要求する */
  const retry = (): void => {
    setLoading(true);
    setError('');
    setAttempt(value => value + 1);
  };
  
  const filteredVideos = useMemo(() => {
    const terms = query.normalize('NFKC').toLocaleLowerCase('ja').trim().split(/\s+/).filter(term => term !== '');
    return videos.filter(video => {
      const hasLinks = video.links?.some(videoLink => safeUrl(videoLink.url) != null) ?? false;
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
        if(firstVideo.original_release_date == null || firstVideo.original_release_date === '') {
          return secondVideo.original_release_date != null && secondVideo.original_release_date !== '' ? 1 : firstVideo.id - secondVideo.id;
        }
        if(secondVideo.original_release_date == null || secondVideo.original_release_date === '') return -1;
        const dateComparison = firstVideo.original_release_date.localeCompare(secondVideo.original_release_date, 'ja', { numeric: true });
        return dateComparison !== 0 ? dateComparison : firstVideo.id - secondVideo.id;
      }
      return firstVideo.id - secondVideo.id;
    });
  }, [videos, query, availability, sort]);
  
  return (
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col px-4 py-10 sm:px-8">
      <header className="mb-8 border-b border-base-300 pb-8">
        <p className="mb-3 text-sm font-semibold tracking-widest text-primary">TRICKING / PARKOUR / FREE-RUNNING</p>
        <h1 className="text-3xl font-bold sm:text-4xl">Tricking Video Archive</h1>
        <p className="mt-4 max-w-3xl leading-relaxed text-base-content/70">2000年代を中心とした動画の記録。公開時期、現存する動画へのリンク、使用楽曲、そして当時の記憶を保存するアーカイブです。</p>
      </header>
      <main className="flex-1">
        <div className="mb-6 grid gap-4 rounded-box bg-base-200 p-5 sm:grid-cols-2">
          <label className="flex flex-col gap-2 sm:col-span-2"><span className="text-sm font-semibold">アーカイブを検索</span><input className="input w-full" type="search" placeholder="作品名・楽曲・出演者・撮影場所など" value={query} onChange={event => setQuery(event.target.value)} /></label>
          <label className="flex flex-col gap-2"><span className="text-sm font-semibold">動画リンク</span><select className="select w-full" value={availability} onChange={event => setAvailability(event.target.value)}><option value="all">すべて</option><option value="linked">URL あり</option><option value="unlinked">URL 未登録</option></select></label>
          <label className="flex flex-col gap-2"><span className="text-sm font-semibold">並べ替え</span><select className="select w-full" value={sort} onChange={event => setSort(event.target.value)}><option value="id">ID 順</option><option value="title">作品名順</option><option value="date">初版公開時期順（表記順）</option></select></label>
        </div>
        {loading ? <p role="status" className="py-12 text-center"><span className="loading mr-2 loading-sm loading-spinner" aria-hidden="true" />アーカイブを読み込んでいます…</p>
          : error !== '' ? <div role="alert" className="alert flex flex-wrap alert-error"><div><p>データを読み込めませんでした。</p><p className="text-sm">{error}</p></div><button className="btn btn-sm" onClick={retry}>再読み込み</button></div>
          : <>
            <p role="status" className="mb-4 text-sm text-base-content/70">{videos.length} 件中 {filteredVideos.length} 件を表示</p>
            {filteredVideos.length > 0 ? <div className="space-y-5">{filteredVideos.map(video => <VideoCard key={video.id} video={video} />)}</div>
              : <div className="rounded-box border border-dashed border-base-300 px-6 py-14 text-center"><h2 className="font-semibold">{videos.length > 0 ? '検索条件に一致する作品はありません。' : '動画情報はまだ登録されていません。'}</h2><p className="mt-2 text-sm text-base-content/60">{videos.length > 0 ? 'キーワードや絞り込み条件を変更してください。' : '情報が追加されると、ここにアーカイブが表示されます。'}</p></div>}
          </>}
      </main>
      <footer className="mt-12 border-t border-base-300 pt-6 text-sm text-base-content/60"><a className="link" href="https://neos21.net/">Neo's World</a><span className="mx-3">/</span><a className="link" href={`${import.meta.env.BASE_URL}db.json`}>JSON データベース</a></footer>
    </div>
  );
};
