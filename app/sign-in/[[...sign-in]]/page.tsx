import { SignIn } from "@clerk/nextjs";
import type { Metadata } from "next";
import { AuthPage } from "@/components/layout/auth-page";
import { authFormAppearance } from "@/lib/clerk-appearance";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false },
};

export default function SignInPage() {
  return (
    <AuthPage>
      <SignIn appearance={authFormAppearance} />
    </AuthPage>
  );
}
