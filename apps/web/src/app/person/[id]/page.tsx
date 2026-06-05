"use client";

import type { Person, PersonProfile, Relationship } from "@kinweave/types";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { useState } from "react";
import { useMutation, useQuery } from "urql";
import { ArrowRight, CalendarDays, GitBranch, Network, Pencil, Plus } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Separator,
  Skeleton
} from "@kinweave/ui";
import { AppShell } from "@/components/app/app-shell";
import { PersonAvatar } from "@/components/app/person-avatar";
import { PersonForm, type PersonFormValues } from "@/components/forms/person-form";
import { RelationshipForm, type RelationshipFormValues } from "@/components/forms/relationship-form";
import { CREATE_RELATIONSHIP_MUTATION, PERSON_QUERY, PERSONS_QUERY, UPDATE_PERSON_MUTATION } from "@/lib/graphql";
import { formatBirthDate, personName, relationLabel } from "@/lib/format";
import { useRequireAuth } from "@/lib/use-require-auth";

interface PersonResponse {
  person: PersonProfile;
}

interface PersonsResponse {
  persons: Person[];
}

interface UpdatePersonResponse {
  updatePerson: Person;
}

interface CreateRelationshipResponse {
  createRelationship: Relationship;
}

function MiniGraphPreview({ person }: { person: PersonProfile }) {
  const connected = person.connectedPeople.slice(0, 5);

  return (
    <div className="graph-grid relative h-72 overflow-hidden rounded-lg bg-[#171412] p-5 text-white">
      <div className="absolute left-1/2 top-1/2 z-10 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-amber-300 bg-emerald-500/20 text-sm font-semibold shadow-glow">
        {person.firstName}
      </div>
      {connected.map((connectedPerson, index) => {
        const angle = (index / Math.max(connected.length, 1)) * Math.PI * 2;
        const x = 50 + Math.cos(angle) * 32;
        const y = 50 + Math.sin(angle) * 32;
        return (
          <div key={connectedPerson.id}>
            <div
              className="absolute h-px origin-left bg-white/18"
              style={{
                left: "50%",
                top: "50%",
                width: "32%",
                transform: `rotate(${angle}rad)`
              }}
            />
            <Link
              href={`/person/${connectedPerson.id}`}
              className="absolute z-10 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-emerald-200/60 bg-white/10 text-xs font-semibold backdrop-blur transition hover:border-white hover:bg-white/16"
              style={{
                left: `${x}%`,
                top: `${y}%`
              }}
            >
              {connectedPerson.firstName}
            </Link>
          </div>
        );
      })}
      <Button className="absolute bottom-5 right-5" asChild>
        <Link href={`/graph/${person.id}`}>
          Open graph
          <ArrowRight className="h-4 w-4" />
        </Link>
      </Button>
    </div>
  );
}

