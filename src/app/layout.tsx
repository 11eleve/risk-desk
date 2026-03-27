import type { ReactNode } from "react";
import { AppShell } from "@/components/risk-desk-ui";
import "./globals.css";

export const metadata = {
  title: "Risk Desk",
  description: "Local-first risk dashboard for A-share and Hong Kong equities.",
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
