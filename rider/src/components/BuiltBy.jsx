const DEVELOPER = { name: "Shaik Ashraf", linkedin: "https://www.linkedin.com/in/shaik-ashraf-09667528b/" };

/** Small developer credit for the signed-out screens. */
export function BuiltBy({ className = "" }) {
  return (
    <p className={`text-center text-xs text-muted-foreground ${className}`}>
      Built by{" "}
      <a
        href={DEVELOPER.linkedin}
        target="_blank"
        rel="noopener noreferrer"
        className="font-semibold text-foreground underline underline-offset-2 hover:text-primary"
      >
        {DEVELOPER.name}
      </a>
    </p>
  );
}
