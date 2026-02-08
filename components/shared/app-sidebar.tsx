"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, FolderKanban } from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { useIdentity } from "@/hooks/use-identity";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const items = [
  {
    title: "Dashboard",
    url: "/",
    icon: LayoutDashboard,
  },
  {
    title: "Topics",
    url: "/topics",
    icon: FolderKanban,
  },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { userName, setUserName } = useIdentity();

  return (
    <Sidebar>
      <SidebarHeader className="py-4 px-6 border-b">
        <Link
          href="/"
          className="flex items-center gap-2 font-bold text-xl tracking-tight"
        >
          <span className="bg-primary text-primary-foreground p-1 rounded">
            QA
          </span>
          <span>Dashboard</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={pathname === item.url}>
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4 border-t">
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-secondary font-bold text-sm">
              {userName ? userName.charAt(0).toUpperCase() : "?"}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col overflow-hidden">
            <span
              className="text-sm font-medium leading-none truncate"
              title={userName || "Anonymous"}
            >
              {userName || "Anonymous"}
            </span>
            <button
              onClick={() => {
                const newName = prompt("Enter new name:", userName || "");
                if (newName?.trim()) {
                  setUserName(newName.trim());
                }
              }}
              className="text-xs text-muted-foreground hover:underline text-left mt-1"
            >
              Change name
            </button>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
