// Assert the public build. Run after `bun run build`.
import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const homepage = readFileSync("dist/index.html", "utf8");

test("the homepage offers Claude Connect and standalone install paths in the hero", () => {
    const hero = homepage.split('<div class="hero-support install-prompt" id="install"')[1]?.split("</section>")[0];
    expect(hero).toBeDefined();
    expect(hero).toContain('href="https://docs.runwield.dev/connect-claude-code/"');
    expect(hero).toContain("Try it in Claude Code");
    expect(hero).toContain('href="https://docs.runwield.dev/quickstart/"');
    expect(hero).toContain("Run it standalone");
});

test("the comparison distinguishes standalone prompt control from Connect", () => {
    expect(homepage).toContain("Connect gives Claude role instructions without replacing Claude Code’s system prompt.");
    expect(homepage).toContain("replace a role’s default prompt body");
    expect(homepage).not.toContain("2026-10-discovery-pairs.md");
});

test("signup remains on the homepage but not in the primary navigation", () => {
    const header = homepage.split("<header", 2)[1]?.split("</header>")[0];
    expect(header).toBeDefined();
    expect(header).not.toContain('href="/#beta"');
    expect(homepage).toContain("data-beta-form");
    expect(homepage).toContain("Try it with me");
});
