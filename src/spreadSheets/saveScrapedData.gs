/*
スクレイプしたデータを保存

*/
function saveScrapedData(siteInfo, scrapedRecords) {
    const headerRow = 3;

    // スクレイプしたデータを保存するシートを取得、なければ作成する
    const activeSheet = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = activeSheet.getSheetByName(siteInfo.outputSheetName);
    if (!sheet) {
        sheet = activeSheet.insertSheet(
            siteInfo.outputSheetName,
            activeSheet.getNumSheets()
        );
        // タイトル
        sheet.getRange(1, 1).setValue(siteInfo.outputSheetName);

        // ヘッダー
        sheet.getRange(headerRow, 2).setValue("Posted At");
        sheet.getRange(headerRow, 3).setValue("Title");
        sheet.getRange(headerRow, 4).setValue("Description");
        sheet.getRange(headerRow, 5).setValue("URL");
        sheet.getRange(headerRow, 6).setValue("Tags");
        sheet.getRange('B3:F3').setBackground('#C9DAF8');
    }

    // シートに既に存在しているか確認し、存在している場合はscrapedRecordsから除外する
    const existingRecords = sheet.getRange(
        headerRow + 1, 5,   // URLはE列(#5)
        sheet.getLastRow() - 1, 1
    ).getValues();
    const existingUrls = existingRecords.map(rec => rec[0]);
    scrapedRecords = scrapedRecords.filter(rec => !existingUrls.includes(rec.url));

    // 追加対象がない場合は何もしない
    if (scrapedRecords.length === 0) {
        return;
    }

    // 最終行の次に追加
    const lastRow = sheet.getLastRow();
    const dataRange = sheet.getRange(lastRow + 1, 2, scrapedRecords.length, 5);
    dataRange.setValues(scrapedRecords.map(rec => [
        rec.postedAt,
        rec.title,
        rec.description,
        rec.url,
        rec.tags.join(','),
    ]));
}
