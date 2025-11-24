/*
スクレイプするURLをスクレイプのメイン処理
siteInfo.scrapeTypeによって、スクレイプする関数を呼び出す

戻り値は、下記の情報を格納したオブジェクトの配列
- postedAt: 投稿日時
- title: タイトル
- url: リンク先URL
- descrition: 説明文
- tags: タグ（配列）
*/


function scrapeSite(siteInfo) {
    // スクレイプタイプを取得
    const scrapeType = siteInfo.scrapeType;
    
    // スクレイプタイプによって、スクレイプする関数を呼び出す
    let scrapedData = null;
    switch (scrapeType) {
        case "tfn-news-list":
             scrapedDatas = scrapeSite_TFN_newsList(siteInfo);
             break;
        default:
            throw new Error(`Unknown scrape type: ${scrapeType}`);
    }

    // オブジェクトにして返す
    return scrapedDatas.map(data => ({
        postedAt: data?.postedAt ?? null,
        title: data?.title ?? null,
        url: data?.url ?? null,
        description: data?.description ?? null,
        tags: data?.tags ?? null,
    }));
}
