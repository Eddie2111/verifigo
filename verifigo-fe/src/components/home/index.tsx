import Link from "next/link";
import {
  ShieldCheck,
  FileSpreadsheet,
  Lock,
  ClipboardCheck,
  ArrowRight,
  Building2,
  Scale,
} from "lucide-react";

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Multi-Tenant Ingestion",
    detail: "Upload PDF invoices per client organization with isolated storage keys and RBAC.",
  },
  {
    step: "02",
    title: "Structured Extraction",
    detail: "Async worker extracts totals, supplier details, and confidence scores for human review.",
  },
  {
    step: "03",
    title: "Deterministic NZ GST Engine",
    detail: "Independent 15% GST, duplicate, and completeness checks in C#—never LLM tax rulings.",
  },
  {
    step: "04",
    title: "Append-Only Audit Trail",
    detail: "Immutable approval history, reconciliation status, and read-only auditor exports.",
  },
];

const CAPABILITIES = [
  {
    icon: Lock,
    title: "Tenant-Isolated PostgreSQL",
    description:
      "Transaction-local RLS context (`SET LOCAL`) and separate memberships so accounting clients never cross paths.",
  },
  {
    icon: Scale,
    title: "Rules Over Model Guesswork",
    description:
      "AI assists extraction; ASP.NET Core enforces NZ GST math, duplicates, and approval gates.",
  },
  {
    icon: ClipboardCheck,
    title: "Auditor-Ready Lineage",
    description:
      "Append-only audit events link source PDFs, reviewer corrections, and ledger reconciliation.",
  },
  {
    icon: FileSpreadsheet,
    title: "Modular Monolith Core",
    description:
      "Clean module boundaries across Identity, Tenants, Documents, Compliance, and Audit.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <main>
        <section className="border-b border-border/60">
          <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 lg:grid-cols-12 lg:items-center">
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/60 px-3 py-1 text-xs font-medium text-muted-foreground">
                <Building2 className="h-3.5 w-3.5" />
                <span>New Zealand GST & Multi-Tenant Compliance</span>
              </div>

              <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
                Deterministic invoice compliance for multi-client accounting teams.
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Verifigo pairs asynchronous document extraction with strict ASP.NET Core rule
                validation, PostgreSQL Row-Level Security, and append-only audit trails—built for
                accountants and auditors who cannot trust black-box AI rulings.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/app/invoices"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                >
                  Open compliance queue
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="#workflow"
                  className="inline-flex h-10 items-center justify-center rounded-md border border-input bg-background px-5 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
                >
                  Inspect pipeline
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-sm">
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Sample Tenant Batch
                    </p>
                    <p className="text-sm font-semibold">Client Org · NZD Ledger</p>
                  </div>
                  <span className="rounded-md border border-border bg-muted px-2 py-0.5 font-mono text-xs">
                    RLS: ACTIVE
                  </span>
                </div>

                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <dt className="text-muted-foreground">Invoices ingested</dt>
                    <dd className="font-mono font-medium">100 PDFs</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-muted-foreground">15% GST math checks</dt>
                    <dd className="font-mono font-medium">94 passed · 6 flagged</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-muted-foreground">Duplicate / missing fields</dt>
                    <dd className="font-mono font-medium">2 held for review</dd>
                  </div>
                  <div className="flex items-center justify-between border-t border-border pt-3">
                    <dt className="text-muted-foreground">Audit ledger mode</dt>
                    <dd className="font-mono text-xs font-medium">APPEND-ONLY</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </section>

        <section id="workflow" className="border-b border-border/60 py-16">
          <div className="mx-auto max-w-6xl px-6">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                End-to-End Pipeline
              </p>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                From raw PDF to defensible sign-off
              </h2>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {WORKFLOW_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-lg border border-border bg-card p-5 text-card-foreground"
                >
                  <span className="font-mono text-xs text-muted-foreground">{item.step}</span>
                  <h3 className="mt-2 text-base font-semibold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="architecture" className="border-b border-border/60 py-16">
          <div className="mx-auto max-w-6xl px-6">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                System Guarantees
              </p>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Built as a modular monolith, not distributed theater
              </h2>
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              {CAPABILITIES.map(({ icon: Icon, title, description }) => (
                <div
                  key={title}
                  className="rounded-lg border border-border bg-card p-6 text-card-foreground"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-muted">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="scope" className="py-16">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 rounded-xl border border-border bg-muted/40 px-8 py-10 md:flex-row md:items-center">
            <div className="space-y-1.5">
              <h2 className="text-xl font-semibold tracking-tight">
                Focused on MVP reliability before expansion
              </h2>
              <p className="max-w-xl text-sm text-muted-foreground">
                v1 locks to NZ GST validation, human-in-the-loop review, and RBAC isolation—keeping
                AU GST, Xero/MYOB sync, and Python OCR sidecars cleanly deferred.
              </p>
            </div>
            <Link
              href="/register"
              className="inline-flex h-10 shrink-0 items-center justify-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Create organization
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/60 py-8 text-sm text-muted-foreground">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 px-6 sm:flex-row">
          <span>Verifigo · Next.js, ASP.NET Core & PostgreSQL</span>
          <span>Tenant-isolated compliance workspace</span>
        </div>
      </footer>
    </div>
  );
}
