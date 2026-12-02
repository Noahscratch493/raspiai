import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  Code2,
  EyeOff,
  Github,
  Heart,
  Palette,
  Sparkles,
  Star,
  Zap,
} from "lucide-react";
import { ChatWidget } from "@/components/ChatWidget";
import { EmbedCustomizer } from "@/components/EmbedCustomizer";
import { OpenSourceSection } from "@/components/OpenSourceSection";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { GITHUB_LINK_PROPS, GITHUB_STARGAZERS_URL } from "@/lib/github";
import { DEFAULT_WIDGET_CONFIG } from "@/lib/widget-config";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "RaspiAI — Your Friendly AI API" },
      {
        name: "description",
        content:
          "Embed a beautiful, customizable AI chat widget into your app with just one line of code. No API keys, no costs, no watermarks. Open source under the MIT license.",
      },
      { property: "og:title", content: "RaspiAI — Your Friendly AI API" },
      {
        property: "og:description",
        content:
          "Embed a beautiful, customizable AI chat widget into your app with just one line of code. Open source on GitHub under the MIT license.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const FEATURES = [
  {
    icon: Zap,
    title: "Lightning Fast",
    description: "Powered by cutting-edge AI models for instant responses",
  },
  {
    icon: EyeOff,
    title: "No Watermarks",
    description: "Completely white-label, your brand stays front and center",
  },
  {
    icon: Heart,
    title: "Free Forever",
    description: "Free to use, with no hidden costs",
  },
  {
    icon: Palette,
    title: "Fully Themeable",
    description: "Customize colors, fonts, and appearance to match your brand",
  },
  {
    icon: Code2,
    title: "Easy Embed",
    description: "One line of code to add AI chat to any website",
  },
  {
    icon: Github,
    title: "Open Source",
    description: "MIT licensed and fully public — read the code, fork it, or send a pull request",
  },
] as const;

function Index() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      <main>
        <section className="raspi-hero-backdrop py-16 lg:py-24">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-accent/60 px-3.5 py-1.5 text-xs font-medium text-muted-foreground">
                <span className="h-2 w-2 rounded-full bg-primary" />
                Free • Open Source • No Watermarks
              </div>

              <h1 className="mt-6 text-5xl font-extrabold leading-[1.08] tracking-tight text-foreground sm:text-6xl">
                Your Friendly
                <span className="raspi-headline-accent block">AI API</span>
              </h1>

              <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
                Embed a beautiful, customizable AI chat widget into your app with just one line of
                code. No API keys, no costs, no watermarks.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="#embed"
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-lg transition-opacity hover:opacity-90"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href={GITHUB_STARGAZERS_URL}
                  {...GITHUB_LINK_PROPS}
                  className="inline-flex items-center gap-2 rounded-xl border border-border bg-secondary/70 px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:border-primary/50 hover:bg-accent"
                >
                  <Star className="h-4 w-4 text-primary" />
                  Star on GitHub
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <ChatWidget config={DEFAULT_WIDGET_CONFIG} className="raspi-widget-glow" />
            </div>
          </div>
        </section>

        <section id="features" className="raspi-section-glow border-t border-border/60 py-24">
          <div className="mx-auto max-w-6xl px-6">
            <div className="mb-14 text-center">
              <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Everything You Need
              </h2>
              <p className="mt-3 text-base text-muted-foreground">
                Built for developers who want to add AI capabilities without the complexity
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="rounded-2xl border border-border bg-card/80 p-6 transition-colors hover:border-primary/40"
                  >
                    <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-base font-semibold text-foreground">{feature.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <EmbedCustomizer />

        <OpenSourceSection />
      </main>

      <SiteFooter />
    </div>
  );
}
