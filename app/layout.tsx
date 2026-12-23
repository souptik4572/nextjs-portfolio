import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { PortfolioDataProvider } from "@/contexts/PortfolioDataContext";
import { getPortfolioData } from "@/lib/getPortfolioData";
// Before globals.css, so that Tailwind's utilities can override the component classes.
import "./site.css";
import "./globals.css";

/** Loaded with its width axis, which the headings use. */
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/** Initials on the accent colour, so the tab icon follows the admin-configured name. */
function initialsIcon(initials: string) {
  const text = initials.replace(/[^\p{L}\p{N}]/gu, "");
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#2563eb"/><text x="16" y="21.5" font-family="system-ui,sans-serif" font-size="15" font-weight="700" text-anchor="middle" fill="#fff">${text}</text></svg>`,
  )}`;
}

export async function generateMetadata(): Promise<Metadata> {
  const { meta, personal } = await getPortfolioData();
  // Link previews need absolute addresses. Netlify provides the site's own.
  const address = process.env.URL || `https://${personal.domain}`;
  return {
    metadataBase: URL.canParse(address) ? new URL(address) : null,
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
    <html
      lang="en"
      className={archivo.variable}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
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
          <PortfolioDataProvider data={data}>{children}</PortfolioDataProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
