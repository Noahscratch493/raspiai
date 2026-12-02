import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { OpenSourceSection } from "@/components/OpenSourceSection";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

const GITHUB_LINKS = [SiteHeader, OpenSourceSection, SiteFooter] as const;

beforeEach(() => {
  // The star-count badge is decorative; keep tests off the network.
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
});

describe("GitHub links", () => {
  it.each(GITHUB_LINKS.map((component) => [component.name, component] as const))(
    "opens every %s GitHub link in a new tab",
    (_name, Component) => {
      const { container } = render(<Component />);
      const anchors = Array.from(
        container.querySelectorAll<HTMLAnchorElement>('a[href*="github.com"]'),
      );

      expect(anchors.length).toBeGreaterThan(0);
      for (const anchor of anchors) {
        expect(anchor.getAttribute("target")).toBe("_blank");
        expect(anchor.getAttribute("rel")).toContain("noopener");
      }
    },
  );

  it("offers a Star on GitHub action in the header", () => {
    const { getByText } = render(<SiteHeader />);

    const star = getByText("Star on GitHub").closest("a");

    expect(star?.getAttribute("href")).toBe("https://github.com/Noahscratch493/raspiai/stargazers");
    expect(star?.getAttribute("target")).toBe("_blank");
  });
});
