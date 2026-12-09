import { useRef, useState } from 'react';

import { isEmpty } from '../../helpers/is-empty';
import { requestJson } from '../helpers/request-json';

import type { Soundtrack, Link, Video } from '../../types/database';
import type { FormRow } from '../types/form-row';
import type { VideoInput } from '../types/video-input';
import type { ReactElement, SubmitEvent } from 'react';

/** Props */
type Props = {
  /** 編集する動画 : 未指定の場合は新規登録する */
  video?: Video;
  /** 保存・削除成功後に一覧を再取得する処理 */
  onSaved: () => void;
};

/** 登録・編集で共通の入力項目とモーダルを表示する */
export const VideoEditor = ({ video, onSaved }: Props): ReactElement => {
  /** 編集モードか否か */
  const isEditing = video != null;
  
  /** 行番号を保持する */
  const nextRowIdRef = useRef<number>(0);
  
  const [isOpen             , setIsOpen             ] = useState<boolean>(false);
  const [title              , setTitle              ] = useState<string>('');
  const [originalReleaseDate, setOriginalReleaseDate] = useState<string>('');
  const [notes              , setNotes              ] = useState<string>('');
  const [links              , setLinks              ] = useState<Array<Link & FormRow>>([]);
  const [soundtracks        , setSoundtracks        ] = useState<Array<Soundtrack & FormRow>>([]);
  const [isSubmitting       , setIsSubmitting       ] = useState<boolean>(false);
  const [errorMessage       , setErrorMessage       ] = useState<string>('');
  
  /** 指定の動画情報または空の入力値でモーダルを開く */
  const onOpen = (): void => {
    nextRowIdRef.current = 0;
    setTitle(video?.title ?? '');
    setOriginalReleaseDate(video?.original_release_date ?? '');
    setNotes(video?.notes ?? '');
    setLinks((video?.links ?? []).map(link => ({ ...link, rowId: nextRowIdRef.current++ })));
    setSoundtracks((video?.soundtracks ?? []).map(soundtrack => ({ ...soundtrack, rowId: nextRowIdRef.current++ })));
    setErrorMessage('');
    setIsOpen(true);
  };
  
  /** モーダルを閉じる */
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
  
  /** 登録 or 編集する */
  const onSubmit = async (event: SubmitEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if(isSubmitting) return;
    
    setErrorMessage('');
    setIsSubmitting(true);
    try {
      const videoInput: VideoInput = {
        title                : title,
        original_release_date: originalReleaseDate,
        notes                : notes,
        links                : links.map(link => ({ url: link.url, published_date: link.published_date })),
        soundtracks          : soundtracks.map(soundtrack => ({ title: soundtrack.title, url: soundtrack.url, release_date: soundtrack.release_date }))
      };
      await requestJson(video == null ? '/api/videos' : `/api/videos/${video.id}`, isEditing ? 'PUT' : 'POST', videoInput);
      setIsOpen(false);
      onSaved();
    }
    catch(error) {
      setErrorMessage(error instanceof Error ? error.message : '動画情報の保存に失敗しました');
    }
    finally {
      setIsSubmitting(false);
    }
  };
  
  /** 削除する */
  const onDelete = async (): Promise<void> => {
    if(video == null || isSubmitting) return;
    if(!window.confirm(`「${video.title}」を削除しますか？`)) return;
    
    setErrorMessage('');
    setIsSubmitting(true);
    try {
      await requestJson(`/api/videos/${video.id}`, 'DELETE');
      setIsOpen(false);
      onSaved();
    }
    catch(error) {
      setErrorMessage(error instanceof Error ? error.message : '動画情報の削除に失敗しました');
    }
    finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <>
      <button type="button" className="btn text-white btn-info btn-xs" onClick={onOpen}>{isEditing ? '編集' : '新規登録'}</button>
      
      {isOpen && (
        <div className="modal-open modal text-left">
          <div className="modal-box max-w-6xl p-4">
            <h2 className="mb-2 text-lg font-bold">{isEditing ? `[${video.id}] 編集` : '新規登録'}</h2>
            
            <form onSubmit={onSubmit}>
              <fieldset disabled={isSubmitting} className="space-y-3">
                <label>
                  <div className="label-text">タイトル</div>
                  <input type="text" className="input w-full input-sm" placeholder="タイトル (必須)" value={title} onChange={event => setTitle(event.target.value)} required />
                </label>
                
                <label>
                  <div className="label-text">公開時期</div>
                  <input type="text" className="input w-full input-sm" placeholder="公開時期" value={originalReleaseDate} onChange={event => setOriginalReleaseDate(event.target.value)} />
                </label>
                
                <label>
                  <div className="label-text">備考</div>
                  <textarea className="textarea w-full textarea-sm" placeholder="備考" value={notes} onChange={event => setNotes(event.target.value)} rows={4} />
                </label>
                
                <section>
                  <h3 className="text-sm font-bold text-gray-500">動画 URL</h3>
                  
                  {links.length > 0 && (
                    <table className="table-form table table-xs">
                      <colgroup>
                        <col className="w-[60%]" />
                        <col className="w-[40%]" />
                        <col className="w-px" />
                      </colgroup>
                      <thead>
                        <tr>
                          <th>URL</th>
                          <th>公開日</th>
                          <th className="text-center">削除</th>
                        </tr>
                      </thead>
                      <tbody>
                        {links.map(link => (
                          <tr key={link.rowId}>
                            <td><input type="url" className="input w-full input-sm" placeholder="URL (必須)" value={link.url} onChange={event => updateLink(link.rowId, 'url', event.target.value)} required /></td>
                            <td><input type="text" className="input w-full input-sm" placeholder="公開日 (必須)" value={link.published_date ?? ''} onChange={event => updateLink(link.rowId, 'published_date', event.target.value)} required /></td>
                            <td className="whitespace-nowrap"><button type="button" className="btn btn-sm" onClick={() => setLinks(previous => previous.filter(previousLink => previousLink.rowId !== link.rowId))}>削除</button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                  
                  <div className="mt-1 text-right">
                    <button type="button" className="btn btn-sm" onClick={() => {
                      const rowId = nextRowIdRef.current++;
                      setLinks(previous => [...previous, { rowId, url: '', published_date: '' }]);
                    }}>動画 URL を追加</button>
                  </div>
                </section>
                
                <section>
                  <h3 className="text-sm font-bold text-gray-500">BGM</h3>
                  
                  {soundtracks.length > 0 && (
                    <table className="table-form table table-xs">
                      <colgroup>
                        <col className="w-[40%]" />
                        <col className="w-[40%]" />
                        <col className="w-[20%]" />
                        <col className="w-px" />
                      </colgroup>
                      <thead>
                        <tr>
                          <th>タイトル</th>
                          <th>URL</th>
                          <th>リリース日</th>
                          <th className="text-center">削除</th>
                        </tr>
                      </thead>
                      <tbody>
                        {soundtracks.map(soundtrack => (
                          <tr key={soundtrack.rowId}>
                            <td><input type="text" className="input w-full input-sm" placeholder="アーティスト名 - 曲名 (必須)" value={soundtrack.title ?? ''} onChange={event => updateSoundtrack(soundtrack.rowId, 'title', event.target.value)} required /></td>
                            <td><input type="url" className="input w-full input-sm" placeholder="URL" value={soundtrack.url ?? ''} onChange={event => updateSoundtrack(soundtrack.rowId, 'url', event.target.value)} /></td>
                            <td><input type="text" className="input w-full input-sm" placeholder="リリース日" value={soundtrack.release_date ?? ''} onChange={event => updateSoundtrack(soundtrack.rowId, 'release_date', event.target.value)} /></td>
                            <td className="whitespace-nowrap"><button type="button" className="btn btn-sm" onClick={() => setSoundtracks(previous => previous.filter(previousSoundtrack => previousSoundtrack.rowId !== soundtrack.rowId))}>削除</button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                  
                  <div className="mt-1 text-right">
                    <button type="button" className="btn btn-sm" onClick={() => {
                      const rowId = nextRowIdRef.current++;
                      setSoundtracks(previous => [...previous, { rowId, title: '', url: '', release_date: '' }]);
                    }}>BGM を追加</button>
                  </div>
                </section>
                
                {!isEmpty(errorMessage) && (
                  <div className="my-4 alert alert-soft alert-error">{errorMessage}</div>
                )}
                
                <div className="modal-action justify-between">
                  <button type="button" className="btn btn-sm" disabled={isSubmitting} onClick={onClose}>キャンセル</button>
                  {isEditing && (
                    <button type="button" className="btn btn-soft btn-error btn-sm" disabled={isSubmitting} onClick={onDelete}>削除する</button>
                  )}
                  <button type="submit" className="btn btn-soft btn-info btn-sm" disabled={isSubmitting}>{isEditing ? '保存する' : '登録する'}</button>
                </div>
              </fieldset>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
