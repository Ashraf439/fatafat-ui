import { Link } from "react-router-dom";

export function Brand({ to = "/home", label = "Fatafat home" }) {
  return (
    <Link to={to} aria-label={label} className="flex shrink-0 items-center gap-2.5 rounded-lg">
      <img src="/favicon.svg" alt="" width="40" height="40" className="size-10 shrink-0" />
      <div className="hidden leading-tight sm:block">
        <div className="text-base font-extrabold tracking-tight">
          Fata<span className="text-primary">fat</span>
        </div>
        <div className="text-[11px] font-medium text-muted-foreground">Restaurant</div>
      </div>
    </Link>
  );
}
