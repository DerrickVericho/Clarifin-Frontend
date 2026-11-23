import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Clarifin",
  description: "Equity research reports built from IDX XBRL filings.",
};

// Wraps every page in the HTML document shell.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="bg-white text-gray-950 dark:bg-gray-950 dark:text-gray-50">
        {children}
      </body>
    </html>
  );
}
