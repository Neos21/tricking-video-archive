import { useEffect, useState, type ReactElement } from 'react';

import { Information } from './components/information';
import { VideoTable } from './components/video-table';
import { isEmpty } from './helpers/is-empty';
import { sortVideos } from './helpers/sort-videos';

import type { Database, Video } from './types/database';

/** エントリポイント : JSON DB を取得する */
export const App = (): ReactElement => {
  const [isLoading   , setIsLoading   ] = useState<boolean>(true);     // JSON ファイルを読み込み中か否か
  const [videos      , setVideos      ] = useState<Array<Video>>([]);  // 動画一覧
  const [errorMessage, setErrorMessage] = useState<string>('');        // エラーメッセージ
  const [attempt     , setAttempt     ] = useState<number>(0);         // リトライ回数
  
  /** JSON ファイルを取得する */
  useEffect(() => {
    /** リトライ時の処理が重複しないように調整する */
    let isActive = true;
    (async (): Promise<void> => {
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}db.json`);
        if(!response.ok) throw new Error(`HTTP ${response.status}`);
        
        const database: Database = await response.json();
        if(isActive) setVideos(sortVideos(database.videos));
      }
      catch(error) {
        if(isActive) setErrorMessage(error instanceof Error ? error.message : '不明なエラー');
      }
      finally {
        if(isActive) setIsLoading(false);
      }
    })();
    
    return (): void => {
      isActive = false;
    };
  }, [attempt]);
  
  /** JSON ファイルを再取得する */
  const onReload = (): void => {
    setIsLoading(true);
    setErrorMessage('');
    setAttempt(value => value + 1);
  };
  
  return (
    <div className="p-3">
      <header className="mb-4">
        <h1 className="mb-1 text-2xl font-bold">Tricking Video Archive</h1>
        <p className="text-sm text-base-content/90">2000年代を中心とした Tricking・Parkour・Free-Running の動画情報を収集・整理するアーカイブサイトです。</p>
      </header>
      
      <main className="mb-4">
        {isLoading ? (
          <div className="text-center">
            <span className="loading loading-spinner text-warning" />
          </div>
        ) : !isEmpty(errorMessage) ? (
          <div className="alert alert-vertical alert-soft alert-error">
            <p className="font-bold">データを読み込めませんでした。</p>
            <p>{errorMessage}</p>
          </div>
        ) : (
          <VideoTable videos={videos} onSaved={onReload} />
        )}
        <Information />
      </main>
      
      <footer className="my-8 border-t border-slate-300 pt-6 text-sm">
        <a href="https://neos21.net/" className="link link-info link-hover">Neo's World</a> <span className="text-base-content/20">|</span> <a href="https://github.com/Neos21/tricking-video-archive" className="link link-info link-hover">GitHub</a>
      </footer>
    </div>
  );
};
