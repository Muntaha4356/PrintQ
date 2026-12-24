import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function GlobalNotFound() {
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-6 text-center">
      <p className="text-sm font-medium text-primary">404</p>
      <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-foreground">
        Page not found
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        That page doesn&apos;t exist in PrintQ. Head back to the home page or your dashboard.
      </p>
      <Link href="/" className={buttonVariants({ className: "mt-6" })}>
        Back to home
      </Link>
    </div>
  );
}
