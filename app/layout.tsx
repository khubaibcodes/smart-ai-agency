import "./globals.css";
import { OrganizationSchema, WebSiteSchema } from "@/components/ui/json-ld";
import { rootMetadata } from "@/lib/seo";

/**
 * Loaded with a stylesheet link, not next/font.
 * next/font fetches Google CSS at build time and crashes on Vercel
 * (TypeError: Cannot read properties of null (reading '1')).
 */
const FONT_STYLESHEET =
  "https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,500..900&family=Courier+Prime:wght@400;700&family=Instrument+Sans:wght@400..700&display=swap";

export const metadata = rootMetadata;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={FONT_STYLESHEET} />
        <OrganizationSchema />
        <WebSiteSchema />
      </head>
      <body className="min-h-screen bg-brand-bg font-sans antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-brand-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
