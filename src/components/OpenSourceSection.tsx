import { useEffect, useState } from "react";
import { ArrowRight, BookHeart, Code2, GitBranch, Github, Scale, Star } from "lucide-react";
import {
  GITHUB_API_REPO_URL,
  GITHUB_CLONE_URL,
  GITHUB_ISSUES_URL,
  GITHUB_LICENSE_URL,
  GITHUB_LINK_PROPS,
  GITHUB_NEW_ISSUE_URL,
  GITHUB_REPO_URL,
  GITHUB_STARGAZERS_URL,
} from "@/lib/github";

function useStarCount() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetch(GITHUB_API_REPO_URL, {
      signal: controller.signal,
      headers: { Accept: "application/vnd.github+json" },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { stargazers_count?: number } | null) => {
        if (typeof data?.stargazers_count === "number") setCount(data.stargazers_count);
      })
      .catch(() => {
        // Star count is decorative; the link still works without it.
      });

    return () => controller.abort();
  }, []);

  return count;
}

const WAYS_TO_HELP = [
  {
    icon: BookHeart,
    title: "Report a bug",
    description: "Spotted something broken? Open an issue and we'll fix it.",
    href: GITHUB_NEW_ISSUE_URL,
  },
  {
    icon: GitBranch,
    title: "Send a pull request",
    description: "Fork the repo, branch off main, and ship your improvement.",
    href: GITHUB_REPO_URL,
  },
  {
    icon: Scale,
    title: "MIT licensed",
    description: "Use it in anything, commercial or not, with no fees.",
    href: GITHUB_LICENSE_URL,
  },
] as const;

export function OpenSourceSection() {
  const starCount = useStarCount();

  return (
    <section id="open-source" className="raspi-section-glow border-t border-border/60 py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-14 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Open Source
          </h2>
          <p className="mt-3 text-base text-muted-foreground">
            RaspiAI is built in the open — every line is on GitHub, free to read, fork, and ship
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-5">
          <div className="rounded-2xl border border-border bg-card/90 p-7 shadow-xl lg:col-span-3">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                <Github className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <div className="truncate font-mono text-sm font-semibold text-foreground">
                  Noahscratch493/raspiai
                </div>
                <div className="mt-0.5 text-xs text-muted-foreground">
                  MIT License • TypeScript • TanStack Start
                </div>
              </div>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
              The whole stack lives in one public repository: the landing page, the widget
              customizer, the streaming chat endpoint, and the embed route. Read the source, copy
              the parts you like, or open a pull request — contributions are welcome.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={GITHUB_STARGAZERS_URL}
                {...GITHUB_LINK_PROPS}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg transition-opacity hover:opacity-90"
              >
                <Star className="h-4 w-4" />
                Star on GitHub
                {starCount !== null && (
                  <span className="rounded-md bg-primary-foreground/20 px-1.5 py-0.5 text-xs font-medium tabular-nums">
                    {starCount.toLocaleString("en-US")}
                  </span>
                )}
              </a>
              <a
                href={GITHUB_REPO_URL}
                {...GITHUB_LINK_PROPS}
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-secondary/70 px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary/50 hover:bg-accent"
              >
                <Code2 className="h-4 w-4 text-primary" />
                View source
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>

            <div className="mt-6 overflow-x-auto rounded-xl border border-border bg-background/80 px-4 py-3 font-mono text-xs text-muted-foreground">
              git clone {GITHUB_CLONE_URL}
            </div>
          </div>

          <div className="space-y-4 lg:col-span-2">
            {WAYS_TO_HELP.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.title}
                  href={item.href}
                  {...GITHUB_LINK_PROPS}
                  className="block rounded-2xl border border-border bg-card/80 p-5 transition-colors hover:border-primary/40"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">{item.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </a>
              );
            })}

            <a
              href={GITHUB_ISSUES_URL}
              {...GITHUB_LINK_PROPS}
              className="block rounded-2xl border border-border bg-card/80 p-5 transition-colors hover:border-primary/40"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Ask a question</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Browse open issues and discussions
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-primary" />
              </div>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
