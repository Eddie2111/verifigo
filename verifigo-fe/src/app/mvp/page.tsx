import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Shield,
  FileSearch,
  Scale,
  History,
  Layers,
} from "lucide-react";

const MVP_PHASES = [
  {
    phase: "Phase 1 · Weeks 1-2",
    title: "Tenancy, RBAC & Isolation",
    status: "In MVP",
    items: [
      "Organization registration, multi-org memberships, and tenant switcher",
      "Admin, Accountant, and Auditor roles enforced on API endpoints",
      "PostgreSQL Row-Level Security with SET LOCAL tenant context",
    ],
  },
  {
    phase: "Phase 2 · Weeks 3-5",
    title: "Ingestion, Extraction & Review",
    status: "In MVP",
    items: [
      "PDF upload with S3-compatible object storage keys and metadata",
      "Async worker extraction with strict JSON schema & confidence flags",
      "Side-by-side manual correction UI before approval",
    ],
  },
  {
    phase: "Phase 3 · Weeks 6-8",
    title: "NZ GST Rules & Audit Ledger",
    status: "In MVP",
    items: [
      "Deterministic 15% NZ GST math, duplicate, and missing-field checks",
      "Approve/reject workflow with required override rationale",
      "Append-only audit trail + read-only auditor view + basic reconciliation",
    ],
  },
];

const DEFERRED_ITEMS = [
  {
    icon: Layers,
    feature: "Python FastAPI OCR sidecar",
    reason: "Start with a managed extraction call from the .NET worker; split later if volume warrants.",
  },
  {
    icon: Scale,
    feature: "Australian GST & AU rules",
    reason: "Lock v1 to NZ GST so tax effective dates and edge cases stay testable.",
  },
  {
    icon: FileSearch,
    feature: "Xero & MYOB connectors",
    reason: "Stabilize the internal ledger and reconciliation model before external sync.",
  },
  {
    icon: Shield,
    feature: "Terraform & multi-region cloud",
    reason: "Docker Compose + one CI/CD deploy pipeline is enough to prove the architecture.",
  },
];

const ACCEPTANCE_GATES = [
  "Two test tenants cannot read each other's invoices, extractions, or audit rows.",
  "A 15% GST mismatch or duplicate invoice is flagged before posting.",
  "Approving or overriding a flag writes an immutable audit event with actor and diff.",
  "Auditors can export a batch review summary without write/approval permissions.",
];

export default function MvpScopePage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border/60 bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Overview</span>
            </Link>
            <span className="text-border">/</span>
            <span className="text-sm font-semibold tracking-tight">MVP Scope</span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/workflow"
              className="inline-flex h-9 items-center justify-center rounded-md border border-input bg-background px-3.5 text-sm font-medium hover:bg-accent"
            >
              Workflow
            </Link>
            <Link
              href="/app/invoices"
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              <span>Queue</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-12 space-y-12">
        <section className="max-w-3xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Solo Cut · 6-12 Week Target
          </p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Verifigo MVP Scope & Release Gates
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">
            Scoped for one builder shipping a credible ANZ compliance monolith—proving tenant
            isolation, deterministic NZ GST checks, and append-only auditability before adding
            integrations.
          </p>
        </section>

        <section className="grid gap-5 lg:grid-cols-3">
          {MVP_PHASES.map((group) => (
            <div
              key={group.phase}
              className="flex flex-col rounded-xl border border-border bg-card p-6 text-card-foreground"
            >
              <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
                <span className="font-mono text-xs text-muted-foreground">{group.phase}</span>
                <span className="inline-flex items-center gap-1 rounded-md border border-border bg-muted px-2 py-0.5 text-xs font-medium">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {group.status}
                </span>
              </div>

              <h2 className="mt-4 text-lg font-semibold tracking-tight">{group.title}</h2>

              <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                {group.items.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground/70" />
                    <span className="text-foreground/90">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-border bg-card p-6 lg:col-span-7">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-muted-foreground" />
              <h2 className="text-lg font-semibold tracking-tight">MVP Acceptance Criteria</h2>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Demo-ready bar for New Zealand engineering and product reviewers.
            </p>

            <ul className="mt-5 space-y-3">
              {ACCEPTANCE_GATES.map((gate) => (
                <li
                  key={gate}
                  className="flex items-start gap-3 rounded-lg border border-border/70 bg-muted/30 p-3.5 text-sm"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-foreground" />
                  <span>{gate}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-border bg-card p-6 lg:col-span-5">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <h2 className="text-lg font-semibold tracking-tight">Deliberately Deferred</h2>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Post-MVP milestones so infrastructure doesn&apos;t stall v1.
            </p>

            <div className="mt-5 space-y-3">
              {DEFERRED_ITEMS.map(({ icon: Icon, feature, reason }) => (
                <div
                  key={feature}
                  className="rounded-lg border border-border/70 bg-muted/30 p-3.5"
                >
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                    <span>{feature}</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{reason}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
