"use client"

import * as React from "react"
import {
  Home,
  FileText,
  Receipt,
  BarChart3,
  Settings,
  Zap,
} from "lucide-react"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import { TeamSwitcher } from "@/components/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"

// NeonFlow application data
const data = {
  user: {
    name: "Demo User",
    email: "demo@neonflow.com",
    avatar: "",
  },
  teams: [
    {
      name: "NeonFlow Demo",
      logo: Zap,
      plan: "Free",
    },
  ],
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: Home,
      isActive: true,
    },
    {
      title: "Invoices",
      url: "/invoices",
      icon: FileText,
      items: [
        {
          title: "All Invoices",
          url: "/invoices",
        },
        {
          title: "Create Invoice",
          url: "/invoices/create",
        },
      ],
    },
    {
      title: "Expenses",
      url: "/expenses",
      icon: Receipt,
      items: [
        {
          title: "All Expenses",
          url: "/expenses",
        },
        {
          title: "Log Expense",
          url: "/expenses/create",
        },
      ],
    },
    {
      title: "Reports",
      url: "/reports",
      icon: BarChart3,
      items: [
        {
          title: "Financial Summary",
          url: "/reports",
        },
        {
          title: "Tax Reports",
          url: "/reports/tax",
        },
      ],
    },
    {
      title: "Currency Converter",
      url: "/currency",
      icon: Zap,
    },
    {
      title: "Settings",
      url: "/settings",
      icon: Settings,
      items: [
        {
          title: "Profile",
          url: "/settings/profile",
        },
        {
          title: "Business",
          url: "/settings/business",
        },
        {
          title: "Integrations",
          url: "/settings/integrations",
        },
      ],
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
