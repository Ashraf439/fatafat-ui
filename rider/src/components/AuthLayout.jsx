import { BuiltBy } from "./BuiltBy";

/** Full-height mobile layout for the signed-out screens. */
export function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="pt-safe pb-safe mx-auto flex min-h-dvh max-w-md flex-col bg-background">
      <div className="bg-primary px-6 pt-10 pb-14 text-primary-foreground">
        <div className="flex items-center gap-2.5">
          <img src="/icon-192.png" alt="" className="size-10 rounded-xl ring-2 ring-white/30" />
          <span className="text-lg font-extrabold tracking-tight">Fatafat Rider</span>
        </div>
        <h1 className="mt-8 text-2xl font-extrabold leading-tight">{title}</h1>
        {subtitle && <p className="mt-1.5 text-sm text-white/80">{subtitle}</p>}
      </div>
      <div className="-mt-6 flex-1 rounded-t-3xl bg-background px-6 pt-6 pb-8">{children}</div>
      {footer && <div className="px-6 pb-8 text-center text-sm text-muted-foreground">{footer}</div>}
      <BuiltBy className="pb-6" />
    </div>
  );
}
