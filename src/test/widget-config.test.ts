import { describe, expect, it } from "vitest";
import {
  DEFAULT_WIDGET_CONFIG,
  buildEmbedUrl,
  buildIframeCode,
  normalizeHexColor,
  parseWidgetConfigFromSearch,
} from "@/lib/widget-config";

describe("widget-config", () => {
  it("normalizes 3-digit and 6-digit hex colors and falls back safely", () => {
    expect(normalizeHexColor("#6366F1")).toBe("#6366f1");
    expect(normalizeHexColor("abc")).toBe("#aabbcc");
    expect(normalizeHexColor("not-a-color")).toBe("#6366f1");
  });

  it("round-trips custom widget configuration through the /Chat query string", () => {
    const custom = {
      ...DEFAULT_WIDGET_CONFIG,
      theme: "light" as const,
      accent: "#10b981",
      font: "Space Grotesk",
      icon: "Rocket",
      name: "Acme Helper",
      description: "24/7 Support",
      welcome: "Hi there! How can I help?",
      sysprompt: "You are Acme's support bot.",
      showPoweredBy: false,
    };
    const url = new URL(buildEmbedUrl("https://example.com", custom));
    expect(url.pathname).toBe("/Chat");
    const parsed = parseWidgetConfigFromSearch(Object.fromEntries(url.searchParams.entries()));
    expect(parsed).toEqual(custom);
  });

  it("builds an iframe snippet targeting /Chat with matching attributes", () => {
    const snippet = buildIframeCode("https://example.com", DEFAULT_WIDGET_CONFIG);
    expect(snippet).toContain('<iframe');
    expect(snippet).toContain('src="https://example.com/Chat?');
    expect(snippet).toContain('width="400"');
    expect(snippet).toContain('height="600"');
  });
});