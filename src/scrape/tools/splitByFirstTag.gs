/**
 * 指定タグ（＋任意の属性条件）にマッチする
 * 「最初の開始タグ」で HTML を前後に split する。
 * タグ自体は after 側に含める。
 *
 * @param {string} html
 * @param {string} tagName
 * @param {Object} [options]
 * @param {string} [options.attrKey]           例: "class", "id"
 * @param {string} [options.attrValueContains] 例: "main" → class="main aaa" もOK
 * @return {{before: string, after: string, position: number}}
 */
function splitByFirstTag(html, tagName, options) {
  if (typeof html !== 'string' || typeof tagName !== 'string' || tagName === '') {
    return { before: html, after: '', position: -1 };
  }
  options = options || {};
  var attrKey = options.attrKey;
  var attrVal = options.attrValueContains;

  // RegExp.escape が使える環境ならそれを使う（Apps Script の V8 なら可）
  var escapeForRegex = RegExp.escape || function (s) {
    return s.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&');
  };

  var attrPart = '';
  if (attrKey) {
    var keyEsc = escapeForRegex(attrKey);
    if (attrVal) {
      var valEsc = escapeForRegex(attrVal);
      // key="...val..." も key='...val...' も許容し、値中に val が含まれていればOK
      attrPart =
        '(?=[^>]*\\s' + keyEsc + '\\s*=\\s*' +
        '(?:"[^"]*' + valEsc + '[^"]*"|' +
        "'[^']*" + valEsc + "[^']*'))";
    } else {
      // 単にその属性キーが存在すればOK（値は任意 or 省略）
      attrPart = '(?=[^>]*\\s' + keyEsc + '(\\s*=\\s*[^>]+)?\\b)';
    }
  }

  // <tagName ...> の開始タグにマッチ。属性条件は先読みで付与。
  var tagRe = new RegExp(
    '<\\s*' + tagName + '(?=[^>]*?)' + attrPart + '[^>]*>',
    'i'
  );

  var match = tagRe.exec(html); // 最初の1件
  if (!match) {
    return { before: html, after: '', position: -1 };
  }

  var idx = match.index;
  return {
    before: html.substring(0, idx),
    after: html.substring(idx), // タグを含めて後半
    position: idx
  };
}
