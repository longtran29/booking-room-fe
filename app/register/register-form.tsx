"use client";

import { AuthForm } from "../components/authForm";
import { useRegister } from "@/lib/hooks/use-auth";

export default function RegisterForm() {
  const register = useRegister();

  const handleRegister = (values: {
    email: string;
    password: string;
    confirm_password: string;
  }) => {
    register.mutate(values);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-neutral-950">
      <AuthForm
        onSubmit={handleRegister}
        buttonText="Create Account"
        showConfirm
        isSubmitting={register.isPending}
      />
    </div>
  );
}
