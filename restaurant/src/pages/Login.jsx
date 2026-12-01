import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../api/auth";
import { listMyRestaurants } from "../api/restaurant";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthLayout } from "@/components/AuthLayout";

const Login = () => {
  const navigateTo = useNavigate();
  const { setSession } = useAuth();

  const [formInput, setFormInput] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await login(formInput);
      setSession(result.account);

      // Only an owner account can ever need onboarding, and only if they
      // haven't completed it yet. Staff (manager/staff/cashier) always go
      // straight to the dashboard for the restaurant they already belong to.
      const isOwner = result.account.roles?.includes("RESTAURANT");
      const restaurants = isOwner ? await listMyRestaurants() : [];
      navigateTo(isOwner && restaurants.length === 0 ? "/onboarding" : "/dashboard");
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to manage your restaurant."
      footer={
        <>
          New to Fatafat?{" "}
          <Link to="/signup" className="font-semibold text-primary hover:underline">
            Register your restaurant
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="grid gap-4" noValidate>
        <div className="grid gap-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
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
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link to="/forgot-password" className="text-xs font-semibold text-primary hover:underline">
              Forgot password?
            </Link>
          </div>
          <Input
            id="password"
            value={formInput.password}
            onChange={(e) => setFormInput({ ...formInput, password: e.target.value })}
            type="password"
            autoComplete="current-password"
            className="h-12"
            required
          />
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}

        <Button type="submit" size="lg" disabled={!formInput.email || !formInput.password || loading}>
          {loading ? "Signing in…" : "Sign in"}
        </Button>
      </form>
    </AuthLayout>
  );
};

export default Login;