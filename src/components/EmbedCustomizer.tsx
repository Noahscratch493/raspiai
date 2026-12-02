import { useState, useEffect } from "react";
import { useHydrated } from "@tanstack/react-router";
import {
  Box,
  Check,
  Code2,
  Copy,
  FileText,
  MessageSquare,
  Moon,
  Palette,
  Sparkles,
  Type,
  Wand2,
  Link as LinkIcon,
} from "lucide-react";
import {
  AVATAR_OPTIONS,
  DEFAULT_WIDGET_CONFIG,
  WIDGET_FONTS,
  buildIframeCode,
  normalizeHexColor,
  type WidgetConfig,
} from "@/lib/widget-config";
import { ChatWidget } from "@/components/ChatWidget";
import { cn } from "@/lib/utils";

export function EmbedCustomizer() {
  const [config, setConfig] = useState<WidgetConfig>(
    DEFAULT_WIDGET_CONFIG,
  );

  const [accentDraft, setAccentDraft] = useState(
    DEFAULT_WIDGET_CONFIG.accent,
  );

  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  const hydrated = useHydrated();

  const origin = hydrated
    ? window.location.origin
    : "https://raspiai.app";

  const embedCode = buildIframeCode(origin, config);

  // URL-safe Base64 encoding
  const encodeConfig = (value: WidgetConfig) => {
    const json = JSON.stringify(value);
    const bytes = new TextEncoder().encode(json);

    let binary = "";
    bytes.forEach((byte) => {
      binary += String.fromCharCode(byte);
    });

    return btoa(binary)
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=/g, "");
  };

  // Decode shared configuration
  const decodeConfig = (value: string): WidgetConfig => {
    const base64 = value
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    const padded = base64.padEnd(
      Math.ceil(base64.length / 4) * 4,
      "=",
    );

    const binary = atob(padded);

    const bytes = Uint8Array.from(
      binary,
      (char) => char.charCodeAt(0),
    );

    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json);

    if (
      typeof parsed !== "object" ||
      parsed === null ||
      Array.isArray(parsed)
    ) {
      throw new Error("Invalid configuration");
    }

    const allowedKeys = Object.keys(
      DEFAULT_WIDGET_CONFIG,
    ) as (keyof WidgetConfig)[];

    const validated = { ...DEFAULT_WIDGET_CONFIG };

    for (const key of allowedKeys) {
      if (key in parsed) {
        (validated as any)[key] = parsed[key];
      }
    }

    return validated;
  };

  // Restore configuration from shared URL
  useEffect(() => {
    const params = new URLSearchParams(
      window.location.search,
    );

    const saved = params.get("config");

    if (!saved) return;

    try {
      const restored = decodeConfig(saved);

      setConfig(restored);
      setAccentDraft(restored.accent);
    } catch {
      console.error("Invalid widget configuration URL");
    }
  }, []);

  // Generate shareable URL
  const shareUrl = (() => {
    if (!hydrated) return "";

    const url = new URL(window.location.href);

    url.searchParams.set(
      "config",
      encodeConfig(config),
    );

    return url.toString();
  })();

  const update = <K extends keyof WidgetConfig>(
    key: K,
    value: WidgetConfig[K],
  ) => {
    setConfig((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleAccentInput = (val: string) => {
    setAccentDraft(val);

    const normalized = normalizeHexColor(val, "");

    if (normalized) {
      update("accent", normalized);
    }
  };

  const handleColorPicker = (val: string) => {
    setAccentDraft(val);
    update("accent", val);
  };

  // Copy embed code
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(embedCode);

      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      console.error("Could not copy embed code");
    }
  };

  // Copy shareable link
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);

      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      console.error("Could not copy share link");
    }
  };

  return (
    <section
      id="embed"
      className="raspi-section-glow border-t border-border/60 py-24"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-14 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Generate Your Embed
          </h2>

          <p className="mt-3 text-base text-muted-foreground">
            Customize your chat widget and get the embed code in seconds
          </p>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-2">
          <div className="space-y-6">
            {/* Customization */}
            <div className="rounded-2xl border border-border bg-card/90 p-6 shadow-xl">
              <div className="mb-6 flex items-center gap-2 text-base font-semibold text-foreground">
                <Wand2 className="h-4 w-4 text-primary" />
                <h3>Customize</h3>
              </div>

              <div className="space-y-5">
                {/* Theme */}
                <div className="flex items-center justify-between gap-4">
                  <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <Moon className="h-4 w-4 text-muted-foreground" />
                    Theme
                  </span>

                  <div className="inline-flex rounded-lg border border-border bg-secondary/70 p-0.5">
                    {(["light", "dark"] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => update("theme", mode)}
                        className={cn(
                          "rounded-md px-3.5 py-1.5 text-xs font-medium capitalize transition-colors",
                          config.theme === mode
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Accent Color */}
                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground">
                    <Palette className="h-4 w-4 text-muted-foreground" />
                    Accent Color
                  </label>

                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      aria-label="Accent color picker"
                      value={config.accent}
                      onChange={(e) =>
                        handleColorPicker(e.target.value)
                      }
                      className="h-10 w-10 shrink-0 cursor-pointer rounded-lg border border-border bg-transparent p-0.5"
                    />

                    <input
                      type="text"
                      aria-label="Accent color hex"
                      value={accentDraft}
                      onChange={(e) =>
                        handleAccentInput(e.target.value)
                      }
                      placeholder="#6366f1"
                      className="h-10 flex-1 rounded-lg border border-border bg-input/60 px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                </div>

                {/* Font */}
                <div>
                  <label
                    htmlFor="widget-font"
                    className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground"
                  >
                    <Type className="h-4 w-4 text-muted-foreground" />
                    Font Family
                  </label>

                  <select
                    id="widget-font"
                    value={config.font}
                    onChange={(e) =>
                      update("font", e.target.value)
                    }
                    className="h-10 w-full rounded-lg border border-border bg-input/60 px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    {WIDGET_FONTS.map((font) => (
                      <option
                        key={font}
                        value={font}
                        className="bg-card text-foreground"
                      >
                        {font}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Avatar */}
                <div>
                  <span className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground">
                    <Sparkles className="h-4 w-4 text-muted-foreground" />
                    Avatar
                  </span>

                  <div className="grid grid-cols-6 gap-2">
                    {AVATAR_OPTIONS.map((opt) => {
                      const Icon = opt.icon;
                      const selected = config.icon === opt.id;

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          title={opt.label}
                          aria-label={opt.label}
                          aria-pressed={selected}
                          onClick={() => update("icon", opt.id)}
                          className={cn(
                            "flex h-10 w-10 items-center justify-center rounded-lg border transition-colors",
                            selected
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-secondary/70 text-muted-foreground hover:text-foreground",
                          )}
                        >
                          <Icon className="h-4 w-4" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Widget Name */}
                <div>
                  <label
                    htmlFor="widget-name"
                    className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground"
                  >
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    Widget Name
                  </label>

                  <input
                    id="widget-name"
                    type="text"
                    value={config.name}
                    onChange={(e) =>
                      update("name", e.target.value)
                    }
                    placeholder="RaspiAI"
                    className="h-10 w-full rounded-lg border border-border bg-input/60 px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>

                {/* Description */}
                <div>
                  <label
                    htmlFor="widget-description"
                    className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground"
                  >
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    Description
                  </label>

                  <input
                    id="widget-description"
                    type="text"
                    value={config.description}
                    onChange={(e) =>
                      update("description", e.target.value)
                    }
                    placeholder="Your Friendly AI"
                    className="h-10 w-full rounded-lg border border-border bg-input/60 px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>

                {/* Welcome Message */}
                <div>
                  <label
                    htmlFor="widget-welcome"
                    className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground"
                  >
                    <MessageSquare className="h-4 w-4 text-muted-foreground" />
                    Welcome Message
                  </label>

                  <textarea
                    id="widget-welcome"
                    rows={3}
                    value={config.welcome}
                    onChange={(e) =>
                      update("welcome", e.target.value)
                    }
                    placeholder="I'm here to help! Ask me anything..."
                    className="w-full rounded-lg border border-border bg-input/60 px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>

                {/* System Prompt */}
                <div>
                  <label
                    htmlFor="widget-sysprompt"
                    className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground"
                  >
                    <Code2 className="h-4 w-4 text-muted-foreground" />
                    System Prompt
                  </label>

                  <textarea
                    id="widget-sysprompt"
                    rows={3}
                    value={config.sysprompt}
                    onChange={(e) =>
                      update("sysprompt", e.target.value)
                    }
                    placeholder="You are a helpful AI assistant..."
                    className="w-full rounded-lg border border-border bg-input/60 px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>

                {/* Powered By */}
                <div className="pt-1">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                      <Sparkles className="h-4 w-4 text-muted-foreground" />
                      Show &ldquo;Powered By&rdquo;
                    </span>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={config.showPoweredBy}
                      aria-label='Show "Powered By"'
                      onClick={() =>
                        update(
                          "showPoweredBy",
                          !config.showPoweredBy,
                        )
                      }
                      className={cn(
                        "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border border-border transition-colors",
                        config.showPoweredBy
                          ? "bg-primary"
                          : "bg-secondary",
                      )}
                    >
                      <span
                        className={cn(
                          "pointer-events-none block h-4 w-4 rounded-full bg-primary-foreground shadow-sm transition-transform",
                          config.showPoweredBy
                            ? "translate-x-5"
                            : "translate-x-1",
                        )}
                      />
                    </button>
                  </div>

                  {!config.showPoweredBy && (
                    <p className="mt-3 rounded-lg bg-secondary/50 px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
                      Hey! 🥹 Noahscratch493 made RaspiAI for free,
                      and put time and effort into making it available
                      to everyone. You can remove the Powered By
                      label, but please consider giving credit
                      somewhere. It would mean a lot! 💙
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Embed Code */}
            <div className="rounded-2xl border border-border bg-card/90 p-6 shadow-xl">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-base font-semibold text-foreground">
                  <Code2 className="h-4 w-4 text-primary" />
                  <h3>Embed Code</h3>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    disabled={!hydrated}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-secondary disabled:opacity-50"
                  >
                    {linkCopied ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <LinkIcon className="h-3.5 w-3.5" />
                    )}

                    {linkCopied ? "Link Copied!" : "Copy Link"}
                  </button>

                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}

                    {copied ? "Copied" : "Copy Embed"}
                  </button>
                </div>
              </div>

              <pre className="overflow-x-auto rounded-xl border border-border bg-background/80 p-4 font-mono text-xs leading-relaxed text-muted-foreground">
                <code>{embedCode}</code>
              </pre>
            </div>
          </div>

          {/* Live Preview */}
          <div className="lg:sticky lg:top-24">
            <div className="rounded-2xl border border-border bg-card/90 p-6 shadow-xl">
              <div className="mb-5 flex items-center gap-2 text-base font-semibold text-foreground">
                <Box className="h-4 w-4 text-primary" />
                <h3>Live Preview</h3>
              </div>

              <ChatWidget config={config} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
