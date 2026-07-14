// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SiteNav } from "@/components/site-nav";

const navigationState = vi.hoisted(() => ({ pathname: "/" }));

vi.mock("next/navigation", () => ({
  usePathname: () => navigationState.pathname,
}));

afterEach(() => cleanup());
beforeEach(() => {
  navigationState.pathname = "/";
});

describe("SiteNav", () => {
  it("links the global navigation to the character area", () => {
    render(<SiteNav />);

    expect(
      screen.getByRole("link", { name: "Characters" }).getAttribute("href"),
    ).toBe("/personaje");
  });

  it("marks the character section active on nested character routes", () => {
    navigationState.pathname = "/personaje/0198f667-4a4e-7000-8000-000000000001/crear";
    render(<SiteNav />);

    expect(
      screen
        .getByRole("link", { name: "Characters" })
        .getAttribute("aria-current"),
    ).toBe("page");
  });
});
