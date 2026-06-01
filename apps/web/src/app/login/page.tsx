"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Label, Tabs, TabsContent, TabsList, TabsTrigger } from "@kinweave/ui";
import { GitBranch } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useMutation } from "urql";
import { z } from "zod";
import { LOGIN_MUTATION, REGISTER_MUTATION } from "@/lib/graphql";
import { useAuthStore } from "@/stores/auth-store";

const authSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "Use at least 8 characters")
});

type AuthValues = z.infer<typeof authSchema>;

interface AuthResponse {
  login?: {
    token: string;
    user: {
      id: string;
      email: string;
    };
  };
  register?: {
    token: string;
    user: {
      id: string;
      email: string;
    };
  };
}

function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);
  const nextPath = useMemo(() => {
    if (typeof window === "undefined") {
      return "/dashboard";
    }

    return new URLSearchParams(window.location.search).get("next") ?? "/dashboard";
  }, []);
  const [, login] = useMutation<AuthResponse, { input: AuthValues }>(LOGIN_MUTATION);
  const [, registerAccount] = useMutation<AuthResponse, { input: AuthValues }>(REGISTER_MUTATION);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<AuthValues>({
    resolver: zodResolver(authSchema),
    defaultValues: {
      email: mode === "login" ? "demo@kinweave.local" : "",
      password: mode === "login" ? "kinweave123" : ""
    }
  });

  const onSubmit = async (values: AuthValues) => {
    setError(null);
    const result = mode === "login" ? await login({ input: values }) : await registerAccount({ input: values });
    if (result.error) {
      setError(result.error.message);
      return;
    }

    const payload = mode === "login" ? result.data?.login : result.data?.register;
    if (payload) {
      setSession(payload.token, payload.user);
      router.replace(nextPath);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor={`${mode}-email`}>Email</Label>
        <Input id={`${mode}-email`} type="email" autoComplete="email" {...register("email")} />
        {errors.email ? <p className="text-xs text-destructive">{errors.email.message}</p> : null}
      </div>
      <div className="space-y-2">
        <Label htmlFor={`${mode}-password`}>Password</Label>
        <Input id={`${mode}-password`} type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} {...register("password")} />
        {errors.password ? <p className="text-xs text-destructive">{errors.password.message}</p> : null}
      </div>
      {error ? <p className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{error}</p> : null}
      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Working..." : mode === "login" ? "Sign in" : "Create account"}
      </Button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <main className="grid min-h-screen grid-cols-1 bg-background lg:grid-cols-[1fr_520px]">
      <section className="graph-grid hidden bg-[#171412] p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-emerald-500 text-black shadow-glow">
            <GitBranch className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold">KinWeave</p>
            <p className="text-sm text-white/60">Collaborative relationship graphs</p>
          </div>
        </div>
        <div className="max-w-xl">
          <p className="text-sm uppercase tracking-[0.24em] text-emerald-300">Graph-first genealogy</p>
          <h1 className="mt-4 text-5xl font-semibold tracking-normal">Explore family structure as a living network.</h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-white/68">
            Build shared person records, connect relationships, and move through the graph with a clean, focused workspace.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-3 text-sm text-white/70">
          <div className="rounded-lg border border-white/10 bg-white/5 p-4">People</div>
          <div className="rounded-lg border border-white/10 bg-white/5 p-4">Relationships</div>
          <div className="rounded-lg border border-white/10 bg-white/5 p-4">Graph view</div>
        </div>
      </section>
      <section className="flex items-center justify-center p-6">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Welcome to KinWeave</CardTitle>
            <CardDescription>Use the seeded demo account or create a new collaborator account.</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="login">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="register">Register</TabsTrigger>
              </TabsList>
              <TabsContent value="login">
                <AuthForm mode="login" />
              </TabsContent>
              <TabsContent value="register">
                <AuthForm mode="register" />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
