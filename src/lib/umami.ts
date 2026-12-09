/**
 * Umami アクセス解析の計測タグ（src/app/layout.tsx）に渡す設定。
 *
 * Umami のトラッカーは、data-before-send 属性に書いた名前のグローバル関数を
 * 送信のたびに (type, payload) で呼び、返り値が偽ならその送信をやめる。
 * https://umami.is/docs/tracker-configuration
 */

/** data-before-send に渡すグローバル関数の名前 */
export const UMAMI_BEFORE_SEND = "umamiBeforeSend";

/**
 * 計測から外すパス。そのパス自身と配下のページの送信をやめ、そこから移ったページの
 * 参照元としても送らない。
 * - /entries: 申込完了・キャンセルのページ。URL に申込ごとの値が入るため
 * - /admin: 運営者だけが使う管理画面で、利用者の閲覧ではないため
 */
const EXCLUDED_PATHS = ["/entries", "/admin"];

/**
 * data-before-send の関数を定義するインラインスクリプト。
 * 計測タグより先に実行されるよう、layout が HTML に直接書き出す。
 * 固定の文字列で、利用者の入力は含めない。URL として読めない値は、外す側に倒す。
 */
export const UMAMI_BEFORE_SEND_SCRIPT = `window.${UMAMI_BEFORE_SEND} = function (type, payload) {
  var excludedPaths = ${JSON.stringify(EXCLUDED_PATHS)};
  var isExcluded = function (value) {
    if (!value) return false;
    try {
      var path = new URL(value, location.href).pathname;
      return excludedPaths.some(function (p) {
        return path === p || path.startsWith(p + "/");
      });
    } catch (e) {
      return true;
    }
  };
  if (!payload || isExcluded(payload.url)) return null;
  if (isExcluded(payload.referrer)) return Object.assign({}, payload, { referrer: "" });
  return payload;
};`;
