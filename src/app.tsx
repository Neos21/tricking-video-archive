import { lazy, Suspense, useEffect, useState, type ReactElement } from 'react';

import { VideoArchive } from './components/video-archive';
import { isDatabase } from './helpers/is-database';

import type { Video } from './types/database';

/** 開発時のみ登録 UI を読み込む : 公開ビルドには含めない */
const CreateVideo = import.meta.env.DEV ? lazy(() => import('./dev/components/create-video').then(module => ({ default: module.CreateVideo }))) : null;

/** JSON DB を取得し、動画アーカイブと開発用の登録操作を表示する */
export const App = (): ReactElement => {
  const [videos      , setVideos      ] = useState<Array<Video>>([]);
  const [isLoading   , setIsLoading   ] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [attempt     , setAttempt     ] = useState<number>(0);
  
  /** 動画データを取得する */
  useEffect(() => {
    let isActive = true;
    (async (): Promise<void> => {
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}db.json`);
        if(!response.ok) throw new Error(`HTTP ${response.status}`);
        
        const database: unknown = await response.json();
        if(!isDatabase(database)) throw new Error('JSON のデータ形式が正しくありません');
        
        if(isActive) setVideos(database.videos);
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
  
  /** エラーを解除して動画データの再取得を要求する */
  const reload = (): void => {
    setIsLoading(true);
    setErrorMessage('');
    setAttempt(value => value + 1);
  };
  
  return (
    <div>
      <header>
        <h1>Tricking Video Archive</h1>
        <p>2000年代を中心とした動画の記録。公開時期、現存する動画へのリンク、使用楽曲、そして当時の記憶を保存するアーカイブです。</p>
      </header>
      
      <main>
        {CreateVideo != null && (
          <Suspense fallback={null}>
            <CreateVideo onCreated={reload} />
          </Suspense>
        )}
        
        <VideoArchive videos={videos} isLoading={isLoading} error={errorMessage} onRetry={reload} />
      </main>
      
      <footer><a className="link" href="https://neos21.net/">Neo's World</a></footer>
    </div>
  );
};
