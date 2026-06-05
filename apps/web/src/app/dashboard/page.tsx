"use client";

import type { Person } from "@kinweave/types";
import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "urql";
import { Activity, GitBranch, Network, Plus, UsersRound } from "lucide-react";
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
  Skeleton
} from "@kinweave/ui";
import { AppShell } from "@/components/app/app-shell";
import { PersonAvatar } from "@/components/app/person-avatar";
import { PersonForm, type PersonFormValues } from "@/components/forms/person-form";
import { CREATE_PERSON_MUTATION, PERSONS_QUERY } from "@/lib/graphql";
import { formatBirthDate, personName } from "@/lib/format";
import { useRequireAuth } from "@/lib/use-require-auth";
import { usePersonStore } from "@/stores/person-store";

interface PersonsResponse {
  persons: Person[];
}

interface CreatePersonResponse {
  createPerson: Person;
}

export default function DashboardPage() {
  const { authenticated } = useRequireAuth();
  const [dialogOpen, setDialogOpen] = useState(false);
  const rememberPersons = usePersonStore((state) => state.rememberPersons);
  const [{ data, fetching, error }, reexecutePersons] = useQuery<PersonsResponse>({
    query: PERSONS_QUERY,
    pause: !authenticated
  });
  const [{ fetching: creating }, createPerson] = useMutation<CreatePersonResponse, { input: PersonFormValues }>(CREATE_PERSON_MUTATION);
  const persons = useMemo(() => data?.persons ?? [], [data?.persons]);
  const focusPerson = persons[0];

  useEffect(() => {
    rememberPersons(persons);
  }, [persons, rememberPersons]);

  const stats = useMemo(
    () => [
      { label: "People", value: persons.length, icon: UsersRound },
      { label: "Collaborators", value: "Shared", icon: Activity },
      { label: "View modes", value: "Graph + Tree", icon: GitBranch }
    ],
    [persons.length]
  );

  const handleCreate = async (values: PersonFormValues) => {
    const result = await createPerson({
      input: {
        ...values,
        lastName: values.lastName || undefined,
        birthDate: values.birthDate || undefined,
        avatarUrl: values.avatarUrl || undefined
      }
    });

    if (!result.error) {
      setDialogOpen(false);
      reexecutePersons({ requestPolicy: "network-only" });
    }
  };

  return (
    <AppShell>
      <div className="mx-auto flex max-w-7xl flex-col gap-6 p-4 md:p-6">
        <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-lg border bg-card p-6">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <Badge variant="calm">Collaborative family workspace</Badge>
              <h1 className="mt-4 text-3xl font-semibold tracking-normal">KinWeave dashboard</h1>
              <p className="mt-2 max-w-2xl text-muted-foreground">
                Manage people, connect relationships, and jump into the graph or family tree when you want the structure to make itself visible.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4" />
                    Create person
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create person</DialogTitle>
                    <DialogDescription>Add a person to the shared relationship tree.</DialogDescription>
                  </DialogHeader>
                  <PersonForm submitLabel="Create person" loading={creating} onSubmit={handleCreate} />
                </DialogContent>
              </Dialog>
              {focusPerson ? (
                <>
                  <Button variant="outline" asChild>
                    <Link href={`/graph/${focusPerson.id}`}>
                      <Network className="h-4 w-4" />
                      Open graph
                    </Link>
                  </Button>
                  <Button variant="outline" asChild>
                    <Link href={`/tree/${focusPerson.id}`}>
                      <GitBranch className="h-4 w-4" />
                      Open tree
                    </Link>
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="outline" disabled>
                    <Network className="h-4 w-4" />
                    Open graph
                  </Button>
                  <Button variant="outline" disabled>
                    <GitBranch className="h-4 w-4" />
                    Open tree
                  </Button>
                </>
              )}
            </div>
          </div>
        </motion.section>

        <div className="grid gap-4 md:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0">
                  <CardDescription>{stat.label}</CardDescription>
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-semibold">{stat.value}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <section className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <Card>
            <CardHeader>
              <CardTitle>Recent persons</CardTitle>
              <CardDescription>Open a profile to edit details or attach new relationships.</CardDescription>
            </CardHeader>
            <CardContent>
              {fetching ? (
                <div className="space-y-3">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <Skeleton key={index} className="h-16 w-full" />
                  ))}
                </div>
              ) : error ? (
                <p className="rounded-md border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">{error.message}</p>
              ) : persons.length > 0 ? (
                <div className="divide-y rounded-md border">
                  {persons.map((person) => (
                    <Link key={person.id} href={`/person/${person.id}`} className="flex items-center gap-4 p-4 transition hover:bg-accent">
                      <PersonAvatar person={person} className="h-11 w-11" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{personName(person)}</p>
                        <p className="text-sm text-muted-foreground">{formatBirthDate(person.birthDate)}</p>
                      </div>
                      <Badge variant="secondary">{person.gender ?? "unknown"}</Badge>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="rounded-md border border-dashed p-8 text-center">
                  <p className="font-medium">No people yet</p>
                  <p className="mt-2 text-sm text-muted-foreground">Create the first person to start weaving the family tree.</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle>Quick graph access</CardTitle>
              <CardDescription>The graph page remains available for relationship exploration.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="graph-grid rounded-lg bg-[#171412] p-5 text-white">
                <div className="mb-20 flex items-center gap-2 text-sm text-white/70">
                  <Network className="h-4 w-4" />
                  Cytoscape graph
                </div>
                <div className="space-y-3">
                  <p className="text-2xl font-semibold">Open a living family network.</p>
                  <p className="text-sm leading-6 text-white/62">Pan, zoom, highlight relationships, and inspect connected people visually.</p>
                </div>
                {focusPerson ? (
                  <Button className="mt-6 w-full" asChild>
                    <Link href={`/graph/${focusPerson.id}`}>Launch graph</Link>
                  </Button>
                ) : (
                  <Button className="mt-6 w-full" disabled>
                    Launch graph
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </AppShell>
  );
}
