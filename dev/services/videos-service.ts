import { readFile, rename, rm, writeFile } from 'node:fs/promises';

import { isDatabase } from '../../src/helpers/is-database.ts';
import { HttpError } from '../helpers/http-error.ts';

import type { VideoInput } from '../../src/dev/types/video-input.ts';
import type { Database, Video } from '../../src/types/database.ts';

/** 同じ DB を操作するルートで、このクラスのインスタンスを共有する */
export class VideosService {
  /** 読み取りから保存までの更新処理を順番に実行するためのキュー */
  private pendingUpdate: Promise<unknown> = Promise.resolve();
  
  /** 操作対象の JSON DB ファイルのパス */
  private readonly filePath: string;
  
  /** 操作対象の JSON DB ファイルを指定する */
  public constructor(filePath: string) {
    this.filePath = filePath;
  }
  
  /** 現在の最大 ID に 1 を加えて動画を追加する */
  public create(videoInput: VideoInput): Promise<Video> {
    return this.update(database => {
      const id = database.videos.reduce((maximumId, video) => Math.max(maximumId, video.id), 0) + 1;
      if(!Number.isSafeInteger(id)) throw new Error('動画 ID の上限に達しました');
      
      const video = { ...videoInput, id };
      database.videos.push(video);
      return video;
    });
  }
  
  /** 指定 ID の動画を入力データで置き換える */
  public replace(id: number, videoInput: VideoInput): Promise<Video> {
    return this.update(database => {
      const videoIndex = database.videos.findIndex(video => video.id === id);
      if(videoIndex === -1) throw new HttpError(404, '動画が見つかりません');
      
      const video = { ...videoInput, id };
      database.videos[videoIndex] = video;
      return video;
    });
  }
  
  /** 指定 ID の動画を削除する */
  public delete(id: number): Promise<void> {
    return this.update(database => {
      const videoIndex = database.videos.findIndex(video => video.id === id);
      if(videoIndex === -1) throw new HttpError(404, '動画が見つかりません');
      
      database.videos.splice(videoIndex, 1);
    });
  }
  
  /** DB の読み取り・変更・保存を直列化する : 失敗後も次の更新を実行する */
  private update<Result>(change: (database: Database) => Result): Promise<Result> {
    const operation = this.pendingUpdate.then(async () => {
      const database: unknown = JSON.parse(await readFile(this.filePath, 'utf-8'));
      if(!isDatabase(database)) throw new Error('JSON DB のデータ形式が正しくありません');
      
      const result = change(database);
      const temporaryPath = `${this.filePath}.tmp`;
      try {
        await writeFile(temporaryPath, `${JSON.stringify(database, null, 2)}\n`, 'utf-8');
        await rename(temporaryPath, this.filePath);
      }
      finally {
        await rm(temporaryPath, { force: true });
      }
      return result;
    });
    
    // 失敗した更新の後も、次のリクエストを実行する
    this.pendingUpdate = operation.catch(() => {});
    return operation;
  }
}
