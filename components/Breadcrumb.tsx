import Link from "next/link";

/** "home / projects / ragfier", written like a path. */
export default function Breadcrumb({
  parents = [],
  current,
}: {
  parents?: { label: string; href: string }[];
  current: string;
}) {
  return (
    <nav data-quiet aria-label="Breadcrumb" className="font-mono text-[15px] font-medium">
      <ol className="flex flex-wrap gap-x-2">
        {[{ label: "home", href: "/" }, ...parents].map(({ label, href }) => (
          <li key={href} className="after:ml-2 after:content-['/']">
            <Link href={href} className="inline-block py-1">
              {label}
            </Link>
          </li>
        ))}
        <li aria-current="page" className="py-1">
          {current}
        </li>
      </ol>
    </nav>
  );
}
