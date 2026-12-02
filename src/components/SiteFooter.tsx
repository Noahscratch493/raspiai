import { Github, Sparkles } from "lucide-react";
import { GITHUB_LICENSE_URL, GITHUB_LINK_PROPS, GITHUB_REPO_URL } from "@/lib/github";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 text-sm text-muted-foreground sm:flex-row">
        <div className="flex items-center gap-2.5 font-semibold text-foreground">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          RaspiAI
        </div>
        <div className="flex items-center gap-5">
          <a
            href={GITHUB_REPO_URL}
            {...GITHUB_LINK_PROPS}
            className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
          >
            <Github className="h-4 w-4" />
            GitHub
          </a>
          <a
            href={GITHUB_LICENSE_URL}
            {...GITHUB_LINK_PROPS}
            className="transition-colors hover:text-foreground"
          >
            MIT License
          </a>
        </div>
      </div>
    </footer>
  );
}
