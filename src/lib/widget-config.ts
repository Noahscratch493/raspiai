import {
  Bird,
  Bot,
  Brain,
  Bug,
  Cat,
  CloudRain,
  Cpu,
  Dog,
  Droplet,
  Fish,
  Flame,
  Leaf,
  Rocket,
  Smile,
  Sparkles,
  Star,
  Zap,
  type LucideIcon,
} from "lucide-react";

export type WidgetTheme = "light" | "dark";

export const WIDGET_FONTS = [
  "Inter",
  "Roboto",
  "Open Sans",
  "Poppins",
  "Montserrat",
  "Lato",
  "Nunito",
  "Raleway",
  "Ubuntu",
  "Playfair Display",
  "Source Sans Pro",
  "DM Sans",
  "Space Grotesk",
  "Outfit",
] as const;

export type WidgetFont = (typeof WIDGET_FONTS)[number];

export interface AvatarOption {
  id: string;
  label: string;
  icon: LucideIcon;
}

export const AVATAR_OPTIONS: readonly AvatarOption[] = [
  { id: "Sparkles", label: "Sparkles", icon: Sparkles },
  { id: "Bot", label: "Bot", icon: Bot },
  { id: "Brain", label: "Brain", icon: Brain },
  { id: "Cpu", label: "Cpu", icon: Cpu },
  { id: "Rocket", label: "Rocket", icon: Rocket },
  { id: "Star", label: "Star", icon: Star },
  { id: "Smile", label: "Smile", icon: Smile },
  { id: "Cat", label: "Cat", icon: Cat },
  { id: "Dog", label: "Dog", icon: Dog },
  { id: "Fish", label: "Fish", icon: Fish },
  { id: "Bird", label: "Bird", icon: Bird },
  { id: "Bug", label: "Bug", icon: Bug },
  { id: "Lightning", label: "Lightning", icon: Zap },
  { id: "Flame", label: "Flame", icon: Flame },
  { id: "Leaf", label: "Leaf", icon: Leaf },
  { id: "Droplet", label: "Droplet", icon: Droplet },
  { id: "CloudRain", label: "CloudRain", icon: CloudRain },
] as const;

export interface WidgetConfig {
  theme: WidgetTheme;
  accent: string;
  font: string;
  icon: string;
  name: string;
  description: string;
  welcome: string;
  sysprompt: string;
  showPoweredBy: boolean;
}

export const DEFAULT_WIDGET_CONFIG: WidgetConfig = {
  theme: "dark",
  accent: "#6366f1",
  font: "Inter",
  icon: "Sparkles",
  name: "RaspiAI",
  description: "Your Friendly AI",
  welcome: "I'm here to help! Ask me anything and I'll do my best to assist you.",
  sysprompt: "You are a helpful, friendly AI assistant.",
  showPoweredBy: true,
};

const HEX_RE = /^#?([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/;

export function normalizeHexColor(value: string | undefined, fallback = "#6366f1"): string {
  if (!value) return fallback;
  const match = HEX_RE.exec(value.trim());
  if (!match || !match[1]) return fallback;
  const raw = match[1];
  if (raw.length === 3) {
    const expanded = raw
      .split("")
      .map((c) => c + c)
      .join("");
    return `#${expanded.toLowerCase()}`;
  }
  return `#${raw.toLowerCase()}`;
}

export function getAvatarIcon(id: string): LucideIcon {
  const found = AVATAR_OPTIONS.find((opt) => opt.id.toLowerCase() === id.toLowerCase());
  return found?.icon ?? Sparkles;
}

export function getGoogleFontUrl(font: string): string | null {
  if (!font || font === "Inter") return null;
  const family = font === "Source Sans Pro" ? "Source+Sans+3" : font.trim().replace(/\s+/g, "+");
  return `https://fonts.googleapis.com/css2?family=${family}:wght@400;500;600;700&display=swap`;
}

export function buildEmbedUrl(origin: string, config: WidgetConfig): string {
  const base = "https://me.cattymod.app/raspiai";
  const cleanAccent = normalizeHexColor(config.accent).replace(/^#/, "");
  const params = new URLSearchParams();
  params.set("theme", config.theme);
  params.set("accent", cleanAccent);
  params.set("sysprompt", config.sysprompt);
  params.set("font", config.font);
  params.set("name", config.name);
  params.set("description", config.description);
  params.set("welcome", config.welcome);
  params.set("icon", config.icon);
  if (!config.showPoweredBy) {
    params.set("poweredBy", "false");
  }
  return `${base}/Chat?${params.toString()}`;
}

export function buildIframeCode(origin: string, config: WidgetConfig): string {
  const src = buildEmbedUrl(origin, config);
  return `<iframe
  src="${src}"
  width="400"
  height="600"
  frameborder="0"
  style="border-radius: 16px; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25);"
></iframe>`;
}

export function parseWidgetConfigFromSearch(search: Record<string, unknown>): WidgetConfig {
  const str = (key: string, fallback: string) => {
    const v = search[key];
    return typeof v === "string" && v.trim().length > 0 ? v : fallback;
  };
  const themeRaw = search["theme"];
  const theme: WidgetTheme = themeRaw === "light" ? "light" : "dark";
  const poweredRaw = search["poweredBy"] ?? search["powered"];
  const showPoweredBy = poweredRaw !== "false" && poweredRaw !== false && poweredRaw !== "0";

  return {
    theme,
    accent: normalizeHexColor(
      typeof search["accent"] === "string" ? search["accent"] : undefined,
      DEFAULT_WIDGET_CONFIG.accent,
    ),
    font: str("font", DEFAULT_WIDGET_CONFIG.font),
    icon: str("icon", DEFAULT_WIDGET_CONFIG.icon),
    name: str("name", DEFAULT_WIDGET_CONFIG.name),
    description: str("description", DEFAULT_WIDGET_CONFIG.description),
    welcome: str("welcome", DEFAULT_WIDGET_CONFIG.welcome),
    sysprompt: str("sysprompt", DEFAULT_WIDGET_CONFIG.sysprompt),
    showPoweredBy,
  };
}
