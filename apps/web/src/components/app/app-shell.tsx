"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { GitBranch, LayoutDashboard, LogOut, Moon, Network, Search, Sun, UserRoundPlus } from "lucide-react";
import { Button, cn, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, Separator } from "@kinweave/ui";
import { useSyncExternalStore } from "react";
import { useAuthStore } from "@/stores/auth-store";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/graph/p-elena", label: "Demo graph", icon: Network },
  { href: "/tree/p-elena", label: "Demo tree", icon: GitBranch }
];

function subscribeToMounted() {
  return () => {};
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribeToMounted,
    () => true,
    () => false
  );
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const themeIcon = !mounted ? (
    <span className="h-4 w-4" aria-hidden />
  ) : theme === "dark" ? (
    <Moon className="h-4 w-4" />
  ) : (
    <Sun className="h-4 w-4" />
  );

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r bg-card/80 backdrop-blur xl:block">
        <div className="flex h-16 items-center gap-3 px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground shadow-glow">
            <GitBranch className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold">KinWeave</p>
            <p className="text-xs text-muted-foreground">Relationship graph</p>
          </div>
        </div>
        <Separator />
        <nav className="space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground transition hover:bg-accent hover:text-accent-foreground",
                  active && "bg-accent text-accent-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="absolute bottom-0 left-0 right-0 border-t p-4">
          <div className="rounded-md bg-muted/60 p-3">
            <p className="truncate text-sm font-medium">{user?.email ?? "Signed in"}</p>
            <p className="mt-1 text-xs text-muted-foreground">Shared graph workspace</p>
          </div>
        </div>
      </aside>

      <div className="xl:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-background/82 px-4 backdrop-blur md:px-6">
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="flex items-center gap-2 xl:hidden">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <GitBranch className="h-4 w-4" />
              </div>
              <span className="font-semibold">KinWeave</span>
            </Link>
            <Button variant="outline" className="hidden min-w-72 justify-start text-muted-foreground md:flex">
              <Search className="h-4 w-4" />
              Search people and relationships
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" asChild>
              <Link href="/dashboard">
                <UserRoundPlus className="h-4 w-4" />
                <span className="hidden sm:inline">Create person</span>
              </Link>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Open user menu">
                  {themeIcon}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
                  Toggle theme
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    logout();
                    router.replace("/login");
                  }}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main>{children}</main>
      </div>
    </div>
  );
}

