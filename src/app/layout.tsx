import type { Metadata } from "next";
import { Inter, Source_Serif_4 } from "next/font/google";

import { AccountMenu } from "@/features/auth/account-menu";
import { UploadLink } from "@/features/upload/upload-link";
import { SiteHeader } from "@/ui/site-header";
import "./globals.css";
import { Providers } from "./providers";

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-source-serif",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Clarifin",
  description: "Equity research reports built from IDX XBRL filings.",
};

// Applies a saved light or dark choice before the first paint; ThemeToggle writes it.
const THEME_SCRIPT = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

// Wraps every page in the HTML document shell and the site header.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The theme script changes data-theme before React hydrates.
    <html
      lang="en"
      className={`${sourceSerif.variable} ${inter.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* A plain script runs while the HTML is parsed; next/script would run it after hydration. */}
        <script>{THEME_SCRIPT}</script>
      </head>
      <body className="bg-canvas text-ink font-sans antialiased">
        <Providers>
          <SiteHeader nav={<UploadLink />} account={<AccountMenu />} />
          {children}
        </Providers>
      </body>
    </html>
  );
}
