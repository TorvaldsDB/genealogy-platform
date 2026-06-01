"use client";

import type { CytoscapeGraph } from "@kinweave/types";
import cytoscape, { type Core, type ElementDefinition, type LayoutOptions } from "cytoscape";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from "react";
import type { GraphLayout } from "@/stores/graph-store";

export interface KinGraphHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  fit: () => void;
  center: () => void;
  focusNode: (nodeId: string) => void;
  runLayout: (layout: GraphLayout) => void;
}

interface KinGraphProps {
  graph: CytoscapeGraph;
  layout: GraphLayout;
  showLabels: boolean;
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
  onOpenPerson: (nodeId: string) => void;
}

function graphStyle(showLabels: boolean): cytoscape.StylesheetJson {
  const styles = [
    {
      selector: "node",
      style: {
        width: 66,
        height: 66,
        "background-color": "#14b88a",
        "background-image": "data(avatarUrl)",
        "background-fit": "cover",
        "background-clip": "node",
        "border-width": 2,
        "border-color": "rgba(236, 252, 245, 0.72)",
        "shadow-blur": 22,
        "shadow-color": "#10b981",
        "shadow-opacity": 0.18,
        "shadow-offset-x": 0,
        "shadow-offset-y": 0,
        label: "data(label)",
        "text-valign": "bottom",
        "text-halign": "center",
        "text-margin-y": 12,
        color: "#f8fafc",
        "font-family": "Inter, system-ui, sans-serif",
        "font-size": 12,
        "font-weight": 600,
        "text-outline-width": 3,
        "text-outline-color": "#171412"
      }
    },
    {
      selector: "node[focus]",
      style: {
        "border-color": "#f59e0b",
        "border-width": 4,
        "shadow-blur": 36,
        "shadow-color": "#f59e0b",
        "shadow-opacity": 0.42
      }
    },
    {
      selector: "node.hovered, node.active",
      style: {
        "border-color": "#ffffff",
        "border-width": 4,
        "shadow-blur": 42,
        "shadow-opacity": 0.5,
        "z-index": 20
      }
    },
    {
      selector: "node.neighbor",
      style: {
        "shadow-opacity": 0.36
      }
    },
    {
      selector: "edge",
      style: {
        width: 2.4,
        "line-color": "#64746c",
        "target-arrow-color": "#64746c",
        "target-arrow-shape": "triangle",
        "curve-style": "bezier",
        "control-point-step-size": 42,
        label: showLabels ? "data(label)" : "",
        color: "#d6f7ea",
        "font-family": "Inter, system-ui, sans-serif",
        "font-size": 10,
        "font-weight": 700,
        "text-background-color": "#171412",
        "text-background-opacity": 0.86,
        "text-background-padding": 4,
        "text-background-shape": "roundrectangle",
        "text-rotation": "autorotate",
        "text-margin-y": -8,
        "text-outline-width": 0,
        opacity: 0.78
      }
    },
    {
      selector: "edge[type = 'parent']",
      style: {
        "line-color": "#10b981",
        "target-arrow-color": "#10b981"
      }
    },
    {
      selector: "edge[type = 'child']",
      style: {
        "line-color": "#38bdf8",
        "target-arrow-color": "#38bdf8"
      }
    },
    {
      selector: "edge[type = 'spouse']",
      style: {
        "line-color": "#f59e0b",
        "target-arrow-shape": "none"
      }
    },
    {
      selector: "edge[type = 'sibling']",
      style: {
        "line-color": "#fb7185",
        "target-arrow-shape": "none",
        "line-style": "dashed"
      }
    },
    {
      selector: "edge.highlighted",
      style: {
        width: 4,
        opacity: 1,
        "shadow-blur": 18,
        "shadow-color": "#10b981",
        "shadow-opacity": 0.35,
        "z-index": 12
      }
    }
  ];

  return styles as unknown as cytoscape.StylesheetJson;
}

