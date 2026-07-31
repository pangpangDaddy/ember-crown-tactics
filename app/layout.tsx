import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://pangpangdaddy.github.io/ember-crown-tactics/"),
  title: "余烬王冠｜霜河的黎明",
  description: "原创 16-bit 日式战棋：率领苍焰军穿过霜河，击败赤鸦统领并制压北方城门。",
  openGraph: {
    title: "余烬王冠｜霜河的黎明",
    description: "武器克制、战斗预测、反击追击、经验升级、同伴招募——一场完整的原创 16-bit 战棋章节。",
    type: "website",
    images: [
      {
        url: "https://pangpangdaddy.github.io/ember-crown-tactics/og.png",
        width: 1731,
        height: 909,
        alt: "余烬王冠：霜河两岸的苍焰军与赤鸦军",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "余烬王冠｜霜河的黎明",
    description: "原创 16-bit 日式战棋，一场完整可玩的北境攻城战。",
    images: ["https://pangpangdaddy.github.io/ember-crown-tactics/og.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#121a23",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
