"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "@/lib/auth-client";

/**
 * Admin login — minimal, centered, no site chrome (§27.5). Wired to Better Auth's
 * email/password sign-in. The full admin shell + redirect guard land in Phase 1.
 */
export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } = await signIn.email({ email, password });
    setLoading(false);
    if (error) {
      setError(error.message ?? "Invalid credentials.");
      return;
    }
    router.push("/admin");
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-md">
      <div className="w-full max-w-[24rem] rounded-lg border border-border bg-card p-xl shadow-lift">
        <h1 className="mb-lg text-center font-display text-heading-2 text-foreground">
          Portfolio CMS
        </h1>

        <form onSubmit={onSubmit} className="flex flex-col gap-md">
          <label className="flex flex-col gap-xxs text-body-sm text-muted">
            Email
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-xs border border-border bg-card px-sm py-sm text-body-sm text-foreground outline-hidden focus:border-primary"
            />
          </label>

          <label className="flex flex-col gap-xxs text-body-sm text-muted">
            Password
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-xs border border-border bg-card px-sm py-sm text-body-sm text-foreground outline-hidden focus:border-primary"
            />
          </label>

          {error && <p className="text-body-sm text-accent-orange">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="mt-xs h-11 rounded-md bg-primary font-sans text-button text-white transition-colors hover:bg-primary-active disabled:opacity-60"
          >
            {loading ? "Signing in…" : "Log In"}
          </button>
        </form>
      </div>
    </main>
  );
}
