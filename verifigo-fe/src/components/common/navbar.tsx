import { ShieldCheck } from "lucide-react";
import Link from "next/link";

export default function Navbar() {
  return (
          <header className="border-b border-border/60 bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
            <span className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-muted">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <span>Verifigo</span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <Link href="/workflow" className="hover:text-foreground">
              Workflow
            </Link>
            <Link href="/architecture" className="hover:text-foreground">
              Architecture
            </Link>
            <Link href="/mvp" className="hover:text-foreground">
              MVP Scope
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/auth/login"
              className="inline-flex h-9 items-center justify-center rounded-md px-3.5 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Start workspace
            </Link>
          </div>
        </div>
      </header>
  )
}