import Link from "next/link";
import { LINKEDIN_URL } from "@/lib/config";
import { getContactEmail, hasResume } from "@/lib/site";

export function SiteHeader() {
  const email = getContactEmail();
  return (
    <header className="site-header">
      <Link href="/" className="home-link">
        Crystal Li
      </Link>
      <nav aria-label="Contact and about">
        {email && <a href={`mailto:${email}`}>Email</a>}
        <a href={LINKEDIN_URL}>LinkedIn</a>
        {hasResume() && (
          <a href="/resume.pdf" download>
            Resume
          </a>
        )}
        <Link href="/about-this-site">How this works</Link>
      </nav>
    </header>
  );
}
