import type { ReactNode } from "react";
import { AppShell } from "@/components/risk-desk-ui";
import "./globals.css";

export const metadata = {
  title: "风险工作台",
  description: "面向 A 股与港股的本地化风险预警面板。",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
