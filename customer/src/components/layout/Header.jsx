import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Heart, LogOut, MapPin, Receipt, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CartButton } from "@/features/cart/CartButton";
import { useAuth } from "@/features/auth/useAuth";
import { useCities } from "@/features/restaurants/queries";
import { ALL_CITIES, getSavedCity, setSavedCity } from "@/lib/cityPref";

function LocationPicker() {
  const cities = useCities();
  const navigate = useNavigate();
  const location = useLocation();
  const [city, setCity] = useState(getSavedCity);

  useEffect(() => {
    if (location.pathname !== "/") return;
    const urlCity = new URLSearchParams(location.search).get("city") || "";
    setCity((prev) => (urlCity !== prev ? urlCity : prev));
  }, [location.pathname, location.search]);

  const handleChange = (value) => {
    const next = value === ALL_CITIES ? "" : value;
    setCity(next);
    setSavedCity(next);
    navigate(
      { pathname: "/", search: next ? `?city=${next}` : "" },
      { replace: location.pathname === "/" },
    );
  };

  return (
    <Select value={city || ALL_CITIES} onValueChange={handleChange}>
      <SelectTrigger
        aria-label="Delivery city"
        className="h-9 w-auto min-w-0 gap-1.5 border-0 bg-transparent px-2 font-semibold shadow-none hover:bg-accent"
      >
        <MapPin className="size-4 shrink-0 text-primary" />
        <SelectValue placeholder="All cities" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL_CITIES}>All cities</SelectItem>
        {(cities.data ?? []).map((c) => (
          <SelectItem key={c} value={c.toLowerCase()}>
            {c}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function Logo({ compact = false }) {
  return (
    <Link
      to="/"
      className="flex items-center gap-2 font-extrabold tracking-tight"
    >
      <img src="/favicon.svg" alt="" width="40" height="40" className="size-10 shrink-0" />
      <span className={compact ? "hidden text-xl min-[400px]:inline" : "text-xl"}>
        Fata<span className="text-primary">fat</span>
      </span>
    </Link>
  );
}

export function Header() {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-(--header-h) max-w-6xl items-center justify-between gap-3 px-4">
        <div className="flex min-w-0 items-center gap-1 sm:gap-4">
          <Logo compact />
          <div className="hidden h-6 w-px bg-border min-[400px]:block" />
          <LocationPicker />
          {isAuthenticated && (
            <nav className="hidden items-center gap-1 md:flex"></nav>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <CartButton />
          {isLoading ? (
            <div className="size-10" />
          ) : isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="max-w-40 gap-2"
                  aria-label="Account menu"
                >
                  <UserRound />
                  <span className="hidden truncate sm:inline">
                    {user.name?.split(" ")[0] ?? "Account"}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={() => navigate("/account/profile")}>
                  <UserRound /> My Profile
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => navigate("/orders")}>
                  <Receipt /> My orders
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => navigate("/wishlist")}>
                  <Heart /> Wishlist
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => navigate("/account/addresses")}
                >
                  <MapPin /> Saved addresses
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onSelect={handleLogout}>
                  <LogOut /> Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              {/* Phones get "Log in" (the login page links to sign up); wider screens get both. */}
              <Button variant="ghost" asChild className="hidden sm:inline-flex">
                <Link to="/login">Log in</Link>
              </Button>
              <Button asChild className="sm:hidden">
                <Link to="/login">Log in</Link>
              </Button>
              <Button asChild className="hidden sm:inline-flex">
                <Link to="/register">Sign up</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
