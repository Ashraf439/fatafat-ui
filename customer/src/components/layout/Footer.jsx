import { Logo } from "./Header";
import { DEVELOPER, HIRE_ME_URL } from "@/lib/developer";

export function Footer() {
  return (
    <footer className="mt-16 border-t bg-secondary/50">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center">
        <Logo />
        <p className="text-sm text-muted-foreground">
          Hot food, fast. © {new Date().getFullYear()} Fatafat · Built by{" "}
          <a
            href={DEVELOPER.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-foreground underline underline-offset-2 hover:text-primary"
          >
            {DEVELOPER.name}
          </a>{" "}
          ·{" "}
          <a href={HIRE_ME_URL} className="font-semibold text-primary hover:underline">
            Hire me ↗
          </a>
        </p>
      </div>
    </footer>
  );
}
