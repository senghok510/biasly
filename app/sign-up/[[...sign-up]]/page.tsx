import { SignUp } from "@clerk/nextjs";
import type { Metadata } from "next";
import { AuthPage } from "@/components/layout/auth-page";
import { authFormAppearance } from "@/lib/clerk-appearance";

export const metadata: Metadata = {
  title: "Sign up",
  robots: { index: false },
};

export default function SignUpPage() {
  return (
    <AuthPage>
      <SignUp appearance={authFormAppearance} />
    </AuthPage>
  );
}
