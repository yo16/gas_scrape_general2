
// 毎日動かす関数
function main() {
  // 設定シートからスクレイプするURLを取得
  const siteInfos = getScrapeInfos("Scrape設定");
  //console.log(siteInfos);

  // スクレイプするURLごとにスクレイプを実行
  for (const siteInfo of siteInfos) {
    Logger.log(siteInfo.name + "をスクレイプします");

    // スクレイプを実行
    const scrapedRecords = scrapeSite(siteInfo);
    //console.log(scrapedRecords);
    
    // スクレイプしたデータを保存
    saveScrapedData(siteInfo, scrapedRecords);
  }
}
