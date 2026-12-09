import { isEmpty } from './is-empty';

import type { Video } from '../types/database';

/** 公開時期の昇順・未入力優先、同じ公開時期ではタイトルの昇順でソートする */
export const sortVideos = (videos: Array<Video>): Array<Video> => [...videos].sort((firstVideo, secondVideo) => {
  const isFirstDateEmpty = isEmpty(firstVideo.original_release_date);
  const isSecondDateEmpty = isEmpty(secondVideo.original_release_date);
  if(isFirstDateEmpty !== isSecondDateEmpty) return isFirstDateEmpty ? -1 : 1;
  if(!isFirstDateEmpty) {
    const dateComparison = (firstVideo.original_release_date ?? '').localeCompare(secondVideo.original_release_date ?? '', 'ja');
    if(dateComparison !== 0) return dateComparison;
  }
  return firstVideo.title.localeCompare(secondVideo.title, 'ja');
});
