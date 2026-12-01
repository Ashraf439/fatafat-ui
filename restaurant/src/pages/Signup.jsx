import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { registerRestaurant, resendVerification, login } from "../api/auth";
import { IconMail } from "../components/StatusScreen";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthLayout } from "@/components/AuthLayout";

const Signup = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setSession } = useAuth();

  const [formInput, setFormInput] = useState({ email: "", password: "" });
  const [mode, setMode] = useState("register");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const verified = searchParams.get("verified");
    if (verified === "true") {
      setMode("login");
    } else if (verified === "false") {
      setMode("verify-failed");
      setError(searchParams.get("error") || "Verification link is invalid or expired.");
    }
  }, [searchParams]);

  async function handleRegister() {
    setError("");
    setLoading(true);
    try {
      await registerRestaurant(formInput);
      setMode("awaiting-verification");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin() {
    setError("");
    setLoading(true);
    try {
      const result = await login(formInput);
      setSession(result);
      navigate("/onboarding");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setError("");
    setNotice("");
    setLoading(true);
    try {
      await resendVerification(formInput.email);
      setNotice("If that email is registered, a new verification link is on its way.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    if (mode === "register") handleRegister();
    if (mode === "login") handleLogin();
  };

  const errorBox = error && (
    <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
      {error}
    </p>
  );
  const noticeBox = notice && (
    <p role="status" className="rounded-lg bg-green-100 px-3 py-2 text-sm font-medium text-green-800">
      {notice}
    </p>
  );
  const backToSignIn = (
    <Link to="/login" className="font-semibold text-primary hover:underline">
      Back to sign in
    </Link>
  );

  if (mode === "awaiting-verification") {
    return (
      <AuthLayout title="Check your email" subtitle="One more step to activate your account." footer={backToSignIn}>
        <div className="grid gap-4">
          <div className="flex items-start gap-3 rounded-xl bg-accent px-4 py-3 text-sm text-accent-foreground">
            <IconMail />
            <p>
              We've sent a verification link to <strong>{formInput.email || "your email"}</strong>. Click it to
              activate your account.
            </p>
          </div>
          {errorBox}
          {noticeBox}
          <Button size="lg" variant="outline" onClick={handleResend} disabled={loading}>
            {loading ? "Sending…" : "Resend link"}
          </Button>
        </div>
      </AuthLayout>
    );
  }

  if (mode === "verify-failed") {
    return (
      <AuthLayout
        title="Verification failed"
        subtitle="That link is invalid or expired. Enter your email to get a new one."
        footer={backToSignIn}
      >
        <form onSubmit={(e) => e.preventDefault()} className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="resend-email">Email</Label>
            <Input
              id="resend-email"
              value={formInput.email}
              onChange={(e) => setFormInput({ ...formInput, email: e.target.value })}
              type="email"
              autoComplete="email"
              inputMode="email"
              className="h-12"
            />
          </div>
          {errorBox}
          {noticeBox}
          <Button size="lg" onClick={handleResend} disabled={!formInput.email || loading}>
            {loading ? "Sending…" : "Resend verification link"}
          </Button>
        </form>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title={mode === "login" ? "Email verified" : "Register your restaurant"}
      subtitle={
        mode === "login" ? "Sign in to continue onboarding." : "Create your account to start onboarding."
      }
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-primary hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="grid gap-4" noValidate>
        <div className="grid gap-1.5">
          <Label htmlFor="signup-email">Email</Label>
          <Input
            id="signup-email"
            value={formInput.email}
            onChange={(e) => setFormInput({ ...formInput, email: e.target.value })}
            type="email"
            autoComplete="email"
            inputMode="email"
            className="h-12"
            required
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="signup-password">Password</Label>
          <Input
            id="signup-password"
            value={formInput.password}
            onChange={(e) => setFormInput({ ...formInput, password: e.target.value })}
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            className="h-12"
            required
          />
        </div>

        {errorBox}

        <Button type="submit" size="lg" disabled={!formInput.email || !formInput.password || loading}>
          {mode === "login" ? (loading ? "Signing in…" : "Sign in") : loading ? "Signing up…" : "Sign up"}
        </Button>
      </form>
    </AuthLayout>
  );
};

export default Signup;
