import { BuiltBy } from "./BuiltBy";

/**
 * Signed-out screen shell, matching the rider app's login: red brand band with
 * the title, then a rounded sheet for the form. Full-bleed on phones, a centered
 * card on wider screens.
 */
export function AuthLayout({ title, subtitle, children, footer, wide = false }) {
  return (
    <div className="flex min-h-dvh flex-col bg-background sm:items-center sm:justify-center sm:p-6">
      <div
        className={`flex w-full flex-1 flex-col sm:flex-none sm:overflow-hidden sm:rounded-3xl sm:border sm:bg-card sm:shadow-xl ${
          wide ? "sm:max-w-xl" : "sm:max-w-md"
        }`}
      >
        <div className="bg-primary px-6 pt-10 pb-14 text-primary-foreground">
          <div className="flex items-center gap-2.5">
            <span className="flex size-10 items-center justify-center rounded-xl bg-white ring-2 ring-white/30">
              <img src="/favicon.svg" alt="" className="size-8" />
            </span>
            <span className="text-lg font-extrabold tracking-tight">Fatafat Restaurant</span>
          </div>
          <h1 className="mt-8 text-2xl font-extrabold leading-tight">{title}</h1>
          {subtitle && <p className="mt-1.5 text-sm text-white/80">{subtitle}</p>}
        </div>
        <div className="-mt-6 flex-1 rounded-t-3xl bg-background px-6 pt-6 pb-8 sm:bg-card">{children}</div>
        {footer && (
          <div className="bg-background px-6 pb-8 text-center text-sm text-muted-foreground sm:bg-card">{footer}</div>
        )}
      </div>
      <BuiltBy className="py-5 sm:pb-0" />
    </div>
  );
}
