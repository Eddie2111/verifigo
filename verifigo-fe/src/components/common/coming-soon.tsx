import Link from "next/link";
import { ArrowLeft, Construction, ShieldCheck } from "lucide-react";

export default function ComingSoonPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4 text-foreground sm:p-8">
      <main className="w-full max-w-xl rounded-2xl border-2 border-dashed border-border bg-card p-8 text-card-foreground shadow-sm sm:p-12">
        <div className="flex flex-col items-center text-center">
          <div className="flex items-center gap-2 rounded-full border border-border bg-muted/60 px-3 py-1 text-xs font-medium text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Verifigo</span>
          </div>

          <div className="mt-6 flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-muted">
            <Construction className="h-6 w-6 text-foreground" />
          </div>

          <h1 className="mt-5 text-2xl font-semibold tracking-tight sm:text-3xl">
            Coming soon
          </h1>

          <p className="mt-2.5 max-w-md text-sm leading-relaxed text-muted-foreground">
            This part of the Verifigo frontend is still being wired up to the
            ASP.NET Core API. Head back to the overview while this route is in
            progress.
          </p>

          <Link
            href="/"
            className="mt-8 inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
