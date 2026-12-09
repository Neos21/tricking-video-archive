import { useRef, useState } from 'react';

import { isEmpty } from '../../helpers/is-empty';
import { requestJson } from '../helpers/request-json';

import type { Soundtrack, Link } from '../../types/database';
import type { FormRow } from '../types/form-row';
import type { VideoInput } from '../types/video-input';
import type { ReactElement, SubmitEvent } from 'react';

/** Props */
type Props = {
  /** 登録成功後に一覧を再取得する処理 */
  onCreated: () => void;
}

/** 動画の登録ボタンと入力モーダルを表示する */
export const CreateVideo = ({ onCreated }: Props): ReactElement => {
  const [isOpen             , setIsOpen             ] = useState<boolean>(false);
  const [title              , setTitle              ] = useState<string>('');
  const [originalReleaseDate, setOriginalReleaseDate] = useState<string>('');
  const [notes              , setNotes              ] = useState<string>('');
  const [links              , setLinks              ] = useState<Array<Link & FormRow>>([]);
  const [soundtracks        , setSoundtracks        ] = useState<Array<Soundtrack & FormRow>>([]);
  const [isSubmitting       , setIsSubmitting       ] = useState<boolean>(false);
  const [error              , setError              ] = useState<string>('');
  
  const nextRowIdRef = useRef<number>(0);
  
  /** 前回の入力状態をリセットして登録モーダルを開く */
  const onOpen = (): void => {
    nextRowIdRef.current = 0;
    setTitle('');
    setOriginalReleaseDate('');
    setNotes('');
    setLinks([]);
    setSoundtracks([]);
    setError('');
    setIsOpen(true);
  };
  
  /** 送信中以外は登録モーダルを閉じる */
  const onClose = (): void => {
    if(!isSubmitting) setIsOpen(false);
  };
  
  /** 指定した動画 URL の入力値を更新する */
  const updateLink = (rowId: number, field: keyof Link, value: string): void => {
    setLinks(previous => previous.map(link => link.rowId === rowId ? { ...link, [field]: value } : link));
  };
  
  /** 指定した BGM の入力値を更新する */
  const updateSoundtrack = (rowId: number, field: keyof Soundtrack, value: string): void => {
    setSoundtracks(previous => previous.map(soundtrack => soundtrack.rowId === rowId ? { ...soundtrack, [field]: value } : soundtrack));
  };
  
  /** 入力データを送信する : 失敗時は入力を保持してエラーを表示する */
  const submit = async (event: SubmitEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if(isSubmitting) return;
    
    setError('');
    setIsSubmitting(true);
    try {
      const videoInput: VideoInput = {
        title                : title,
        original_release_date: originalReleaseDate,
        notes                : notes,
        links                : links.map(link => ({ url: link.url, published_date: link.published_date })),
        soundtracks          : soundtracks.map(soundtrack => ({ title: soundtrack.title, url: soundtrack.url, release_date: soundtrack.release_date }))
      };
      await requestJson('/api/videos', 'POST', videoInput);
      setIsOpen(false);
      onCreated();
    }
    catch(error) {
      setError(error instanceof Error ? error.message : '登録に失敗しました');
    }
    finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <div>
      <button type="button" className="btn" onClick={onOpen}>動画を登録</button>
      
      {isOpen && (
        <div className="modal-open modal">
          <div className="modal-box">
            <h2>動画を登録</h2>
            <form onSubmit={submit}>
              <fieldset disabled={isSubmitting} className="space-y-3">
                <label className="block">
                  タイトル (必須)
                  <input type="text" className="input" value={title} onChange={event => setTitle(event.target.value)} required />
                </label>
                
                <label className="block">
                  公開時期
                  <input type="text" className="input" value={originalReleaseDate} onChange={event => setOriginalReleaseDate(event.target.value)} placeholder="2002 頃" />
                </label>
                
                <label className="block">
                  備考
                  <textarea className="textarea" value={notes} onChange={event => setNotes(event.target.value)} rows={4} />
                </label>
                
                <section>
                  <h3>動画 URL</h3>
                  
                  {links.map((link, index) => (
                    <fieldset key={link.rowId}>
                      <legend>動画 URL {index + 1}</legend>
                      <label className="block">
                        URL (必須)
                        <input type="url" className="input" value={link.url} onChange={event => updateLink(link.rowId, 'url', event.target.value)} required />
                      </label>
                      <label className="block">
                        公開日 (必須)
                        <input type="text" className="input" value={link.published_date ?? ''} onChange={event => updateLink(link.rowId, 'published_date', event.target.value)} placeholder="YYYY-MM-DD・自由表記可" required />
                      </label>
                      <button type="button" className="btn" onClick={() => setLinks(previous => previous.filter(previousLink => previousLink.rowId !== link.rowId))}>動画 URL {index + 1} を削除</button>
                    </fieldset>
                  ))}
                  
                  <button type="button" className="btn" onClick={() => {
                    const rowId = nextRowIdRef.current++;
                    setLinks(previous => [...previous, { rowId, url: '', published_date: '' }]);
                  }}>動画 URL を追加</button>
                </section>
                
                <section>
                  <h3>BGM</h3>
                  
                  {soundtracks.map((soundtrack, index) => (
                    <fieldset key={soundtrack.rowId}>
                      <legend>BGM {index + 1}</legend>
                      <label className="block">
                        タイトル (必須)
                        <input type="text" className="input" value={soundtrack.title ?? ''} onChange={event => updateSoundtrack(soundtrack.rowId, 'title', event.target.value)} placeholder="アーティスト名 - 曲名" required />
                      </label>
                      <label className="block">
                        URL
                        <input type="url" className="input" value={soundtrack.url ?? ''} onChange={event => updateSoundtrack(soundtrack.rowId, 'url', event.target.value)} />
                      </label>
                      <label className="block">
                        リリース日
                        <input type="text" className="input" value={soundtrack.release_date ?? ''} onChange={event => updateSoundtrack(soundtrack.rowId, 'release_date', event.target.value)} placeholder="YYYY-MM-DD・自由表記可" />
                      </label>
                      <button type="button" className="btn" onClick={() => setSoundtracks(previous => previous.filter(previousSoundtrack => previousSoundtrack.rowId !== soundtrack.rowId))}>BGM {index + 1} を削除</button>
                    </fieldset>
                  ))}
                  
                  <button type="button" className="btn" onClick={() => {
                    const rowId = nextRowIdRef.current++;
                    setSoundtracks(previous => [...previous, { rowId, title: '', url: '', release_date: '' }]);
                  }}>BGM を追加</button>
                </section>
                
                {!isEmpty(error) && (
                  <p className="text-error">{error}</p>
                )}
                
                <div className="modal-action">
                  <button type="button" className="btn" disabled={isSubmitting} onClick={onClose}>キャンセル</button>
                  <button type="submit" className="btn" disabled={isSubmitting}>登録する</button>
                </div>
              </fieldset>
            </form>
          </div>
          
          <button type="button" className="modal-backdrop" onClick={onClose} disabled={isSubmitting} />
        </div>
      )}
    </div>
  );
};
