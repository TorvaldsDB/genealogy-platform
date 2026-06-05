import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const srcDir = join(process.cwd(), "src");

function readSource(relativePath: string) {
  return readFileSync(join(srcDir, relativePath), "utf8");
}

describe("hydration guards", () => {
  it("keeps the theme menu icon stable until the app has mounted", () => {
    const source = readSource("components/app/app-shell.tsx");

    expect(source).toContain("useSyncExternalStore");
    expect(source).toContain("!mounted");
    expect(source).toContain("aria-hidden");
  });

  it("does not start graph or tree queries before auth hydration finishes", () => {
    const graphPage = readSource("app/graph/[id]/page.tsx");
    const treePage = readSource("app/tree/[id]/page.tsx");

    expect(graphPage).toContain("const { authenticated, hydrated } = useRequireAuth()");
    expect(graphPage).toContain("pause: !hydrated || !authenticated || !personId");
    expect(treePage).toContain("const { authenticated, hydrated } = useRequireAuth()");
    expect(treePage).toContain("pause: !hydrated || !authenticated || !personId");
  });
});
