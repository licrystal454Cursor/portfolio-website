import Link from "next/link";
import { LINKEDIN_URL } from "@/lib/config";
import { getContactEmail, hasResume } from "@/lib/site";

export function Footer() {
  const email = getContactEmail();
  return (
    <footer className="sticky bottom-0 flex flex-wrap gap-x-6 gap-y-2 border-t border-rule bg-page py-4 font-sans text-sm">
      {email && (
        <a href={`mailto:${email}`} className="link">
          {email}
        </a>
      )}
      <a href={LINKEDIN_URL} className="link">
        LinkedIn
      </a>
      {hasResume() && (
        <a href="/resume.pdf" download className="link">
          Download resume
        </a>
      )}
      <Link href="/about-this-site" className="link">
        How this site works
      </Link>
    </footer>
  );
}
