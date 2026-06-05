import type { CytoscapeGraph } from "@kinweave/types";
import { describe, expect, it } from "vitest";
import { buildFamilyTreeModel } from "./family-tree-data";

const graph: CytoscapeGraph = {
  nodes: [
    {
      data: {
        id: "p-elena",
        firstName: "Elena",
        lastName: "Rivera",
        label: "Elena Rivera",
        gender: "female",
        focus: false
      }
    },
    {
      data: {
        id: "p-sofia",
        firstName: "Sofia",
        lastName: "Rivera",
        label: "Sofia Rivera",
        gender: "female",
        focus: true
      }
    },
    {
      data: {
        id: "p-marcus",
        firstName: "Marcus",
        lastName: "Rivera",
        label: "Marcus Rivera",
        gender: "male",
        focus: false
      }
    },
    {
      data: {
        id: "p-daniel",
        firstName: "Daniel",
        lastName: "Rivera",
        label: "Daniel Rivera",
        gender: "male",
        focus: false
      }
    },
    {
      data: {
        id: "p-amelia",
        firstName: "Amelia",
        lastName: "Chen",
        label: "Amelia Chen",
        gender: "female",
        focus: false
      }
    },
    {
      data: {
        id: "p-mia",
        firstName: "Mia",
        lastName: "Rivera",
        label: "Mia Rivera",
        gender: "female",
        focus: false
      }
    }
  ],
  edges: [
    {
      data: {
        id: "r-elena-sofia-parent",
        source: "p-elena",
        target: "p-sofia",
        type: "parent",
        label: "Parent"
      }
    },
    {
      data: {
        id: "r-marcus-sofia-parent",
        source: "p-marcus",
        target: "p-sofia",
        type: "parent",
        label: "Parent"
      }
    },
    {
      data: {
        id: "r-marcus-daniel-parent",
        source: "p-marcus",
        target: "p-daniel",
        type: "parent",
        label: "Parent"
      }
    },
    {
      data: {
        id: "r-sofia-amelia-spouse",
        source: "p-sofia",
        target: "p-amelia",
        type: "spouse",
        label: "Spouse"
      }
    },
    {
      data: {
        id: "r-sofia-mia-parent",
        source: "p-sofia",
        target: "p-mia",
        type: "parent",
        label: "Parent"
      }
    },
    {
      data: {
        id: "r-amelia-mia-parent",
        source: "p-amelia",
        target: "p-mia",
        type: "parent",
        label: "Parent"
      }
    }
  ]
};

describe("buildFamilyTreeModel", () => {
  it("keeps the paternal ancestor chain and each ancestor's descendants without mothers or spouses", () => {
    const model = buildFamilyTreeModel(graph, "p-sofia");

    expect(model.nodes.map((node) => node.id).sort()).toEqual(["p-daniel", "p-marcus", "p-mia", "p-sofia"]);
    expect(model.edges.map((edge) => edge.id).sort()).toEqual(["r-marcus-daniel-parent", "r-marcus-sofia-parent", "r-sofia-mia-parent"]);
    expect(model.nodes.some((node) => node.id === "p-elena")).toBe(false);
    expect(model.nodes.some((node) => node.id === "p-amelia")).toBe(false);
  });

  it("inverts child edges so the tree still draws from parent to child", () => {
    const model = buildFamilyTreeModel(
      {
        ...graph,
        edges: [
          {
            data: {
              id: "r-mia-sofia-child",
              source: "p-mia",
              target: "p-sofia",
              type: "child",
              label: "Child"
            }
          }
        ]
      },
      "p-sofia"
    );

    expect(model.edges).toEqual([
      {
        id: "r-mia-sofia-child",
        source: "p-sofia",
        target: "p-mia"
      }
    ]);
  });

  it("marks nodes with gender tones for visual styling", () => {
    const model = buildFamilyTreeModel(graph, "p-sofia");

    expect(model.nodes.find((node) => node.id === "p-marcus")?.genderTone).toBe("male");
    expect(model.nodes.find((node) => node.id === "p-sofia")?.genderTone).toBe("female");
  });
});
