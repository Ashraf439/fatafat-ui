import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login, logout } from "../api/auth";
import { isAdmin, useAuth } from "../context/AuthContext";
import { AuthLayout } from "../components/AuthLayout";

const inputClass =
  "block h-12 w-full rounded-xl border border-input bg-white px-3.5 text-foreground outline-none transition focus:border-ring focus:ring-4 focus:ring-ring/15";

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
      const { account } = await login(formInput);
      if (!isAdmin(account)) {
        // Login succeeded and set cookies, but this portal is admin-only: undo the session.
        await logout().catch(() => {});
        throw new Error("This account doesn't have admin access.");
      }
      setSession(account);
      navigateTo("/admin-dashboard", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to review restaurants and riders."
      footer="Restricted access — admin credentials only."
    >
      <form onSubmit={handleSubmit} className="grid gap-4" noValidate>
        <div className="grid gap-1.5">
          <label htmlFor="email" className="text-sm font-semibold">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={formInput.email}
            onChange={(e) => setFormInput({ ...formInput, email: e.target.value })}
            className={inputClass}
            required
          />
        </div>
        <div className="grid gap-1.5">
          <label htmlFor="password" className="text-sm font-semibold">
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={formInput.password}
            onChange={(e) => setFormInput({ ...formInput, password: e.target.value })}
            className={inputClass}
            required
          />
        </div>

        {error && (
          <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-destructive" role="alert">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={!formInput.email || !formInput.password || loading}
          className="h-12 w-full cursor-pointer rounded-xl bg-primary font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </AuthLayout>
  );
};

export default Login;
