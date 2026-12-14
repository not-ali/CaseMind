import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import SigninForm from "@/components/auth/signin-form";

export const metadata = {
  title: "Sign In | CaseMind",
};

export default function SigninPage() {
  return (
    <AuthShell
      eyebrow="Secure terminal /// Login"
      title="Access the archive"
      subtitle="Welcome back, detective. Sign in to continue your investigations."
    >
      <Suspense fallback={null}>
        <SigninForm />
      </Suspense>
    </AuthShell>
  );
}
