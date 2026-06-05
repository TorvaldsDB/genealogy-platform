"use client";

import type { CytoscapeGraph } from "@kinweave/types";
import { useParams } from "next/navigation";
import { useQuery } from "urql";
import { AlertCircle } from "lucide-react";
import { AppShell } from "@/components/app/app-shell";
import { FamilyTreeExplorer } from "@/components/family-tree/family-tree-explorer";
import { GRAPH_QUERY } from "@/lib/graphql";
import { useRequireAuth } from "@/lib/use-require-auth";
import { Skeleton } from "@kinweave/ui";

interface GraphResponse {
  graph: CytoscapeGraph;
}

export default function TreePage() {
  const params = useParams<{ id: string }>();
  const personId = params.id;
  const { authenticated, hydrated } = useRequireAuth();
  const [{ data, fetching, error }] = useQuery<GraphResponse>({
    query: GRAPH_QUERY,
    variables: { personId },
    pause: !hydrated || !authenticated || !personId
  });

  return (
    <AppShell>
      {fetching ? (
        <div className="grid h-[calc(100vh-4rem)] grid-cols-1 gap-0 lg:grid-cols-[1fr_340px]">
          <Skeleton className="h-full rounded-none" />
          <Skeleton className="hidden h-full rounded-none lg:block" />
        </div>
      ) : error ? (
        <div className="m-6 flex items-center gap-3 rounded-md border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          <AlertCircle className="h-4 w-4" />
          {error.message}
        </div>
      ) : data?.graph ? (
        <FamilyTreeExplorer graph={data.graph} focusId={personId} />
      ) : null}
    </AppShell>
  );
}
