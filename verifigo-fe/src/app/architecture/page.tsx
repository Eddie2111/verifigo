import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Layers,
  Server,
  Database,
  HardDrive,
  Cpu,
  ShieldCheck,
  Terminal,
  GitBranch,
} from "lucide-react";

const MODULES = [
  {
    name: "Identity & Tenants",
    boundary: "Modules/Identity + Modules/Tenants",
    responsibility: "Users, multi-org memberships, RBAC (Admin, Accountant, Auditor), active tenant context.",
  },
  {
    name: "Documents",
    boundary: "Modules/Documents",
    responsibility: "PDF ingestion, object-storage keys, metadata, retention archiving (no hard deletes).",
  },
  {
    name: "Invoices & Extraction",
    boundary: "Modules/Invoices",
    responsibility: "Versioned extraction payloads, schema gates, confidence flags, human-in-the-loop edits.",
  },
  {
    name: "Compliance",
    boundary: "Modules/Compliance",
    responsibility: "Deterministic 15% NZ GST validation, duplicate detection, missing-field blockers.",
  },
  {
    name: "Reconciliation & Audit",
    boundary: "Modules/Reconciliation + Modules/Audit",
    responsibility: "Ledger matching, approval decisions, append-only immutable audit events.",
  },
];

const STACK_NODES = [
  {
    icon: Layers,
    tier: "Frontend",
    tech: "Next.js App Router + TypeScript",
    note: "TanStack Query keyed by tenantId, shadcn tokens, Tailwind CSS. No tRPC or business logic in Route Handlers.",
  },
  {
    icon: Server,
    tier: "Modular Monolith API",
    tech: "ASP.NET Core + EF Core",
    note: "Owns auth, RBAC, compliance rules, approvals, and background worker orchestration.",
  },
  {
    icon: Database,
    tier: "Relational & RLS Store",
    tech: "PostgreSQL",
    note: "Transaction-local SET LOCAL tenant isolation on pooled connections; append-only audit tables.",
  },
  {
    icon: HardDrive,
    tier: "Binary Vault",
    tech: "S3-Compatible Object Storage",
    note: "Stores raw PDFs and versioned artifacts; PostgreSQL holds metadata and storage keys only.",
  },
  {
    icon: Cpu,
    tier: "Async Extraction",
    tech: ".NET Worker + Extraction API",
    note: "Processes OCR/JSON extraction out-of-band; Python FastAPI sidecar deferred until volume requires.",
  },
  {
    icon: GitBranch,
    tier: "Delivery",
    tech: "Docker Compose + GitHub Actions",
    note: "Single-repo local dev first; Terraform and multi-region rollout stay post-MVP.",
  },
];

const TREE_SNIPPET = `verifigo/
├── apps/
│   ├── web/                 # Next.js App Router + shadcn/ui
│   └── api/                 # ASP.NET Core modular monolith
│       └── Modules/
│           ├── Identity/
│           ├── Tenants/
│           ├── Documents/
│           ├── Invoices/
│           ├── Compliance/
│           ├── Reconciliation/
│           └── Audit/
├── workers/
│   └── processing-worker/   # Async extraction & job runner
├── database/
│   └── migrations/          # Schema + RLS policies
└── infrastructure/
    └── docker/`;

export default function ArchitecturePage() {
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
            <span className="text-sm font-semibold tracking-tight">Architecture</span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/workflow"
              className="inline-flex h-9 items-center justify-center rounded-md border border-input bg-background px-3.5 text-sm font-medium hover:bg-accent"
            >
              Workflow
            </Link>
            <Link
              href="/mvp"
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              <span>MVP Scope</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-12 px-6 py-12">
        <section className="max-w-3xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            System Design · Solo Modular Monolith
          </p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Verifigo Technical Architecture
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">
            Clear module boundaries inside ASP.NET Core, strict tenant isolation in PostgreSQL, and
            asynchronous extraction—without premature microservices or LLM-driven tax rulings.
          </p>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {STACK_NODES.map(({ icon: Icon, tier, tech, note }) => (
            <div
              key={tier}
              className="rounded-xl border border-border bg-card p-5 text-card-foreground"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-muted">
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-medium text-muted-foreground">{tier}</p>
                  <h2 className="text-sm font-semibold">{tech}</h2>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{note}</p>
            </div>
          ))}
        </section>

        <section className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-border bg-card p-6 lg:col-span-7">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-muted-foreground" />
              <h2 className="text-lg font-semibold tracking-tight">Monolith Module Boundaries</h2>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Organized by domain capability so modules can evolve cleanly before any service split.
            </p>

            <div className="mt-5 divide-y divide-border rounded-lg border border-border">
              {MODULES.map((mod) => (
                <div key={mod.name} className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold">{mod.name}</h3>
                    <code className="rounded bg-muted px-2 py-0.5 font-mono text-xs text-muted-foreground">
                      {mod.boundary}
                    </code>
                  </div>
                  <p className="mt-1.5 text-sm text-muted-foreground">{mod.responsibility}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-6 lg:col-span-5">
            <div className="flex items-center gap-2">
              <Terminal className="h-4 w-4 text-muted-foreground" />
              <h2 className="text-lg font-semibold tracking-tight">Repository Layout</h2>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Solo-friendly monorepo layout matching the current API and Next.js split.
            </p>

            <pre className="mt-5 overflow-x-auto rounded-lg border border-border bg-muted/50 p-4 font-mono text-xs leading-relaxed text-foreground">
              {TREE_SNIPPET}
            </pre>
          </div>
        </section>
      </main>
    </div>
  );
}
