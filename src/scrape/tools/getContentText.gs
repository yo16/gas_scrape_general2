/*
指定したURLのHTMLコンテンツを取得
*/

function getContentText(targetUrl) {
    let htmlContent = null;

    // リクエストオプション（パラメータ）を設定
    const options = {
        // 取得方法: GETを指定
        method: 'get', 
        
        // ヘッダー情報の設定
        // オブジェクト形式でキーと値を指定します。
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.5',
            'Connection': 'keep-alive',
            'Upgrade-Insecure-Requests': '1',
        },
        
        // リダイレクトを自動追跡しない場合は、'followRedirects: false' を追加
        followRedirects: true,
    };
  
    try {
        // UrlFetchApp.fetch() でリクエストを実行
        const response = UrlFetchApp.fetch(targetUrl, options);
    
        // レスポンスのHTML（テキスト形式）を取得
        htmlContent = response.getContentText('UTF-8');
        //Logger.log('--- 取得したHTMLコンテンツの抜粋 ---');
        //Logger.log(htmlContent.substring(0, 500) + '...'); // 先頭500文字だけログに出力
    
    } catch (e) {
        // リクエストが失敗した場合の処理
        Logger.log(`リクエストエラー: ${e.toString()}`);
    }

    if (!htmlContent) {
        throw new Error('HTMLコンテンツが取得できませんでした');
    }
    return htmlContent;
}
