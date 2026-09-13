import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { SiteFooter, SiteHeader } from "@/components/cpnk/site-chrome";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Staff Sign In — CPNK 360°" },
      {
        name: "description",
        content: "Secure sign in for Chemistry Point NK staff to manage the CPNK 360° system.",
      },
      { property: "og:title", content: "Staff Sign In — CPNK 360°" },
      { property: "og:description", content: "Secure CPNK 360° staff access." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/admin", replace: true });
    });
  }, [navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Signed in");
        navigate({ to: "/admin", replace: true });
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin + "/admin" },
        });
        if (error) throw error;
        if (data.session) {
          toast.success("Account created");
          navigate({ to: "/admin", replace: true });
        } else {
          toast.success("Check your email to confirm your CPNK staff account.");
        }
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sign in failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader right={<span className="text-muted-foreground">Staff</span>} />
      <main className="flex flex-1 items-center justify-center px-5 py-16 sm:px-8">
        <div className="surface w-full max-w-md p-8 sm:p-10">
          <p className="eyebrow">CPNK 360°</p>
          <h1 className="font-display mt-3 text-3xl sm:text-4xl">Staff sign in</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Only authorised Chemistry Point NK staff can manage student records.
          </p>

          <form className="mt-8 grid gap-4" onSubmit={submit}>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@chemistrypointnk.in"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button type="submit" disabled={busy} className="h-11">
              {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
            </Button>
          </form>

          <Button
            variant="outline"
            className="mt-3 h-11 w-full"
            onClick={() =>
              void lovable.auth.signInWithOAuth("google", {
                redirect_uri: window.location.origin,
              })
            }
          >
            Continue with Google
          </Button>

          <button
            className="mt-6 w-full text-xs tracking-[0.14em] text-muted-foreground uppercase transition-colors hover:text-foreground"
            onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
          >
            {mode === "signin" ? "Create a staff account" : "I already have an account"}
          </button>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
