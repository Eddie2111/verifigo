"use client"

import { useRouter } from "next/navigation"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation } from "@tanstack/react-query"
import * as z from "zod"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

const loginSchema = z.object({
  email: z.string().trim().min(1, "Email is required.").email("Invalid email address."),
  password: z.string().min(1, "Password is required."),
  tenantId: z.string().uuid("Invalid tenant ID.").optional().or(z.literal("")),
})

type LoginFormValues = z.infer<typeof loginSchema>

interface LoginRequest {
  email: string
  password: string
  tenantId?: string | null
}

interface UserSummary {
  id: string
  email: string
  isVerified: boolean
  status: string
}

interface MembershipSummary {
  tenantId: string
  tenantName: string
  country: string
  tenantStatus: string
  role: string
  membershipStatus: string
}

interface AuthSessionResponse {
  accessToken: string
  refreshToken: string
  expiresAt: string
  user: UserSummary
  activeTenantId: string | null
  role: string | null
  membershipStatus: string | null
  permissions: string[]
  memberships: MembershipSummary[]
}

async function loginRequest(payload: LoginRequest): Promise<AuthSessionResponse> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error("Invalid email or password.")
    }
    const data = await res.json().catch(() => null)
    throw new Error(data?.error ?? data?.Error ?? "Failed to sign in.")
  }

  return res.json()
}

export default function LoginPage() {
  const router = useRouter()

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      tenantId: "",
    },
  })

  const mutation = useMutation({
    mutationFn: loginRequest,
    onSuccess: (data) => {
      if (typeof window !== "undefined") {
        sessionStorage.setItem("accessToken", data.accessToken)
      }
      router.push("/dashboard")
    },
  })

  function onSubmit(data: LoginFormValues) {
    mutation.mutate({
      email: data.email.trim().toLowerCase(),
      password: data.password,
      tenantId: data.tenantId ? data.tenantId : null,
    })
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-950 px-4 text-zinc-100">
      <div className="w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-900/60 p-8 backdrop-blur-md">
        <div className="mb-6 space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-white">Sign in</h1>
          <p className="text-sm text-zinc-400">Enter your credentials to access your workspace.</p>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FieldGroup>
            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="login-email" className="text-zinc-300">
                    Email
                  </FieldLabel>
                  <Input
                    {...field}
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@company.co.nz"
                    aria-invalid={fieldState.invalid}
                    className="border-zinc-800 bg-zinc-950 text-zinc-100 placeholder:text-zinc-500"
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="login-password" className="text-zinc-300">
                    Password
                  </FieldLabel>
                  <Input
                    {...field}
                    id="login-password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="••••••••"
                    aria-invalid={fieldState.invalid}
                    className="border-zinc-800 bg-zinc-950 text-zinc-100 placeholder:text-zinc-500"
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </FieldGroup>

          {mutation.isError && (
            <p className="text-sm text-red-400" role="alert">
              {mutation.error.message}
            </p>
          )}

          <Button
            type="submit"
            disabled={mutation.isPending}
            className="w-full bg-emerald-600 text-white hover:bg-emerald-500"
          >
            {mutation.isPending ? "Signing in..." : "Sign in"}
          </Button>
        </form>
      </div>
    </main>
  )
}
