"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  ListChecks,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  Plus,
  ShieldAlert,
  FolderOpen,
} from "lucide-react";

import { Logo } from "@/components/logo";
import { Avatar } from "@/components/avatar";
import { OrgSwitcher } from "@/components/OrgSwitcher";
import { CommandPalette } from "@/components/CommandPalette";
import { NotificationsPopover } from "@/components/NotificationsPopover";
import { cn } from "@/lib/utils";

interface DashboardShellProps {
  children: React.ReactNode;
  user: any;
  memberships: any[];
  activeOrgId: string;
}

export function DashboardShell({
  children,
  user,
  memberships,
  activeOrgId,
}: DashboardShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();

  const NAV = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true },
    { href: "/rooms", label: "Rooms & Meetings", icon: FolderOpen },
    { href: "/organizations/new", label: "Organizations", icon: Building2 },
    { href: "/tasks", label: "Global Tasks", icon: ListChecks },
    { href: "/decisions", label: "Decisions & Risks", icon: ShieldAlert },
    { href: "/settings/integrations", label: "Integrations", icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      {/* Sidebar */}
      <aside
        className={cn(
          "relative z-40 flex flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-300 ease-out shrink-0",
          collapsed ? "w-16" : "w-64"
        )}
      >
        {/* Sidebar Header */}
        <div
          className={cn(
            "flex h-14 items-center border-b border-sidebar-border",
            collapsed ? "justify-center px-2" : "justify-between px-5"
          )}
        >
          {!collapsed && <Logo />}
          <button
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-sidebar-accent hover:text-foreground transition"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Org Switcher */}
        {!collapsed && memberships && memberships.length > 0 && (
          <div className="py-2 border-b border-sidebar-border bg-sidebar/50">
            <OrgSwitcher memberships={memberships} activeOrgId={activeOrgId} />
          </div>
        )}

        {/* Nav Links */}
        <nav className={cn("flex-1 py-4 space-y-1 overflow-y-auto", collapsed ? "px-2" : "px-3")}>
          {NAV.map((n) => {
            const active = n.exact
              ? pathname === n.href
              : pathname.startsWith(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                title={collapsed ? n.label : undefined}
                className={cn(
                  "group flex items-center rounded-xl text-sm transition font-medium",
                  collapsed ? "justify-center h-10 w-10 mx-auto" : "gap-3 px-3.5 py-2.5",
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-xs font-semibold"
                    : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground"
                )}
              >
                <n.icon
                  className={cn(
                    "h-4 w-4 shrink-0 transition-colors",
                    active ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                  )}
                />
                {!collapsed && <span>{n.label}</span>}
                {!collapsed && active && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer / Profile */}
        <div className={cn("border-t border-sidebar-border bg-sidebar/50", collapsed ? "p-2" : "p-3")}>
          {collapsed ? (
            <Link
              href="/rooms/new"
              title="New meeting / Room"
              className="grid h-10 w-10 mx-auto place-items-center rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition shadow-sm mb-2"
            >
              <Plus className="h-4 w-4" />
            </Link>
          ) : (
            <Link
              href="/rooms/new"
              className="flex items-center justify-center gap-2 rounded-xl bg-primary px-3 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 transition shadow-sm mb-3"
            >
              <Plus className="h-4 w-4" /> New Meeting Room
            </Link>
          )}

          <div
            className={cn(
              "flex items-center justify-between rounded-xl p-1.5 bg-card/60 border border-sidebar-border",
              collapsed ? "flex-col gap-2" : "gap-2"
            )}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Avatar
                user={{
                  name: user?.user_metadata?.full_name || user?.email || "User",
                  email: user?.email,
                }}
                size={30}
              />
              {!collapsed && (
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-semibold text-foreground">
                    {user?.user_metadata?.full_name || user?.email?.split("@")[0] || "User"}
                  </div>
                  <div className="truncate text-[10px] text-muted-foreground">
                    {user?.email}
                  </div>
                </div>
              )}
            </div>
            <form action="/auth/signout" method="post">
              <button
                type="submit"
                title="Sign Out"
                className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden bg-background">
        <header className="h-14 border-b border-border bg-background/80 backdrop-blur-md flex items-center justify-between px-6 shrink-0 z-10 sticky top-0">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">Workspace</span>
            <span>/</span>
            <span className="capitalize">
              {pathname === "/"
                ? "Dashboard"
                : pathname.split("/")[1]?.replace("-", " ") || "Dashboard"}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <CommandPalette />
            <NotificationsPopover />
          </div>
        </header>

        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
