// Assert the public build. Run after `bun run build`.
import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const site = "https://runwield.dev";
const sitemap = readFileSync("dist/sitemap-0.xml", "utf8");
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
const pages = [...new Bun.Glob("**/index.html").scanSync("dist")];
const paths = new Set(pages.map((file) => "/" + file.slice(0, -"index.html".length)));

test("the sitemap and URL metadata use the final HTTPS apex URL of every page", () => {
    expect(paths.has("/")).toBe(true);
    expect(paths.has("/features/")).toBe(true);
    expect(paths.has("/downloads/")).toBe(true);
    expect(paths.has("/blog/the-overconfident-intern/")).toBe(true);
    expect(paths.has("/plans/publish-blast-radius-deep-dive/")).toBe(true);
    expect(urls.sort()).toEqual([...paths].map((path) => site + path).sort());

    for (const path of paths) {
        const html = readFileSync(`dist${path}index.html`, "utf8");
        expect(html).toContain(`<link rel="canonical" href="${site}${path}">`);
        expect(html).toContain(`<meta property="og:url" content="${site}${path}">`);
    }
});

test("links to marketing pages use the final URL, including anchored navigation", () => {
    const pagePaths = new Set([...paths].map((path) => path.replace(/\/$/, "") || "/"));

    for (const path of paths) {
        const html = readFileSync(`dist${path}index.html`, "utf8");
        for (const [, href] of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
            const url = new URL(href, site + path);
            if (url.origin === site && pagePaths.has(url.pathname.replace(/\/$/, "") || "/")) {
                expect(url.pathname.endsWith("/"), `${path} links to ${href}`).toBe(true);
            }
        }
    }
});
