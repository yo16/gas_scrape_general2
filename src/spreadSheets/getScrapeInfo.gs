/*
スクレイプ設定シートからスクレイプするURLなどの情報を取得
*/
function getScrapeInfos(sheetName) {
    // 設定シートオブジェクトを取得
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
    if (!sheet) {
        throw new Error(`Sheet ${sheetName} not found`);
    }

    // スクレイプする情報
    const data = [];
    const startIndex = 4; // インデックス1が1行目(GASの仕様)
    const lastIndex = sheet.getLastRow();
    
    // まとめて取得
    // .getRange(row, column, numRows, numColumns)
    // ここでは、紛らわしいのでA列から最終列まで取得
    const range = sheet.getRange(startIndex, 1, lastIndex - startIndex + 1, sheet.getLastColumn());
    const values = range.getValues();

    // 1行ずつ、dataに格納
    for (const row of values) {
        data.push({
            url: row[1],
            name: row[2],
            scrapeType: row[3],
            outputSheetName: row[4],
        });
    }

    return data;
}
