"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { GITHUB_PROFILE_URL, LINKEDIN_PROFILE_URL } from "@/lib/site-links";

const links = [
  { href: "/work", label: "work" },
  { href: "/services", label: "services" },
  { href: "/experience", label: "experience" },
  { href: "/about", label: "about" },
  { href: "/contact", label: "contact" },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="site-header">
      <Link href="/" className="mark" aria-label="Saad home">
        S
      </Link>
      <nav className="nav-pills" aria-label="Primary">
        {links.map((link) => {
          const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <Link key={link.href} href={link.href} className={active ? "pill active" : "pill"}>
              {link.label}
            </Link>
          );
        })}
        <a className="pill" href={GITHUB_PROFILE_URL} target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
        <a className="pill" href={LINKEDIN_PROFILE_URL} target="_blank" rel="noopener noreferrer">
          LinkedIn
        </a>
        <Link className="pill solid" href="/contact">
          get in touch
        </Link>
      </nav>
    </header>
  );
}
