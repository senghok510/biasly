import {
  Bell,
  Bookmark,
  Calendar,
  ChartNoAxesCombined,
  CircleCheck,
  Clock,
  Ellipsis,
  ExternalLink,
  Info,
  Menu,
  Search,
  Settings2,
  Share,
  Tag,
  User,
} from "lucide-react";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { ArticleCard } from "@/components/news/article-card";
import { BiasMeter } from "@/components/news/bias-meter";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Design System",
  robots: { index: false },
};

const colorGroups = [
  {
    name: "Primary",
    colors: [
      { name: "Text primary", hex: "#0D0D0F", swatch: "bg-ink" },
      { name: "Text secondary", hex: "#6B7280", swatch: "bg-muted" },
      { name: "Surface", hex: "#F6F6F6", swatch: "bg-surface" },
    ],
  },
  {
    name: "Semantic",
    colors: [
      { name: "Left bias", hex: "#B42318", swatch: "bg-bias-left" },
      { name: "Center", hex: "#E5E7EB", swatch: "bg-bias-center" },
      { name: "Right bias", hex: "#1D4ED8", swatch: "bg-bias-right" },
    ],
  },
  {
    name: "Neutrals",
    colors: [
      { name: "BG primary", hex: "#FFFFFF", swatch: "bg-raised" },
      { name: "BG secondary", hex: "#F0F0F0", swatch: "bg-subtle" },
      { name: "Border", hex: "#E5E7EB", swatch: "bg-line" },
      { name: "Divider", hex: "#E5E7EB", swatch: "bg-divider" },
    ],
  },
];

const typeStyles = [
  { name: "H1", use: "Page / Screen Title", size: "32px", weight: "Bold", lineHeight: "1.2", sample: "text-h1" },
  { name: "H2", use: "Section Title", size: "24px", weight: "SemiBold", lineHeight: "1.3", sample: "text-h2" },
  { name: "H3", use: "Card / Module Title", size: "20px", weight: "SemiBold", lineHeight: "1.3", sample: "text-h3" },
  { name: "H4", use: "Subheading", size: "16px", weight: "Medium", lineHeight: "1.4", sample: "text-h4" },
  { name: "Body Large", use: "Important content", size: "16px", weight: "Regular", lineHeight: "1.6", sample: "text-body-lg font-normal" },
  { name: "Body Medium", use: "Body text", size: "14px", weight: "Regular", lineHeight: "1.6", sample: "text-body font-normal" },
  { name: "Body Small", use: "Supporting text", size: "13px", weight: "Regular", lineHeight: "1.6", sample: "text-body-sm font-normal" },
  { name: "Caption", use: "Labels, meta text", size: "11px", weight: "Regular", lineHeight: "1.4", sample: "text-caption font-normal" },
];

const icons = [
  Menu, Search, Bookmark, Clock, Info,
  Share, ExternalLink, Calendar, ChartNoAxesCombined, Tag,
  User, Bell, Settings2, CircleCheck, Ellipsis,
];

const spacing = [4, 8, 16, 24, 32, 40, 64];

const gridSpecs = [
  ["Container", "1280px"],
  ["Columns", "12"],
  ["Gutter", "24px"],
  ["Margin", "24px"],
];

const shadows = [
  { name: "Small", value: "0px 1px 2px rgba(0,0,0,0.05)", sample: "shadow-sm" },
  { name: "Medium", value: "0px 4px 12px rgba(0,0,0,0.08)", sample: "shadow-md" },
  { name: "Large", value: "0px 12px 24px rgba(0,0,0,0.12)", sample: "shadow-lg" },
];

const radii = [
  { name: "Small", value: "4px", sample: "rounded-sm" },
  { name: "Medium", value: "8px", sample: "rounded-md" },
  { name: "Large", value: "12px", sample: "rounded-lg" },
  { name: "Full", value: "9999px", sample: "rounded-full" },
];

function Panel({
  title,
  note,
  className,
  children,
}: {
  title: string;
  note?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={cn("min-w-0 rounded-md border border-line p-4 sm:p-5", className)}
    >
      <h2 className="mb-4 border-b border-divider pb-3 text-body-sm font-bold uppercase">
        {title}
        {note && <span className="ml-2 font-normal normal-case">({note})</span>}
      </h2>
      {children}
    </section>
  );
}

function BrandPanel() {
  return (
    <Panel title="Brand">
      <div className="flex flex-col items-center py-2 text-center">
        <Logo className="text-[60px]" />
        <p className="mt-4 text-body text-muted">
          Balanced news coverage,
          <br />
          powered by AI.
        </p>
      </div>
    </Panel>
  );
}

