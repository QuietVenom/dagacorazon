// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SiteNav } from "@/components/site-nav";
import { NAV_ENTRIES } from "@/components/site-nav-entries";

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

  it("offers the donation page in a new tab", () => {
    render(<SiteNav />);

    const donate = screen.getByRole("link", { name: "Donate" });
    expect(donate.getAttribute("href")).toBe(
      "https://donate.stripe.com/fZu4gzdg09CA76oa0pawo00",
    );
    expect(donate.getAttribute("target")).toBe("_blank");
    expect(donate.getAttribute("rel")).toBe("noopener noreferrer");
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

  it("links to the install page", () => {
    render(<SiteNav />);

    expect(
      screen.getByRole("link", { name: "Install the app" }).getAttribute("href"),
    ).toBe("/instalar");
  });

  it("opens a menu with the language, the install page, Donate, and Sign in", () => {
    render(<SiteNav />);
    const menuButton = screen.getByRole("button", { name: "Menu" });
    expect(menuButton.getAttribute("aria-expanded")).toBe("false");

    fireEvent.click(menuButton);

    const menu = within(screen.getByRole("dialog", { name: "Menu" }));
    expect(menu.getByRole("group", { name: "Language" })).toBeTruthy();
    expect(menu.getByRole("link", { name: "Install the app" }).getAttribute("href")).toBe("/instalar");
    expect(menu.getByRole("link", { name: "Donate" }).getAttribute("target")).toBe("_blank");
    expect(menu.getByRole("link", { name: "Sign in" }).getAttribute("href")).toBe("/entrar");
    expect(menuButton.getAttribute("aria-expanded")).toBe("true");
  });

  it("returns focus to the menu button when the menu closes", () => {
    render(<SiteNav />);
    const menuButton = screen.getByRole("button", { name: "Menu" });
    menuButton.focus();
    fireEvent.click(menuButton);

    fireEvent.click(screen.getByRole("button", { name: "Close" }));

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(menuButton);
  });

  it("draws the bar and the menu from the same entries", () => {
    render(<SiteNav />);
    const hrefs = (root: HTMLElement) =>
      within(root)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href"));
    const declared = NAV_ENTRIES.flatMap((entry) =>
      entry.kind === "language" ? [] : [entry.href],
    );
    const bar = hrefs(screen.getByRole("navigation")).slice(-declared.length);

    fireEvent.click(screen.getByRole("button", { name: "Menu" }));

    expect(bar).toEqual(declared);
    expect(hrefs(screen.getByRole("dialog"))).toEqual(declared);
  });
});
