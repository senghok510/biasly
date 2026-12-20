import type { Metadata } from "next";
import { HomePage } from "@/components/news/home-page";

export const metadata: Metadata = {
  alternates: { languages: { en: "/", fr: "/fr" } },
};

export default function EnglishHomePage() {
  return <HomePage language="en" />;
}
