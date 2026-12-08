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
 * 計測から外すパスの接頭辞。
 * /entries/ 配下（申込完了・キャンセルのページ）の URL には申込ごとの値が入るため、
 * そのページの送信をやめ、そこから移ったページの参照元としても送らない。
 */
const EXCLUDED_PATH_PREFIX = "/entries/";

/**
 * data-before-send の関数を定義するインラインスクリプト。
 * 計測タグより先に実行されるよう、layout が HTML に直接書き出す。
 * 固定の文字列で、利用者の入力は含めない。URL として読めない値は、外す側に倒す。
 */
export const UMAMI_BEFORE_SEND_SCRIPT = `window.${UMAMI_BEFORE_SEND} = function (type, payload) {
  var isExcluded = function (value) {
    if (!value) return false;
    try {
      return new URL(value, location.href).pathname.startsWith(${JSON.stringify(EXCLUDED_PATH_PREFIX)});
    } catch (e) {
      return true;
    }
  };
  if (!payload || isExcluded(payload.url)) return null;
  if (isExcluded(payload.referrer)) return Object.assign({}, payload, { referrer: "" });
  return payload;
};`;
