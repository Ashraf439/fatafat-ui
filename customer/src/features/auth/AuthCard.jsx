/**
 * Card shell shared by every auth screen, matching the rider app's login:
 * red brand band with the title, then a rounded sheet for the form.
 */
export function AuthCard({ title, description, children, footer, wide = false }) {
  return (
    <div className="flex justify-center py-6 sm:py-12">
      <div className={wide ? "w-full max-w-xl" : "w-full max-w-md"}>
        <div className="overflow-hidden rounded-3xl border bg-card shadow-md">
          <div className="bg-primary px-6 pt-8 pb-14 text-primary-foreground sm:px-8">
            <div className="flex items-center gap-2.5">
              <span className="flex size-10 items-center justify-center rounded-xl bg-white ring-2 ring-white/30">
                <img src="/favicon.svg" alt="" className="size-8" />
              </span>
              <span className="text-lg font-extrabold tracking-tight">Fatafat</span>
            </div>
            <h1 className="mt-8 text-2xl font-extrabold leading-tight">{title}</h1>
            {description && <p className="mt-1.5 text-sm text-white/80">{description}</p>}
          </div>
          <div className="-mt-6 rounded-t-3xl bg-card px-6 pt-6 pb-8 sm:px-8">{children}</div>
        </div>
        {footer && <div className="mt-5 text-center text-sm text-muted-foreground">{footer}</div>}
      </div>
    </div>
  );
}
