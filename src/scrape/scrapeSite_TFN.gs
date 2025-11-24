/*
TFNのニュースリストをスクレイプ
*/

function scrapeSite_TFN_newsList(siteInfo) {
    // スクレイプする情報を取得
    const url = siteInfo.url;
    const name = siteInfo.name;
    const scrapeType = siteInfo.scrapeType;
    const outputSheetName = siteInfo.outputSheetName;
    
    // 結果を格納する変数
    const scrapedData = [];
    /*
    {
        postedAt: null,
        title: null,
        url: null,
        description: null,
        tags: [],
    }[]
    */

    
    // HTMLコンテンツを取得
    const htmlContent = getContentText(url);
    
    // 全体から、mainタグ以降を取得
    const splitResult_main = splitByFirstTag(htmlContent, 'main');
    if (splitResult_main.position === -1) {
        Logger.log('main要素が見つかりませんでした');
        return null;
    }

    // mainタグ以降から、div id="primary"の要素以降を取得
    const splitResult_primary = splitByFirstTag(
        splitResult_main.after,
        'div',
        { attrKey: 'id', attrValueContains: 'primary' }
    );
    if (splitResult_primary.position === -1) {
        Logger.log('div id="primary"要素が見つかりませんでした');
        return null;
    }
    // div id="primary"の要素以降から、aside id="secondary"の要素以降を取得
    const splitResult_secondary = splitByFirstTag(
        splitResult_primary.after,
        'aside',
        { attrKey: 'id', attrValueContains: 'secondary' }
    );
    if (splitResult_secondary.position === -1) {
        Logger.log('aside id="secondary"要素が見つかりませんでした');
        return null;
    }
    // primaryのみを使いたいので、secondaryの前までを取得
    const primaryContent = splitResult_secondary.before;
    //Logger.log(primaryContent);

    // primaryContentの中から、article要素をなくなるまですべてsplitし、１つずつscrapedDataに追加
    // article要素を検索
    const splitResult_article = splitByFirstTag(primaryContent, 'article');
    if (splitResult_article.position === -1) {
        Logger.log('article要素が見つかりませんでした');
        return null;
    }
    // article要素で始まるhtmlから、先頭のarticle要素を取得し、それを取り除いた文字列も取得する
    const popResult = popNextArticle(splitResult_article.after);
    if (popResult === null) {
        Logger.log('topのarticle要素が見つかりませんでした');
        return null;
    }
    let currentArticleContent = popResult.topArticle;
    let restContent = popResult.restContent;

    while (true) {
        // currentArticleContentをparseし、scrapedDataに追加
        scrapedData.push(parseArticle(currentArticleContent));

        if (!restContent) {
            // 次のarticleがないときは、ループを抜ける
            break;
        }

        // 次のarticle要素を取得
        const popResult2 = popNextArticle(restContent);
        currentArticleContent = popResult2.topArticle;
        restContent = popResult2.restContent;
    }

    //Logger.log("article count: " + scrapedData.length);

    // 逆順（古い順）にして返す
    return scrapedData.reverse();
}


/*
先頭にあるarticleをpopし、その後ろにあるarticleも含めて返す
前提: 最初の文字は、"<artcile"である
*/
function popNextArticle(currentArticleContent) {
    // 先頭が"<article"でない場合は、nullを返す
    if (!currentArticleContent.startsWith("<article")) {
        return null;
    }

    // 先頭の2文字後から検索し、次のarticle要素を取得
    const splitResult_nextArticle = splitByFirstTag(currentArticleContent.substring(2), 'article');
    if (splitResult_nextArticle.position === -1) {
        // 次のartcileがないときは、restContentをnullを返す
        return {
            topArticle: currentArticleContent,
            restContent: null,
        };
    }

    // 先頭の2文字から検索したので、lengthに+2をして、topArticleを取得
    let topArticleLength = splitResult_nextArticle.position + 2;
    let topArticle = currentArticleContent.substring(0, topArticleLength);
    //// debug
    //Logger.log("topArticle: " + topArticle);
    //Logger.log("topArticleLength: " + topArticleLength);
    //Logger.log("rest: " + splitResult_nextArticle.after);

    return {
        topArticle: topArticle,
        restContent: splitResult_nextArticle.after,
    };
}


