import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/* Small Fatafat-themed building blocks for the admin pages (same tokens as the other apps). */

const BUTTON = {
  base: "inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-4 text-sm font-semibold transition-all outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
  primary: "bg-primary text-primary-foreground hover:bg-primary/90",
  outline: "border border-input bg-card text-foreground hover:bg-muted",
  ghost: "text-foreground hover:bg-muted",
};

export function Button({ variant = "primary", className = "", ...props }) {
  return <button type="button" className={`${BUTTON.base} ${BUTTON[variant]} ${className}`} {...props} />;
}

export function Spinner({ className = "size-4" }) {
  return <span className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${className}`} />;
}

export function Loading({ label }) {
  return (
    <div className="flex min-h-[50vh] items-center justify-center gap-3 text-sm font-medium text-muted-foreground">
      <Spinner className="size-5 text-primary" />
      {label}
    </div>
  );
}

const BADGE = {
  success: "bg-green-100 text-green-800",
  warning: "bg-amber-100 text-amber-800",
  destructive: "bg-red-100 text-red-800",
  info: "bg-accent text-accent-foreground",
  muted: "bg-muted text-muted-foreground",
};

export function Badge({ tone = "muted", children }) {
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${BADGE[tone]}`}>
      {children}
    </span>
  );
}

/** Top bar + page heading shared by every signed-in admin screen. */
export function PageShell({ eyebrow, title, actions, children }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { signOut } = useAuth();

  const navItem = (to, label) => (
    <button
      type="button"
      onClick={() => navigate(to)}
      className={`whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-semibold transition-colors sm:px-3 ${
        pathname === to ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b bg-card/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
          <Link to="/admin-dashboard" aria-label="Fatafat admin home" className="flex items-center gap-2.5 rounded-lg">
            <img src="/favicon.svg" alt="" width="40" height="40" className="size-10 shrink-0" />
            <div className="hidden leading-tight sm:block">
              <div className="text-base font-extrabold tracking-tight">
                Fata<span className="text-primary">fat</span>
              </div>
              <div className="text-[11px] font-medium text-muted-foreground">Admin</div>
            </div>
          </Link>
          <nav className="ml-auto flex items-center gap-0.5 sm:gap-1">
            {navItem("/admin-dashboard", "Dashboard")}
            {navItem("/profile", "Profile")}
            <button
              type="button"
              onClick={signOut}
              className="whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-muted sm:px-3"
            >
              Log out
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl p-4 sm:p-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            {eyebrow && <p className="text-xs font-semibold uppercase tracking-wider text-primary">{eyebrow}</p>}
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
          </div>
          {actions && <div className="flex gap-2">{actions}</div>}
        </div>
        {children}
      </main>
    </div>
  );
}

/** Pill-style segmented filter. `options` is [{ key, label }]. */
export function Tabs({ options, value, onChange, className = "" }) {
  return (
    <div className={`no-scrollbar flex gap-2 overflow-x-auto ${className}`}>
      {options.map((o) => (
        <button
          key={o.key}
          type="button"
          onClick={() => onChange(o.key)}
          className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
            o.key === value
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-card text-foreground hover:bg-muted"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function ErrorBanner({ children }) {
  if (!children) return null;
  return (
    <div role="alert" className="mb-5 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-destructive">
      {children}
    </div>
  );
}

export function EmptyState({ title = "Nothing here yet", children }) {
  return (
    <div className="rounded-2xl border border-dashed bg-card px-5 py-16 text-center">
      <p className="text-lg font-bold">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{children}</p>
    </div>
  );
}

export function InfoRow({ label, children }) {
  return (
    <div className="flex justify-between gap-3 border-b pb-2 text-sm last:border-b-0 last:pb-0">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span className="min-w-0 wrap-anywhere text-right font-medium">{children}</span>
    </div>
  );
}

/**
 * Card for one application awaiting review. Approve/Reject buttons render only
 * when `onApprove` is passed (i.e. the item is still pending).
 */
export function ReviewCard({ title, badge, rows, rejectionReason, processing, onApprove, onReject }) {
  return (
    <div className="flex flex-col rounded-2xl border bg-card p-4 shadow-sm sm:p-5 transition-shadow hover:shadow-md">
      <div className="mb-4 flex items-start justify-between gap-3">
        <h2 className="min-w-0 break-words text-lg font-bold leading-tight">{title}</h2>
        {badge}
      </div>

      <div className="grid gap-2">{rows}</div>

      {rejectionReason && (
        <div className="mt-4 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-900">
          <div className="mb-0.5 text-xs font-semibold uppercase tracking-wider text-red-700">Rejection reason</div>
          {rejectionReason}
        </div>
      )}

      {onApprove && (
        <div className="mt-auto flex gap-2 pt-5">
          <Button className="flex-1" onClick={onApprove} disabled={processing}>
            {processing ? (
              <>
                <Spinner className="size-3.5" /> Processing
              </>
            ) : (
              "Approve"
            )}
          </Button>
          <Button variant="outline" className="flex-1" onClick={onReject} disabled={processing}>
            Reject
          </Button>
        </div>
      )}
    </div>
  );
}

/** Modal asking for the (required) rejection reason. */
export function RejectDialog({ name, audience, placeholder, value, onChange, onCancel, onConfirm, submitting, confirmLabel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4" onClick={onCancel}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reject-title"
        className="w-full max-w-md rounded-2xl border bg-card p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="reject-title" className="text-lg font-bold">
          Reject {name}?
        </h2>
        <p className="mt-1 mb-4 text-sm text-muted-foreground">The {audience} will see this reason and can reapply.</p>
        <textarea
          autoFocus
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={4}
          placeholder={placeholder}
          className="block w-full rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-[3px] focus:ring-ring/20"
        />
        <div className="mt-4 flex gap-2">
          <Button variant="outline" className="flex-1" onClick={onCancel}>
            Cancel
          </Button>
          <Button className="flex-1" onClick={onConfirm} disabled={!value.trim() || submitting}>
            {submitting ? "Rejecting…" : confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
