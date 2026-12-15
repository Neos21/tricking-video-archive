import type { ReactElement } from 'react';

export const Information = (): ReactElement => {
  return (
    <details className="my-4 text-sm">
      <summary className="cursor-pointer font-bold hover:text-info">参考情報</summary>
      <ul className="my-4 ml-4 list-disc">
        <li>動画共有サービスが一般に浸透するまで (大体2006年ぐらいまで) は、ウェブホスティングスペース上や FTP サーバ上に動画ファイル (wmv・mpg・avi 等) をアップロードしておき、人気サイトのフォーラム (phpBB などで作られた掲示板) に URL (動画ファイルへの直リンク) を貼って宣伝することが多かった</li>
        <li>特に無料のホスティングスペースの容量は少なく、数 MB の動画も長期間置いておけないことが多かったため、エントリポイントとなるサイトの URL とは別にウェブスペースを借り、動画ファイルのみ別 URL で提供する例も多かった (このため、Internet Archive archive.org 等でページは見つかっても実際の動画ファイルが見つからない例が多い)</li>
        <li>2004年頃からは YourFileHost のような「ファイルアップローダ」系サービスに動画ファイルをアップロードしていた例も多かった</li>
        <li>日本では 2001-09-22 に映画「YAMAKASI ヤマカシ」が公開。2000-08-12 公開の「Taxi 2」等を経由してフランス発祥の「パルクール」を映画内でアクションとして取り入れた映像が知れ渡り始める。2006年頃からインターネット上でも「パルクール」という名称が浸透して話題となり、2ちゃんねる・mixi 等でのやり取りがウェブ上に残っている</li>
        <li>Tricking (XMA Extreme Martial Arts・MAT Martial Arts Tricking) の界隈では Billy Bilang 氏による bilang.com および trickz.com というサイトが動画のホスティング先として機能しており、様々なユーザからの動画が掲載されていた (動画ファイルをダウンロードして閲覧する方式)</li>
        <li>特に海外サイトは .com のような独自ドメインの他、無料で取得できた .tk ドメインを使用していた例も多く、これらは実際のホスティングスペースの URL が別に存在していた例も多いため、Internet Archive 等で調べる際は別ドメインの URL に飛ぶ可能性も考慮に入れておくと探しやすいと思われる</li>
      </ul>
      <p className="mb-2">主な動画共有サービスのリリース時期は以下のとおり。</p>
      <ul className="mb-4 ml-4 list-disc">
        <li>YouTube (youtube.com) : 2005-04-23 リリース。2006年初頭には利用者が急増し、2006-10-09 Google が買収。2007年以降は動画ファイルの直アップロードはせず YouTube にアップロードしてある動画がオリジナルになっている作品も増えた印象</li>
        <li>Google Video (video.google.com) : 2005-01-25 リリース。2006-10-09 Google が YouTube を買収したことで統合し、Google Video に投稿されていた動画はユーザの操作によって YouTube に移行できた。2009年アップロード受付を停止、2011-05-13 には停止</li>
        <li>Vimeo (vimeo.com) : 2004-12 現在のドメインに移転してリリース</li>
        <li>Dailymotion (dailymotion.com) : 2005-03-15 リリース</li>
        <li>ニコニコ動画 (nicovideo.jp) : 2006-12-12 サービス開始。2007-03-06 に投稿サイト「SMILEVIDEO」を立ち上げるまでは YouTube 動画上にコメントを残せるサービスだった</li>
        <li>Metacafe (metacafe.com) : 2003-07 会社設立。2006-10 頃は世界3位の動画共有サイトだった。2021-08-28 停止</li>
        <li>YourFileHost (yourfilehost.com) : 2005-07-10 開設・2012-03～2012-08 頃に停止。動画以外のファイルもアップロードできた</li>
        <li>DivX Stage6 (stage6.com) : 2006-08 開設・2008-02-28 停止</li>
      </ul>
    </details>
  );
};
