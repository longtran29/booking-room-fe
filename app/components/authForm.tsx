"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AlertCircle } from "lucide-react";

// ----------------------
// Validation Schema
// ----------------------
const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirm_password: z.string().optional(),
});

const registerSchema = z
  .object({
    email: z.string().email("Please enter a valid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirm_password: z.string().min(8, "Confirm password must be at least 8 characters"),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

type AuthFormData = z.infer<typeof registerSchema>;

// ----------------------
// Component Props
// ----------------------
type AuthFormProps = {
  onSubmit?: (values: AuthFormData) => void | Promise<void>;
  buttonText?: string;
  className?: string;
  showConfirm?: boolean; // toggle for login vs register
  isSubmitting?: boolean;
};

// ----------------------
// Auth Form Component
// ----------------------
export function AuthForm({
  onSubmit,
  buttonText = "Submit",
  className = "",
  showConfirm = true,
  isSubmitting = false,
}: AuthFormProps) {
  const {
    handleSubmit,
    setValue,
    clearErrors,
    watch,
    formState: { errors },
  } = useForm<AuthFormData>({
    resolver: zodResolver(showConfirm ? registerSchema : loginSchema),
    defaultValues: { email: "", password: "", confirm_password: "" },
  });

  const handleChange =
    (field: keyof AuthFormData) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setValue(field, value);
      clearErrors(field);
    };

  const handleFormSubmit = handleSubmit((values) => {
    console.log("Form submitted with values:", values);
    onSubmit?.(values);
  });

  return (
    <form
      onSubmit={handleFormSubmit}
      className={`max-w-md w-full p-6 space-y-4 border rounded-2xl shadow bg-white dark:bg-neutral-900 ${className}`}
    >
      <h2 className="text-center text-2xl font-semibold">Welcome</h2>

      {/* Email */}
      <div>
        <Input
          placeholder="Email Address"
          value={watch("email")}
          onChange={handleChange("email")}
        />
        {errors.email && (
          <p className="flex items-center gap-1 text-xs text-red-500 mt-1">
            <AlertCircle className="h-3 w-3" />
            {errors.email.message}
          </p>
        )}
      </div>

      {/* Password */}
      <div>
        <Input
          type="password"
          placeholder="Password"
          value={watch("password")}
          onChange={handleChange("password")}
        />
        {errors.password && (
          <p className="flex items-center gap-1 text-xs text-red-500 mt-1">
            <AlertCircle className="h-3 w-3" />
            {errors.password.message}
          </p>
        )}
      </div>

      {/* Confirm Password (Optional for Login) */}
      {showConfirm && (
        <div>
          <Input
            type="password"
            placeholder="Confirm Password"
            value={watch("confirm_password")}
            onChange={handleChange("confirm_password")}
          />
          {errors.confirm_password && (
            <p className="flex items-center gap-1 text-xs text-red-500 mt-1">
              <AlertCircle className="h-3 w-3" />
              {errors.confirm_password.message}
            </p>
          )}
        </div>
      )}

      {/* Submit Button */}
      <Button type="submit" disabled={isSubmitting} className="w-full rounded-3xl h-10">
        {isSubmitting ? "Loading..." : buttonText}
      </Button>
    </form>
  );
}
