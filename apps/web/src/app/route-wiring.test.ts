import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const appDir = join(process.cwd(), "src/app");

function readRoute(relativePath: string) {
  return readFileSync(join(appDir, relativePath), "utf8");
}

describe("route wiring", () => {
  it("keeps the relationship graph at /graph/:id", () => {
    const source = readRoute("graph/[id]/page.tsx");

    expect(source).toContain("GraphExplorer");
    expect(source).not.toContain("FamilyTreeExplorer");
  });

  it("serves the family tree at /tree/:id", () => {
    const treeRoute = join(appDir, "tree/[id]/page.tsx");

    expect(existsSync(treeRoute)).toBe(true);
    expect(readFileSync(treeRoute, "utf8")).toContain("FamilyTreeExplorer");
  });
});
