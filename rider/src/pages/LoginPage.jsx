import { useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/FormField";
import { AuthLayout } from "@/components/AuthLayout";
import { useAuth } from "@/features/auth/AuthProvider";
import { authApi } from "@/api/rider";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);

  const verified = params.get("verified") === "true";

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setNeedsVerification(false);
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate(location.state?.from ?? "/", { replace: true });
    } catch (err) {
      setError(err.message);
      setNeedsVerification(/verify your email/i.test(err.message));
    } finally {
      setSubmitting(false);
    }
  };

  const resend = async () => {
    try {
      const res = await authApi.resendVerification(email.trim());
      toast.success(res?.message ?? "Verification email sent.");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to start taking deliveries."
      footer={
        <>
          New to Fatafat?{" "}
          <Link to="/register" className="font-semibold text-primary">
            Become a delivery partner
          </Link>
        </>
      }
    >
      {verified && (
        <p className="mb-4 rounded-lg bg-green-100 px-3 py-2 text-sm font-medium text-green-800">
          Email verified. Sign in to check your application.
        </p>
      )}
      <form onSubmit={onSubmit} className="grid gap-4" noValidate>
        <FormField
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="h-12"
          required
        />
        <FormField
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="h-12"
          required
        />
        {error && (
          <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-destructive" role="alert">
            {error}
            {needsVerification && email && (
              <button type="button" onClick={resend} className="ml-1 font-semibold underline">
                Resend link
              </button>
            )}
          </div>
        )}
        <Button type="submit" size="lg" disabled={submitting || !email || !password}>
          {submitting ? "Signing in…" : "Sign in"}
        </Button>
      </form>
    </AuthLayout>
  );
}
