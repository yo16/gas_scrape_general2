/*
htmlTextからすべてのHTMLタグを除去し、余分な空白をトリムする
*/
function cleanHtmlTag(htmlText) {
    // 1. item（例: <li><a href="..." rel="...">Deeptech News</a></li>）から
    // すべてのHTMLタグ（<...>）を除去する
    const textWithExcessSpace = htmlText.replace(/<[^>]+>/g, ''); 
    
    // 2. 前後の空白、改行などを除去して、クリーンなテキスト（タグ名）を取得
    return textWithExcessSpace.trim();
}
