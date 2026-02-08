import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rel8 - AI-Powered Explanations",
  description: "Explain technical terms using everyday analogies",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
