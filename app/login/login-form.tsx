"use client";

import { AuthForm } from "../components/authForm";
import { useLogin } from "@/lib/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export const LoginForm = () => {
  const login = useLogin();
  const router = useRouter();

  const handleLogin = (values: { email: string; password: string }) => {
    login.mutate(values);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-neutral-950">
      <div className="space-y-4">
        <AuthForm
          onSubmit={handleLogin}
          buttonText="Access Account"
          showConfirm={false}
          isSubmitting={login.isPending}
        />
        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-2">
            Do not have an account?
          </p>
          <Button
            variant="outline"
            onClick={() => router.push("/register")}
            className="w-full max-w-md"
          >
            Create Account
          </Button>
        </div>
      </div>
    </div>
  );
};
