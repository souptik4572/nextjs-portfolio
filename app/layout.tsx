import type { Metadata, Viewport } from "next";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};
import { ThemeProvider } from "@/contexts/ThemeContext";
import { PortfolioDataProvider } from "@/contexts/PortfolioDataContext";
import { MotionProvider } from "@/components/Reveal";
import { getPortfolioData } from "@/lib/getPortfolioData";
import "./globals.css";

/** Initials on the accent colour, so the tab icon follows the admin-configured name. */
function initialsIcon(initials: string) {
  const text = initials.replace(/[^\p{L}\p{N}]/gu, "");
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#2563eb"/><text x="16" y="21.5" font-family="system-ui,sans-serif" font-size="15" font-weight="700" text-anchor="middle" fill="#fff">${text}</text></svg>`,
  )}`;
}

export async function generateMetadata(): Promise<Metadata> {
  const { meta, personal } = await getPortfolioData();
  return {
    title: meta.title,
    description: meta.description,
    keywords: meta.keywords,
    authors: [{ name: personal.name }],
    icons: { icon: initialsIcon(personal.initials) },
    openGraph: {
      title: meta.ogTitle,
      description: meta.ogDescription,
      type: "website",
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const data = await getPortfolioData();

  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/* FontShare: Clash Display (headings), Archivo (text), JetBrains Mono (labels, code).
            FontShare silently drops or swaps families for some combinations, so if you
            change these URLs, open them and check that every family is in the response. */}
        <link
          href="https://api.fontshare.com/v2/css?f[]=archivo@100,200,300,400,500,600,700,800,900&f[]=clash-display@200,300,400,500,600,700&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://api.fontshare.com/v2/css?f[]=jet-brains-mono@400,500&display=swap"
          rel="stylesheet"
        />
        {/* Sections fade in with JavaScript; without it they would stay invisible. */}
        <noscript>
          <style>{`[style*="opacity:0"] { opacity: 1 !important; transform: none !important; }`}</style>
        </noscript>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                var theme = '${data.theme.defaultMode}';
                try {
                  var saved = localStorage.getItem('portfolio-theme');
                  if (saved === 'light' || saved === 'dark') theme = saved;
                } catch (e) {}
                document.documentElement.classList.add(theme);
              })();
            `,
          }}
        />
      </head>
      <body className="antialiased">
        <ThemeProvider defaultMode={data.theme.defaultMode}>
          <PortfolioDataProvider data={data}>
            <MotionProvider>{children}</MotionProvider>
          </PortfolioDataProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
