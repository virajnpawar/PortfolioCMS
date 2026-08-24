"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
      <Card className="w-full max-w-[24rem] shadow-lift">
        <CardHeader>
          <CardTitle className="text-center text-xl font-semibold tracking-tight">
            Portfolio CMS
          </CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={onSubmit} className="flex flex-col gap-md">
            <Label className="flex-col items-start gap-xxs font-normal text-muted-foreground">
              Email
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </Label>

            <Label className="flex-col items-start gap-xxs font-normal text-muted-foreground">
              Password
              <Input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </Label>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <Button type="submit" disabled={loading} className="mt-xs h-11">
              {loading ? "Signing in…" : "Log In"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
