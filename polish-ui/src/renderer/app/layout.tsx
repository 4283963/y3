import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "玉石气浮抛光机模拟器",
  description: "给定转速/气压/抛光时间,计算理论粗糙度并绘制抛光头轨迹",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body style={{ margin: 0, fontFamily: "system-ui, -apple-system, 'PingFang SC', sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
