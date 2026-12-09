import { useRef, useState } from 'react';

import { isEmpty } from '../../helpers/is-empty';
import { requestJson } from '../helpers/request-json';

import type { Soundtrack, Link } from '../../types/database';
import type { VideoInput } from '../types/video-input';
import type { ReactElement, SubmitEvent } from 'react';

/** 動画登録後に一覧を再取得するための通知 */
type Props = {
  onCreated: () => void;
}

/** 動画の登録ボタンと入力モーダルを表示する */
export const CreateVideo = ({ onCreated }: Props): ReactElement => {
  const [isOpen, setIsOpen] = useState(false);
  const nextRowIdRef = useRef(0);
  const [title, setTitle] = useState('');
  const [originalReleaseDate, setOriginalReleaseDate] = useState('');
  const [notes, setNotes] = useState('');
  const [videoLinks, setVideoLinks] = useState<Array<Link & { rowId: number; }>>([]);
  const [soundtracks, setSoundtracks] = useState<Array<Soundtrack & { rowId: number; }>>([]);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState('');
  
  /** 前回の入力状態をリセットして登録モーダルを開く */
  const open = (): void => {
    nextRowIdRef.current = 0;
    setTitle('');
    setOriginalReleaseDate('');
    setNotes('');
    setVideoLinks([]);
    setSoundtracks([]);
    setError('');
    setIsOpen(true);
  };
  
  /** 送信中以外は登録モーダルを閉じる */
  const close = (): void => {
    if(!isPending) setIsOpen(false);
  };
  
  /** 指定した動画 URL の入力値を更新する */
  const updateVideoLink = (rowId: number, field: keyof Link, value: string): void => {
    setVideoLinks(previous => previous.map(videoLink => videoLink.rowId === rowId ? { ...videoLink, [field]: value } : videoLink));
  };
  
  /** 指定した BGM の入力値を更新する */
  const updateSoundtrack = (rowId: number, field: keyof Soundtrack, value: string): void => {
    setSoundtracks(previous => previous.map(soundtrack => soundtrack.rowId === rowId ? { ...soundtrack, [field]: value } : soundtrack));
  };
  
  /** 入力データを送信する : 失敗時は入力を保持してエラーを表示する */
  const submit = async (event: SubmitEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if(isPending) return;
    const videoInput: VideoInput = {
      title,
      original_release_date: originalReleaseDate,
      notes,
      links: videoLinks.map(videoLink => ({ url: videoLink.url, published_date: videoLink.published_date })),
      soundtracks: soundtracks.map(soundtrack => ({ title: soundtrack.title, url: soundtrack.url, release_date: soundtrack.release_date }))
    };
    setIsPending(true);
    setError('');
    try {
      await requestJson('/api/videos', 'POST', videoInput);
      setIsOpen(false);
      onCreated();
    }
    catch(error) {
      setError(error instanceof Error ? error.message : '登録に失敗しました');
    }
    finally {
      setIsPending(false);
    }
  };
  
  return (
    <div>
      <button className="btn" onClick={open}>動画を登録</button>
      {isOpen && (
        <div className="modal-open modal" onKeyDown={event => {
          if(event.key === 'Escape') {
            event.preventDefault();
            close();
          }
        }}>
          <div className="modal-box">
            <h2>動画を登録</h2>
            <form onSubmit={submit}>
              <fieldset disabled={isPending} className="space-y-3">
                <label className="block">タイトル (必須)<input className="input" value={title} onChange={event => setTitle(event.target.value)} required /></label>
                <label className="block">公開時期<input className="input" value={originalReleaseDate} onChange={event => setOriginalReleaseDate(event.target.value)} placeholder="2002 頃" /></label>
                <label className="block">備考<textarea className="textarea" value={notes} onChange={event => setNotes(event.target.value)} rows={4} /></label>
                <section>
                  <h3>動画 URL</h3>
                  {videoLinks.map((videoLink, index) => (
                    <fieldset key={videoLink.rowId}>
                      <legend>動画 URL {index + 1}</legend>
                      <label className="block">URL (必須)<input className="input" type="url" value={videoLink.url} onChange={event => updateVideoLink(videoLink.rowId, 'url', event.target.value)} required /></label>
                      <label className="block">公開日 (必須)<input className="input" value={videoLink.published_date ?? ''} onChange={event => updateVideoLink(videoLink.rowId, 'published_date', event.target.value)} placeholder="YYYY-MM-DD・自由表記可" required /></label>
                      <button className="btn" type="button" onClick={() => setVideoLinks(previous => previous.filter(previousVideoLink => previousVideoLink.rowId !== videoLink.rowId))}>動画 URL {index + 1} を削除</button>
                    </fieldset>
                  ))}
                  <button className="btn" type="button" onClick={() => {
                    const rowId = nextRowIdRef.current++;
                    setVideoLinks(previous => [...previous, { rowId, url: '', published_date: '' }]);
                  }}>動画 URL を追加</button>
                </section>
                <section>
                  <h3>BGM</h3>
                  {soundtracks.map((soundtrack, index) => (
                    <fieldset key={soundtrack.rowId}>
                      <legend>BGM {index + 1}</legend>
                      <label className="block">タイトル (必須)<input className="input" value={soundtrack.title ?? ''} onChange={event => updateSoundtrack(soundtrack.rowId, 'title', event.target.value)} placeholder="アーティスト名 - 曲名" required /></label>
                      <label className="block">URL<input className="input" type="url" value={soundtrack.url ?? ''} onChange={event => updateSoundtrack(soundtrack.rowId, 'url', event.target.value)} /></label>
                      <label className="block">リリース日<input className="input" value={soundtrack.release_date ?? ''} onChange={event => updateSoundtrack(soundtrack.rowId, 'release_date', event.target.value)} placeholder="YYYY-MM-DD・自由表記可" /></label>
                      <button className="btn" type="button" onClick={() => setSoundtracks(previous => previous.filter(previousSoundtrack => previousSoundtrack.rowId !== soundtrack.rowId))}>BGM {index + 1} を削除</button>
                    </fieldset>
                  ))}
                  <button className="btn" type="button" onClick={() => {
                    const rowId = nextRowIdRef.current++;
                    setSoundtracks(previous => [...previous, { rowId, title: '', url: '', release_date: '' }]);
                  }}>BGM を追加</button>
                </section>
                {!isEmpty(error) && <p className="text-error">{error}</p>}
                <div className="modal-action">
                  <button className="btn" type="button" onClick={close}>キャンセル</button>
                  <button className="btn" type="submit">{isPending ? '登録中…' : '登録する'}</button>
                </div>
              </fieldset>
            </form>
          </div>
          <button className="modal-backdrop" type="button" onClick={close} disabled={isPending} />
        </div>
      )}
    </div>
  );
};