function ColorsPanel() {
  return (
    <Panel title="Colors" className="flex-1">
      <div className="space-y-6">
        {colorGroups.map((group) => (
          <div key={group.name}>
            <h3 className="mb-3 text-caption font-semibold uppercase">
              {group.name}
            </h3>
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {group.colors.map((color) => (
                <li key={color.name} className="text-caption">
                  <div
                    className={cn(
                      "mb-2 h-12 w-16 rounded-sm border border-line",
                      color.swatch,
                    )}
                  />
                  <p className="text-muted uppercase">{color.name}</p>
                  <p>{color.hex}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function TypographyPanel() {
  return (
    <Panel title="Typography">
      <div className="grid gap-6 min-[1440px]:grid-cols-[150px_minmax(0,1fr)]">
        <div>
          <p className="text-caption uppercase">Font family</p>
          <p className="mt-2 text-h1">Poppins</p>
          <p className="mt-2 text-caption text-muted">
            Poppins is a modern geometric sans-serif typeface that ensures
            clarity and excellent readability.
          </p>
        </div>
        <table className="w-full text-left text-caption">
          <thead className="uppercase">
            <tr>
              <th className="pb-2 font-medium">Style</th>
              <th className="hidden pb-2 font-medium sm:table-cell">Use</th>
              <th className="pb-2 font-medium">Size</th>
              <th className="pb-2 font-medium">Weight</th>
              <th className="pb-2 font-medium">Line height</th>
            </tr>
          </thead>
          <tbody>
            {typeStyles.map((style) => (
              <tr key={style.name}>
                <th
                  scope="row"
                  className={cn("py-1 pr-2 whitespace-nowrap", style.sample)}
                >
                  {style.name}
                </th>
                <td className="hidden pr-2 text-muted sm:table-cell">
                  {style.use}
                </td>
                <td className="pr-2 font-medium">{style.size}</td>
                <td className="pr-2">{style.weight}</td>
                <td>{style.lineHeight}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

function ButtonStates() {
  const size = "w-full px-1";

  return (
    <table className="w-full table-fixed text-center text-caption">
      <thead className="text-muted">
        <tr>
          <th className="w-16 sm:w-20">
            <span className="sr-only">Variant</span>
          </th>
          {["Default", "Hover", "Outline", "Disabled"].map((state) => (
            <th key={state} className="pb-1 font-normal">
              {state}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="[&_td]:p-1 [&_th]:text-left [&_th]:font-medium">
        <tr>
          <th scope="row">Primary</th>
          <td><Button className={size}>Button</Button></td>
          <td><Button className={cn(size, "bg-ink-hover")}>Button</Button></td>
          <td><Button variant="outline" className={size}>Button</Button></td>
          <td><Button disabled className={size}>Button</Button></td>
        </tr>
        <tr>
          <th scope="row">Secondary</th>
          <td><Button variant="secondary" className={size}>Button</Button></td>
          <td><Button variant="secondary" className={cn(size, "bg-subtle")}>Button</Button></td>
          <td><Button variant="outline" className={size}>Button</Button></td>
          <td><Button variant="secondary" disabled className={size}>Button</Button></td>
        </tr>
        <tr>
          <th scope="row">Text</th>
          <td><Button variant="text" className={size}>Button</Button></td>
          <td><Button variant="text" className={cn(size, "text-bias-right")}>Button</Button></td>
          <td>—</td>
          <td>—</td>
        </tr>
      </tbody>
    </table>
  );
}

function UiElementsPanel() {
  const heading = "mb-3 text-caption font-medium uppercase";

  return (
    <Panel title="UI elements">
      <div className="space-y-6">
        <div>
          <h3 className={heading}>Buttons</h3>
          <ButtonStates />
        </div>
        <div>
          <h3 className={heading}>Chip / Category</h3>
          <div className="flex flex-wrap gap-2">
            {["World Cup", "IPL", "Business & Markets", "More"].map((label) => (
              <Chip key={label}>{label}</Chip>
            ))}
          </div>
        </div>
        <div>
          <h3 className={heading}>Bias meter</h3>
          <BiasMeter language="en" left={25} center={50} right={25} showScale />
        </div>
      </div>
    </Panel>
  );
}

function IconsPanel() {
  return (
    <Panel title="Icons">
      <div className="grid grid-cols-5 justify-items-center gap-y-8 py-3">
        {icons.map((Icon, index) => (
          <Icon key={index} />
        ))}
      </div>
      <p className="mt-6 text-body-sm text-muted">
        Line style • 2px stroke • Rounded caps
      </p>
    </Panel>
  );
}

function CardPanel() {
  return (
    <Panel title="Card example">
      <ArticleCard
        language="en"
        category="Politics"
        location="Sample City"
        title="City Council Sends Revised Transit Plan Back for Review"
        description="The proposal includes stricter spending limits and enhanced reporting measures."
        source="Example Source"
        image={{
          src: "/design-system/article-placeholder.svg",
          alt: "Illustrated city skyline",
        }}
        publishedAt="2026-06-01T10:00:00Z"
        publishedLabel="2h ago"
        readingMinutes={12}
        sentiment="neutral"
        framing={{
          label: "center",
          left: 25,
          center: 50,
          right: 25,
          confidence: 0.82,
        }}
      />
    </Panel>
  );
}

function SpacingPanel() {
  return (
    <Panel title="Spacing system" note="4px base unit">
      <ul className="flex flex-wrap items-end justify-between gap-3">
        {spacing.map((size) => (
          <li
            key={size}
            className="flex flex-col items-center gap-2 text-caption"
          >
            <div
              className="bg-bias-right/25"
              style={{ width: size, height: size }}
            />
            {size}px
          </li>
        ))}
      </ul>
      <p className="mt-8 text-body-sm text-muted">
        Consistent spacing scale based on 4px base unit
      </p>
    </Panel>
  );
}

function GridPanel() {
  return (
    <Panel title="Grid system">
      <div className="flex gap-6">
        <div
          aria-hidden="true"
          className="grid min-h-36 flex-1 grid-cols-12 gap-1.5 border border-line px-1.5"
        >
          {Array.from({ length: 12 }, (_, index) => (
            <div key={index} className="bg-bias-right/15" />
          ))}
        </div>
        <dl className="space-y-2 text-caption">
          {gridSpecs.map(([name, value]) => (
            <div key={name}>
              <dt className="font-medium">{name}</dt>
              <dd className="text-muted">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Panel>
  );
}

function ShadowsPanel() {
  return (
    <Panel title="Shadows">
      <ul className="space-y-4">
        {shadows.map((shadow) => (
          <li key={shadow.name} className="flex items-center gap-4 text-caption">
            <div
              className={cn("size-10 shrink-0 rounded-sm bg-raised", shadow.sample)}
            />
            <div className="min-w-0">
              <p className="font-medium uppercase">{shadow.name}</p>
              <p className="text-muted">{shadow.value}</p>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function RadiusPanel() {
  return (
    <Panel title="Border radius">
      <ul className="space-y-3">
        {radii.map((radius) => (
          <li key={radius.name} className="flex items-center gap-5 text-caption">
            <div
              className={cn("size-8 border border-line bg-raised", radius.sample)}
            />
            <span className="w-16 font-medium uppercase">{radius.name}</span>
            <span>{radius.value}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export default function DesignSystemPage() {
  return (
    <>
      <main className="mx-auto w-full max-w-[1536px] space-y-3 p-4">
        <h1 className="sr-only">biasly design system</h1>

        <div className="grid gap-3 xl:grid-cols-[458fr_1038fr]">
          <div className="grid min-w-0 gap-3 md:grid-cols-2 xl:flex xl:flex-col">
            <BrandPanel />
            <ColorsPanel />
          </div>
          <div className="flex min-w-0 flex-col gap-3">
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[576fr_452fr]">
              <TypographyPanel />
              <UiElementsPanel />
            </div>
            <div className="grid flex-1 gap-3 md:grid-cols-2 xl:grid-cols-[444fr_584fr]">
              <IconsPanel />
              <CardPanel />
            </div>
          </div>
        </div>

        <div className="grid gap-3 xl:grid-cols-[458fr_1038fr]">
          <SpacingPanel />
          <div className="grid min-w-0 gap-3 md:grid-cols-2 xl:grid-cols-[444fr_584fr]">
            <GridPanel />
            <div className="grid min-w-0 gap-3 xl:grid-cols-[270fr_306fr]">
              <ShadowsPanel />
              <RadiusPanel />
            </div>
          </div>
        </div>
      </main>

      <footer className="mt-auto bg-ink text-raised">
        <div className="mx-auto flex w-full max-w-[1536px] flex-col gap-6 px-6 py-6 text-caption md:flex-row md:items-center md:justify-between lg:px-10">
          <div className="flex items-center gap-8">
            <Logo inverse />
            <p>
              Balanced news coverage,
              <br />
              powered by AI.
            </p>
          </div>
          <p className="flex gap-8 text-line">
            <span>Design System v1.0</span>
            <span>June 1, 2026</span>
          </p>
          <p className="text-body-sm">Stay consistent. Stay unbiased.</p>
        </div>
      </footer>
    </>
  );
}