/*
article要素をparseし、scrapedDataに格納するオブジェクトを返す
article要素は１つである前提
{
    postedAt: null,
    title: null,
    url: null,
    description: null,
    tags: [],
}
*/
function parseArticle(htmlText) {
    // htmlTextをparseし、オブジェクトを返す
    const parsedData = {
        postedAt: null,
        title: null,
        url: null,
        description: null,
        tags: [],
    };
    //Logger.log(htmlText);

    // tags
    // 下記のサンプルhtmlの形式から、tagsを取得
    /*
    <ul class="post-categories">
	<li><a href="https://techfundingnews.com/category/deep-tech/" rel="category tag">Deeptech News</a></li>
	<li><a href="https://techfundingnews.com/category/editors-pick/" rel="category tag">Editor's Pick</a></li>
	<li><a href="https://techfundingnews.com/category/latest-news/" rel="category tag">Latest News</a></li>
	<li><a href="https://techfundingnews.com/category/featured/" rel="category tag">Popular now</a></li>
	<li><a href="https://techfundingnews.com/category/premium/" rel="category tag">Premium</a></li>
	<li><a href="https://techfundingnews.com/category/top-feature/" rel="category tag">Top Feature</a></li>
	<li><a href="https://techfundingnews.com/category/top-news/" rel="category tag">Top News</a></li>
	<li><a href="https://techfundingnews.com/category/top-stories/" rel="category tag">Top Stories</a></li>
	<li><a href="https://techfundingnews.com/category/uk/" rel="category tag">UK Tech News</a></li>
    </ul>
    */
    // <ul class="post-categories">～(最短一致)の間にあるli要素の、textContentをすべて抽出
    const postCategoriesMatch = htmlText.match(/<ul class="post-categories">[\s\S]*?<\/ul>/i);
    if (!postCategoriesMatch) {
        Logger.log('ul class="post-categories"要素が見つかりませんでした');
        return null;
    }
    const postCategoriesContent = postCategoriesMatch[0];
    const postCategoriesItems = postCategoriesContent.match(/<li>[\s\S]*?<\/li>/gi);
    if (!postCategoriesItems) {
        Logger.log('li要素が見つかりませんでした');
        return null;
    }
    //Logger.log("postCategoriesItems.length: " + postCategoriesItems.length);

    // item全体からすべてのHTMLタグを除去し、余分な空白をトリムする
    const tags = postCategoriesItems.map(item => cleanHtmlTag(item));
    parsedData.tags = tags;


    // title
    // <h2>タグを取り出す
    const h2Match = htmlText.match(/<h2[^>]*>[\s\S]*?<\/h2>/i);
    if (!h2Match) {
        Logger.log('h2要素が見つかりませんでした');
        return null;
    }
    const h2Content = h2Match[0];
    parsedData.title = cleanHtmlTag(h2Content);


    // url
    // <h2>タグ内のa要素のhref属性を取得
    // <h2>の中にa要素しかないので、a要素のhref属性を取得
    const aMatch = h2Content.match(/href="([^"]+)"/i);
    if (!aMatch) {
        Logger.log('href属性が見つかりませんでした');
        return null;
    }
    const aContent = aMatch[1];
    parsedData.url = aContent;


    // description
    // <div class="cs-entry__excerpt">～</div>の中から、テキストを取り出す
    const divMatch_description = htmlText.match(/<div class="cs-entry__excerpt">[\s\S]*?<\/div>/i);
    if (!divMatch_description) {
        Logger.log('div class="cs-entry__excerpt"要素が見つかりませんでした');
        return null;
    }
    const divContent_description = divMatch_description[0];
    parsedData.description = cleanHtmlTag(divContent_description);


    // postedAt
    // <div class="cs-meta-date">～</div>の中から、テキストを取り出す
    const divMatch_postedAt = htmlText.match(/<div class="cs-meta-date">[\s\S]*?<\/div>/i);
    if (!divMatch_postedAt) {
        Logger.log('div class="cs-meta-date"要素が見つかりませんでした');
        return null;
    }
    const divContent_postedAt = divMatch_postedAt[0];
    parsedData.postedAt = cleanHtmlTag(divContent_postedAt);


    return parsedData;
}
