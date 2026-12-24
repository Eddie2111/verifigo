import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Upload,
  ScanText,
  Calculator,
  UserCheck,
  BookCheck,
  ShieldAlert,
  Database,
  FileCheck2,
} from "lucide-react";

const STAGES = [
  {
    id: "ingest",
    phase: "Stage 01 · RBAC & Storage",
    title: "Tenant-Scoped PDF Upload",
    owner: "Next.js + ASP.NET Core",
    icon: Upload,
    summary:
      "Accountants upload supplier PDFs into an isolated organization workspace with object-storage keys and role checks.",
    contract: "POST /api/tenants/{tenantId}/documents -> 202 Accepted",
    checks: [
      "Verify Admin or Accountant membership before issuing upload URL.",
      "Store raw PDF in S3-compatible object storage; keep metadata in PostgreSQL.",
      "Write initial DocumentUploaded event to append-only audit log.",
    ],
  },
  {
    id: "extract",
    phase: "Stage 02 · Async Worker",
    title: "Structured Extraction & Schema Gate",
    owner: ".NET Worker + Extraction API",
    icon: ScanText,
    summary:
      "Background jobs pull invoice fields, supplier info, currency, and confidence scores without blocking UI requests.",
    contract: "ExtractionResult { subtotal, gstAmount, total, confidence }",
    checks: [
      "Reject malformed payloads against strict JSON schema before persistence.",
      "Record extraction version so reprocessing never overwrites history.",
      "Flag low-confidence fields for mandatory human review.",
    ],
  },
  {
    id: "compliance",
    phase: "Stage 03 · Deterministic C#",
    title: "NZ GST & Duplicate Engine",
    owner: "Compliance Module",
    icon: Calculator,
    summary:
      "Independent C# rules validate 15% NZ GST math, duplicates, and required fields—no LLM tax rulings.",
    contract: "ComplianceReport { passed, severity, ruleCodes[] }",
    checks: [
      "Recompute expected GST and tolerance variance from line items/totals.",
      "Detect duplicate supplier + invoice number + date collisions per tenant.",
      "Surface missing NZBN/reference fields as explicit review blockers.",
    ],
  },
  {
    id: "review",
    phase: "Stage 04 · Human-in-the-Loop",
    title: "Accountant Review & Correction",
    owner: "Review Queue UI",
    icon: UserCheck,
    summary:
      "Flagged invoices sit side-by-side with the PDF preview so accountants can correct values or reject.",
    contract: "POST /api/invoices/{id}/decisions { action, reason }",
    checks: [
      "Require explicit rationale when overriding a failed compliance rule.",
      "Preserve before/after diff in the audit payload.",
      "Block downstream ledger posting while status is Flagged.",
    ],
  },
  {
    id: "reconcile",
    phase: "Stage 05 · Ledger & Audit",
    title: "Reconciliation & Auditor Export",
    owner: "PostgreSQL RLS + Audit Module",
    icon: BookCheck,
    summary:
      "Approved invoices match ledger transactions while auditors inspect immutable lineage under read-only RBAC.",
    contract: "SET LOCAL app.current_tenant_id = '{tenantId}'",
    checks: [
      "Enforce transaction-local RLS on every pooled DB connection.",
      "Keep AuditEvents append-only—no UPDATE or DELETE paths.",
      "Export verifiable batch packs without exposing other tenants.",
    ],
  },
];

const INVARIANTS = [
  {
    icon: Database,
    label: "Tenant Isolation",
    value: "SET LOCAL RLS + membership checks on every query.",
  },
  {
    icon: ShieldAlert,
    label: "No LLM Tax Rulings",
    value: "AI extracts; C# computes NZ GST and flags anomalies.",
  },
  {
    icon: FileCheck2,
    label: "Retention Over Deletion",
    value: "Archive documents and append audit records instead of hard deletes.",
  },
];

export default function WorkflowPage() {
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
            <span className="text-sm font-semibold tracking-tight">Workflow</span>
          </div>

          <Link
            href="/app/invoices"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <span>Open queue</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-12">
        <section className="max-w-3xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Compliance Pipeline · MVP Blueprint
          </p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            How an invoice moves from upload to audit sign-off
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">
            Every stage below maps to a concrete boundary in the modular monolith so extraction
            latency, human corrections, and NZ GST rules stay auditable.
          </p>
        </section>

        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          {INVARIANTS.map(({ icon: Icon, label, value }) => (
            <div
              key={label}
              className="rounded-lg border border-border bg-card p-4 text-card-foreground"
            >
              <div className="flex items-center gap-2 text-sm font-medium">
                <Icon className="h-4 w-4 text-muted-foreground" />
                <span>{label}</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{value}</p>
            </div>
          ))}
        </section>

        <section className="mt-10 space-y-4">
          {STAGES.map((stage, index) => {
            const Icon = stage.icon;
            return (
              <article
                key={stage.id}
                className="rounded-xl border border-border bg-card p-6 text-card-foreground"
              >
                <div className="flex flex-col justify-between gap-3 border-b border-border pb-4 md:flex-row md:items-center">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-border bg-muted">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-mono text-xs text-muted-foreground">
                        {index + 1}. {stage.phase}
                      </p>
                      <h2 className="text-lg font-semibold tracking-tight">{stage.title}</h2>
                    </div>
                  </div>
                  <span className="w-fit rounded-md border border-border bg-muted/60 px-2.5 py-1 font-mono text-xs text-muted-foreground">
                    {stage.owner}
                  </span>
                </div>

                <div className="mt-4 grid gap-5 lg:grid-cols-12">
                  <div className="space-y-3 lg:col-span-7">
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {stage.summary}
                    </p>
                    <ul className="space-y-1.5 text-sm text-foreground/90">
                      {stage.checks.map((check) => (
                        <li key={check} className="flex items-start gap-2">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground/60" />
                          <span>{check}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="lg:col-span-5">
                    <div className="rounded-lg border border-border bg-muted/40 p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Boundary Contract
                      </p>
                      <code className="mt-2 block break-all font-mono text-xs text-foreground">
                        {stage.contract}
                      </code>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        <section className="mt-10 flex flex-col items-start justify-between gap-4 rounded-xl border border-border bg-muted/40 px-6 py-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold">Ready to wire the first vertical slice?</h2>
            <p className="text-sm text-muted-foreground">
              Start with Stage 01 + Stage 03 on a single tenant before adding reconciliation exports.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Link
              href="/register"
              className="inline-flex h-9 items-center justify-center rounded-md border border-input bg-background px-4 text-sm font-medium hover:bg-accent"
            >
              Create org
            </Link>
            <Link
              href="/app/invoices"
              className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Review queue
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
