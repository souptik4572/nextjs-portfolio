import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumb from "@/components/Breadcrumb";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import SiteShell from "@/components/SiteShell";

export const metadata: Metadata = { title: "Page not found" };

/** Also reached from old case study links: their address follows the project's title. */
export default function NotFound() {
  return (
    <SiteShell>
      <Navbar />
      <main className="wrap min-h-[80vh] pb-section pt-[clamp(48px,7vw,88px)]">
        <Breadcrumb current="404" />
        <h1 className="display enter mt-6 text-[clamp(44px,8vw,96px)] leading-none tracking-[-0.045em] [font-stretch:116%]">
          Page not found
        </h1>
        <p data-quiet className="enter mt-5 text-lg">
          There is nothing at this address. It may have been renamed or removed.
        </p>
        <div className="mt-8 flex flex-wrap gap-3 text-[17px]">
          <Link href="/" className="btn btn-fill">
            Go to the home page
          </Link>
          <Link href="/projects" className="btn btn-outline">
            See all projects
          </Link>
        </div>
      </main>
      <Footer />
    </SiteShell>
  );
}