export default function PersonDetailPage() {
  const params = useParams<{ id: string }>();
  const personId = params.id;
  const { authenticated } = useRequireAuth();
  const [editOpen, setEditOpen] = useState(false);
  const [{ data, fetching, error }, reexecutePerson] = useQuery<PersonResponse>({
    query: PERSON_QUERY,
    variables: { id: personId },
    pause: !authenticated || !personId
  });
  const [{ data: peopleData }, reexecutePeople] = useQuery<PersonsResponse>({
    query: PERSONS_QUERY,
    pause: !authenticated
  });
  const [{ fetching: updating }, updatePerson] = useMutation<UpdatePersonResponse, { input: PersonFormValues & { id: string } }>(UPDATE_PERSON_MUTATION);
  const [{ fetching: connecting }, createRelationship] = useMutation<CreateRelationshipResponse, { input: { sourceId: string; targetId: string; relationType: RelationshipFormValues["relationType"] } }>(
    CREATE_RELATIONSHIP_MUTATION
  );

  const person = data?.person;
  const people = peopleData?.persons ?? [];

  const handleUpdate = async (values: PersonFormValues) => {
    const result = await updatePerson({
      input: {
        id: personId,
        ...values,
        lastName: values.lastName || undefined,
        birthDate: values.birthDate || undefined,
        avatarUrl: values.avatarUrl || undefined
      }
    });

    if (!result.error) {
      setEditOpen(false);
      reexecutePerson({ requestPolicy: "network-only" });
      reexecutePeople({ requestPolicy: "network-only" });
    }
  };

  const handleCreateRelationship = async (values: RelationshipFormValues) => {
    const result = await createRelationship({
      input: {
        sourceId: personId,
        targetId: values.targetId,
        relationType: values.relationType
      }
    });

    if (!result.error) {
      reexecutePerson({ requestPolicy: "network-only" });
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl p-4 md:p-6">
        {fetching ? (
          <div className="space-y-5">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-96 w-full" />
          </div>
        ) : error ? (
          <p className="rounded-md border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">{error.message}</p>
        ) : person ? (
          <div className="space-y-6">
            <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-lg border bg-card p-6">
              <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                <div className="flex items-center gap-5">
                  <PersonAvatar person={person} className="h-20 w-20 text-xl" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="calm">Person node</Badge>
                      <Badge variant="secondary">{person.gender ?? "unknown"}</Badge>
                    </div>
                    <h1 className="mt-3 text-3xl font-semibold tracking-normal">{personName(person)}</h1>
                    <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                      <CalendarDays className="h-4 w-4" />
                      {formatBirthDate(person.birthDate)}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Dialog open={editOpen} onOpenChange={setEditOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline">
                        <Pencil className="h-4 w-4" />
                        Edit profile
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Edit person</DialogTitle>
                        <DialogDescription>Update profile details for this graph node.</DialogDescription>
                      </DialogHeader>
                      <PersonForm person={person} loading={updating} onSubmit={handleUpdate} />
                    </DialogContent>
                  </Dialog>
                  <Button variant="outline" asChild>
                    <Link href={`/graph/${person.id}`}>
                      <Network className="h-4 w-4" />
                      Open graph
                    </Link>
                  </Button>
                  <Button asChild>
                    <Link href={`/tree/${person.id}`}>
                      <GitBranch className="h-4 w-4" />
                      Open tree
                    </Link>
                  </Button>
                </div>
              </div>
            </motion.section>

            <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Relationships</CardTitle>
                    <CardDescription>Incoming and outgoing family edges attached to this person.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {person.relationships.length > 0 ? (
                      <div className="divide-y rounded-md border">
                        {person.relationships.map((relationship) => {
                          const other = relationship.sourceId === person.id ? relationship.target : relationship.source;
                          if (!other) {
                            return null;
                          }

                          return (
                            <Link key={relationship.id} href={`/person/${other.id}`} className="flex items-center gap-4 p-4 transition hover:bg-accent">
                              <PersonAvatar person={other} className="h-10 w-10" />
                              <div className="min-w-0 flex-1">
                                <p className="truncate font-medium">{personName(other)}</p>
                                <p className="text-sm text-muted-foreground">
                                  {relationship.sourceId === person.id ? "Outgoing" : "Incoming"} edge
                                </p>
                              </div>
                              <Badge variant="outline">{relationLabel(relationship.relationType)}</Badge>
                            </Link>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="rounded-md border border-dashed p-8 text-center">
                        <p className="font-medium">No relationships yet</p>
                        <p className="mt-2 text-sm text-muted-foreground">Use the relationship editor to connect this person to the graph.</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Graph preview</CardTitle>
                    <CardDescription>A compact local view of connected people.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <MiniGraphPreview person={person} />
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Plus className="h-5 w-5" />
                      Relationship editor
                    </CardTitle>
                    <CardDescription>Create a family edge from {person.firstName} to another person.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <RelationshipForm people={people} currentPersonId={person.id} loading={connecting} onSubmit={handleCreateRelationship} />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <GitBranch className="h-5 w-5" />
                      Connected people
                    </CardTitle>
                    <CardDescription>People immediately adjacent to this node.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {person.connectedPeople.length > 0 ? (
                      person.connectedPeople.map((connectedPerson) => (
                        <Link key={connectedPerson.id} href={`/person/${connectedPerson.id}`} className="flex items-center gap-3 rounded-md border p-3 transition hover:bg-accent">
                          <PersonAvatar person={connectedPerson} className="h-9 w-9" />
                          <span className="font-medium">{personName(connectedPerson)}</span>
                        </Link>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground">No connected people yet.</p>
                    )}
                  </CardContent>
                </Card>
                <Separator />
                <p className="text-xs leading-5 text-muted-foreground">
                  MVP collaboration is shared database editing: every authenticated user works on the same graph and can maintain person and relationship records.
                </p>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </AppShell>
  );
}
