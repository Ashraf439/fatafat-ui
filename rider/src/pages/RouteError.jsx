import { useRouteError } from "react-router-dom";
import { Button } from "@/components/ui/button";

export function RouteError() {
  const error = useRouteError();
  return (
    <div className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <h1 className="text-xl font-extrabold">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error?.message ?? "Unexpected error."}</p>
        <Button className="mt-6" onClick={() => window.location.assign("/")}>
          Reload app
        </Button>
      </div>
    </div>
  );
}
