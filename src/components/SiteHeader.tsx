import { Github, Sparkles, Star } from "lucide-react";
import { GITHUB_REPO_URL, GITHUB_STARGAZERS_URL, GITHUB_LINK_PROPS } from "@/lib/github";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6">
        <a href="#" className="flex items-center gap-2.5 text-base font-bold text-foreground">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Sparkles className="h-4 w-4" />
          </span>
          RaspiAI
        </a>
        <nav className="flex items-center gap-5 text-sm text-muted-foreground sm:gap-7">
          <a href="#features" className="hidden transition-colors hover:text-foreground sm:inline">
            Features
          </a>
          <a href="#embed" className="hidden transition-colors hover:text-foreground sm:inline">
            Embed
          </a>
          <a
            href={GITHUB_REPO_URL}
            {...GITHUB_LINK_PROPS}
            className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
          >
            <Github className="h-4 w-4" />
            GitHub
          </a>
          <a
            href={GITHUB_STARGAZERS_URL}
            {...GITHUB_LINK_PROPS}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-secondary/70 px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/50 hover:bg-accent"
          >
            <Star className="h-3.5 w-3.5 text-primary" />
            Star on GitHub
          </a>
        </nav>
      </div>
    </header>
  );
}
