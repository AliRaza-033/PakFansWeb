import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

import { FileText, Home, Wallet, Receipt } from "lucide-react"

const items = [
  {
    title: "Home",
    url: "/account-manager",
    icon: Home,
  },
  {
    title: "Accounts",
    url: "/account-manager/accounts",
    icon: Wallet,
  },
  {
    title: "Ledgers",
    url: "/account-manager/ledgers",
    icon: FileText,
  },
  {
    title: "Receipts",
    url: "/account-manager/receipts",
    icon: Receipt,
  },
]

export function AppSidebar() {
  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Account Manager</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <a href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}