import { NavLink, Outlet } from "react-router-dom";
import { Bike, History, House, UserRound } from "lucide-react";
import { useShift } from "@/features/shift/ShiftProvider";
import { cn } from "@/lib/utils";
import { InstallBanner } from "@/components/InstallBanner";

function Tab({ to, icon: Icon, label, dot }) {
  return (
    <NavLink
      to={to}
      end
      className={({ isActive }) =>
        cn(
          "relative flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors",
          isActive ? "text-primary" : "text-muted-foreground",
        )
      }
    >
      <span className="relative">
        <Icon className="size-6" />
        {dot && <span className="absolute -right-1 -top-1 size-2.5 rounded-full bg-primary ring-2 ring-card" />}
      </span>
      {label}
    </NavLink>
  );
}

export function AppShell() {
  const { active } = useShift();
  return (
    <div className="mx-auto min-h-dvh max-w-md bg-background">
      <InstallBanner />
      <main className="pb-nav">
        <Outlet />
      </main>
      <nav
        className="pb-safe fixed inset-x-0 bottom-0 z-20 mx-auto max-w-md border-t bg-card/95 backdrop-blur"
        aria-label="Main"
      >
        <div className="flex h-(--nav-h)">
          <Tab to="/" icon={House} label="Home" />
          <Tab to="/delivery" icon={Bike} label="Delivery" dot={Boolean(active)} />
          <Tab to="/profile" icon={UserRound} label="Profile" />
          <Tab to="/history" icon={History} label="History" />
        </div>
      </nav>
    </div>
  );
}
