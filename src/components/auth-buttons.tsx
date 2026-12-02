import { authConfigured } from "@/lib/github";
import { signIn, signOut } from "@/auth";

export function AuthButtons({ signedIn }: { signedIn: boolean }) {
  if (!authConfigured()) {
    return (
      <p className="text-sm text-[var(--muted)]">
        Set GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, and AUTH_SECRET.
      </p>
    );
  }

  if (signedIn) {
    return (
      <form
        action={async () => {
          "use server";
          await signOut({ redirectTo: "/app" });
        }}
      >
        <button
          type="submit"
          className="rounded-md border border-[var(--line)] px-3 py-1.5 text-sm"
        >
          Sign out
        </button>
      </form>
    );
  }

  return (
    <form
      action={async () => {
        "use server";
        await signIn("github", { redirectTo: "/app" });
      }}
    >
      <button
        type="submit"
        className="rounded-md bg-[var(--accent)] px-3 py-1.5 text-sm font-medium text-white"
      >
        Connect GitHub
      </button>
    </form>
  );
}
