import { Suspense } from "react";
import SigninForm from "@/components/auth/signin-form";

export default function SigninPage() {
  return (
    <main className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-zinc-950 px-5 py-12 text-white">
      <Suspense fallback={null}>
        <SigninForm />
      </Suspense>
    </main>
  );
}
