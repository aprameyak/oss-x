import Link from "next/link";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader({
  here,
}: {
  here: "home" | "triage" | "setup";
}) {
  return (
    <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-6 py-4">
      <nav className="flex items-center gap-4 text-sm">
        <Link href="/" className="font-medium">
          oss-x
        </Link>
        <Link
          href="/app"
          className={
            here === "triage" ? "text-[var(--fg)]" : "text-[var(--muted)]"
          }
        >
          Triage
        </Link>
        <Link
          href="/setup"
          className={
            here === "setup" ? "text-[var(--fg)]" : "text-[var(--muted)]"
          }
        >
          Setup
        </Link>
      </nav>
      <ThemeToggle />
    </header>
  );
}
