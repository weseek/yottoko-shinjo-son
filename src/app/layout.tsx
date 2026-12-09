import { env } from "@/env";
import { UMAMI_BEFORE_SEND, UMAMI_BEFORE_SEND_SCRIPT } from "@/lib/umami";
import type { Metadata } from "next";
import { Zen_Maru_Gothic } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const zenMaruGothic = Zen_Maru_Gothic({
  weight: ["500", "700"],
  subsets: ["latin"],
  variable: "--font-zen-maru-gothic",
  display: "swap",
});

export const metadata: Metadata = {
  title: "よっとこ！新庄村",
};

export const dynamic = "force-dynamic";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <body className={zenMaruGothic.variable}>
        {children}
        {/*
          Umami アクセス解析 (Cookieless)。env が両方揃う本番のみ出力。
          - data-exclude-search: URL と参照元の「?」以降を送らない
          - data-before-send: /entries・/admin とその配下を送らない（src/lib/umami.ts）
          その関数は、計測タグより必ず先に定義されるよう、HTML に直接書いた
          インラインスクリプトで定義する（HTML の解析中に実行され、計測タグは
          hydration の後に読み込まれる）。next/script の beforeInteractive は
          App Router では body に置かれ、先に動いた Next.js の起動処理に
          読まれないことがあるため使わない。
        */}
        {env.UMAMI_SCRIPT_URL && env.UMAMI_WEBSITE_ID && (
          <>
            <script
              id="umami-before-send"
              // biome-ignore lint/security/noDangerouslySetInnerHtml: src/lib/umami.ts の固定の文字列だけを埋め込む
              dangerouslySetInnerHTML={{ __html: UMAMI_BEFORE_SEND_SCRIPT }}
            />
            <Script
              src={env.UMAMI_SCRIPT_URL}
              data-website-id={env.UMAMI_WEBSITE_ID}
              data-exclude-search="true"
              data-before-send={UMAMI_BEFORE_SEND}
              strategy="afterInteractive"
            />
          </>
        )}
      </body>
    </html>
  );
}