function layoutOptions(layout: GraphLayout): LayoutOptions {
  if (layout === "circle") {
    return {
      name: "circle",
      animate: true,
      animationDuration: 620,
      padding: 90
    };
  }

  if (layout === "breadthfirst") {
    return {
      name: "breadthfirst",
      directed: true,
      animate: true,
      animationDuration: 620,
      padding: 90,
      spacingFactor: 1.25
    } as LayoutOptions;
  }

  return {
    name: "cose",
    animate: true,
    animationDuration: 780,
    fit: true,
    padding: 90,
    nodeRepulsion: 9200,
    idealEdgeLength: 132,
    edgeElasticity: 0.14,
    gravity: 0.22,
    numIter: 900
  } as LayoutOptions;
}

export const KinGraph = forwardRef<KinGraphHandle, KinGraphProps>(function KinGraph(
  { graph, layout, showLabels, selectedNodeId, onSelectNode, onOpenPerson },
  ref
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cyRef = useRef<Core | null>(null);
  const onSelectNodeRef = useRef(onSelectNode);
  const onOpenPersonRef = useRef(onOpenPerson);

  const elements = useMemo<ElementDefinition[]>(
    () => [...graph.nodes, ...graph.edges] as ElementDefinition[],
    [graph.edges, graph.nodes]
  );

  const runLayout = (nextLayout: GraphLayout) => {
    const cy = cyRef.current;
    if (!cy) {
      return;
    }

    cy.layout(layoutOptions(nextLayout)).run();
  };

  useEffect(() => {
    onSelectNodeRef.current = onSelectNode;
  }, [onSelectNode]);

  useEffect(() => {
    onOpenPersonRef.current = onOpenPerson;
  }, [onOpenPerson]);

  useImperativeHandle(ref, () => ({
    zoomIn: () => {
      const cy = cyRef.current;
      if (!cy) return;
      cy.zoom({
        level: cy.zoom() * 1.18,
        renderedPosition: {
          x: cy.width() / 2,
          y: cy.height() / 2
        }
      });
    },
    zoomOut: () => {
      const cy = cyRef.current;
      if (!cy) return;
      cy.zoom({
        level: cy.zoom() * 0.84,
        renderedPosition: {
          x: cy.width() / 2,
          y: cy.height() / 2
        }
      });
    },
    fit: () => cyRef.current?.fit(undefined, 80),
    center: () => cyRef.current?.center(),
    focusNode: (nodeId: string) => {
      const cy = cyRef.current;
      const node = cy?.getElementById(nodeId);
      if (!cy || !node || node.empty()) return;
      cy.animate(
        {
          center: {
            eles: node
          },
          zoom: Math.max(cy.zoom(), 1.18)
        },
        {
          duration: 420
        }
      );
      onSelectNode(nodeId);
    },
    runLayout
  }));

  useEffect(() => {
    if (!containerRef.current || cyRef.current) {
      return;
    }

    const cy = cytoscape({
      container: containerRef.current,
      elements: [],
      style: graphStyle(true),
      minZoom: 0.22,
      maxZoom: 2.6,
      wheelSensitivity: 0.22,
      textureOnViewport: true,
      hideEdgesOnViewport: false
    });

    cy.on("mouseover", "node", (event) => {
      const node = event.target;
      node.addClass("hovered");
      node.connectedEdges().addClass("highlighted");
      node.connectedEdges().connectedNodes().addClass("neighbor");
    });

    cy.on("mouseout", "node", (event) => {
      const node = event.target;
      node.removeClass("hovered");
      node.connectedEdges().removeClass("highlighted");
      node.connectedEdges().connectedNodes().removeClass("neighbor");
    });

    cy.on("tap", "node", (event) => {
      onSelectNodeRef.current(event.target.id());
    });

    cy.on("dbltap", "node", (event) => {
      onOpenPersonRef.current(event.target.id());
    });

    cyRef.current = cy;

    return () => {
      cy.destroy();
      cyRef.current = null;
    };
  }, []);

  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) {
      return;
    }

    cy.elements().remove();
    cy.add(elements);
    cy.style().fromJson(graphStyle(showLabels)).update();
    runLayout(layout);
  }, [elements, layout, showLabels]);

  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) {
      return;
    }

    cy.nodes().removeClass("active");
    if (selectedNodeId) {
      cy.getElementById(selectedNodeId).addClass("active");
    }
  }, [selectedNodeId]);

  return <div ref={containerRef} className="h-full w-full" aria-label="Interactive relationship graph" />;
});
