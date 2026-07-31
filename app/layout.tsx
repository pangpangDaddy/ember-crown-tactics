import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "余烬王冠｜原创回合制战棋",
  description: "率领苍焰军穿过霜河裂谷，在一场紧凑的回合制战斗中夺回北方要塞。",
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
