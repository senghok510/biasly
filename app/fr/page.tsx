import type { Metadata } from "next";
import { HomePage } from "@/components/news/home-page";
import { getText } from "@/lib/i18n";

const text = getText("fr");

export const metadata: Metadata = {
  title: text.homePage.title,
  description: text.siteDescription,
  alternates: { languages: { en: "/", fr: "/fr" } },
};

export default function FrenchHomePage() {
  return <HomePage language="fr" />;
}
