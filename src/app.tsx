import { useEffect, useMemo, useState } from 'react';

import { isDatabase, safeUrl } from './database';

import type { Video } from './database';
import type { ReactElement, ReactNode } from 'react';

function ExternalLink({ url, children }: { url: string | undefined; children: ReactNode }): ReactElement {
  const href = safeUrl(url);
  return href ? <a className="link link-primary" href={href} target="_blank" rel="noopener noreferrer">{children} ↗</a> : <span>{children}</span>;
}

function VideoCard({ video }: { video: Video }): ReactElement {
  return (
    <article className="card border border-base-300 bg-base-100 shadow-sm" aria-labelledby={`video-${video.id}`}>
      <div className="card-body gap-5">
        <header>
          <p className="mb-2 text-sm text-base-content/60">初版公開 : {video.original_release_date || '不明'}</p>
          <h2 className="card-title wrap-break-word" id={`video-${video.id}`}>{video.title}</h2>
        </header>
        <section aria-label="動画リンク">
          <h3 className="mb-2 font-semibold">動画リンク</h3>
          {video.links?.length ? (
            <ul className="space-y-2">
              {video.links.map(link => (
                <li key={JSON.stringify(link)}>
                  <ExternalLink url={link.url}>{safeUrl(link.url) ? new URL(link.url).hostname : '無効な動画 URL'}</ExternalLink>
                  <span className="ml-2 text-sm text-base-content/60">投稿日 : {link.published_date || '不明'}</span>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-base-content/60">動画 URL は未登録です。作品の情報のみ保存しています。</p>}
        </section>
        <section aria-label="使用楽曲">
          <h3 className="mb-2 font-semibold">使用楽曲</h3>
          {video.soundtracks?.length ? (
            <ul className="space-y-2">
              {video.soundtracks.map(track => (
                <li key={JSON.stringify(track)}>
                  <ExternalLink url={track.url}>{track.title}</ExternalLink>
                  {track.release_date && <span className="ml-2 text-sm text-base-content/60">発売日 : {track.release_date}</span>}
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-base-content/60">未登録</p>}
        </section>
        {video.notes && <section aria-label="備考"><h3 className="mb-2 font-semibold">備考</h3><p className="leading-relaxed wrap-break-word whitespace-pre-wrap">{video.notes}</p></section>}
      </div>
    </article>
  );
}

export default function App(): ReactElement {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState('');
  const [availability, setAvailability] = useState('all');
  const [sort, setSort] = useState('id');
  
  useEffect(() => {
    const controller = new AbortController();
    async function load(): Promise<void> {
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}db.json`, { signal: controller.signal });
        if(!response.ok) throw new Error(`HTTP ${response.status}`);
        const database: unknown = await response.json();
        if(!isDatabase(database)) throw new Error('JSON のデータ形式が正しくありません');
        if(!controller.signal.aborted) setVideos(database.videos);
      }
      catch(cause) {
        if(!controller.signal.aborted) setError(cause instanceof Error ? cause.message : '不明なエラー');
      }
      finally {
        if(!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return (): void => controller.abort();
  }, [attempt]);
  
  function retry(): void {
    setLoading(true);
    setError('');
    setAttempt(value => value + 1);
  }
  
  const filteredVideos = useMemo(() => {
    const terms = query.normalize('NFKC').toLocaleLowerCase('ja').trim().split(/\s+/).filter(Boolean);
    return videos.filter(video => {
      const hasLinks = video.links?.some(link => safeUrl(link.url)) ?? false;
      if(availability === 'linked' && !hasLinks) return false;
      if(availability === 'unlinked' && hasLinks) return false;
      const text = [video.title, video.original_release_date, video.notes,
        ...(video.soundtracks ?? []).map(track => track.title)].join(' ').normalize('NFKC').toLocaleLowerCase('ja');
      return terms.every(term => text.includes(term));
    }).sort((a, b) => {
      if(sort === 'title') return a.title.localeCompare(b.title, 'ja') || a.id - b.id;
      if(sort === 'date') {
        if(!a.original_release_date) return b.original_release_date ? 1 : a.id - b.id;
        if(!b.original_release_date) return -1;
        return a.original_release_date.localeCompare(b.original_release_date, 'ja', { numeric: true }) || a.id - b.id;
      }
      return a.id - b.id;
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
          : error ? <div role="alert" className="alert flex flex-wrap alert-error"><div><p>データを読み込めませんでした。</p><p className="text-sm">{error}</p></div><button className="btn btn-sm" onClick={retry}>再読み込み</button></div>
          : <>
            <p role="status" className="mb-4 text-sm text-base-content/70">{videos.length} 件中 {filteredVideos.length} 件を表示</p>
            {filteredVideos.length ? <div className="space-y-5">{filteredVideos.map(video => <VideoCard key={video.id} video={video} />)}</div>
              : <div className="rounded-box border border-dashed border-base-300 px-6 py-14 text-center"><h2 className="font-semibold">{videos.length ? '検索条件に一致する作品はありません。' : '動画情報はまだ登録されていません。'}</h2><p className="mt-2 text-sm text-base-content/60">{videos.length ? 'キーワードや絞り込み条件を変更してください。' : '情報が追加されると、ここにアーカイブが表示されます。'}</p></div>}
          </>}
      </main>
      <footer className="mt-12 border-t border-base-300 pt-6 text-sm text-base-content/60"><a className="link" href="https://neos21.net/">Neo's World</a><span className="mx-3">/</span><a className="link" href={`${import.meta.env.BASE_URL}db.json`}>JSON データベース</a></footer>
    </div>
  );
}
