import { isEmpty } from '../helpers/is-empty';

import type { ReactElement, ReactNode } from 'react';

/** 外部リンクの URL と表示内容 */
type Props = {
  url: string | undefined;
  children: ReactNode;
}

/** HTTP(S) URL を別タブで開くリンクを表示する */
export const ExternalLink = ({ url, children }: Props): ReactElement => {
  return !isEmpty(url) ? <a className="link" href={url} target="_blank" rel="noopener noreferrer">{children} ↗</a> : <span>{children}</span>;
};

