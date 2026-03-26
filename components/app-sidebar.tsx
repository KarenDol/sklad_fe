"use client"

import { usePathname, useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { ROLE_LABELS } from "@/lib/types"
import { defaultAppPath } from "@/lib/dashboard-nav"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  LayoutDashboard,
  Package,
  Users,
  ShoppingCart,
  ClipboardList,
  UserCog,
  Warehouse,
  LogOut,
  ChevronsUpDown,
} from "lucide-react"

interface NavItem {
  title: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  roles: string[]
}

const navItems: NavItem[] = [
  {
    title: "Главная",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: ["admin", "senior_manager"],
  },
  {
    title: "Товары",
    href: "/dashboard/products",
    icon: Package,
    roles: ["admin", "manager", "senior_manager", "storage_manager"],
  },
  {
    title: "Клиенты",
    href: "/dashboard/clients",
    icon: Users,
    roles: ["admin", "manager", "senior_manager"],
  },
  {
    title: "Заказы",
    href: "/dashboard/orders",
    icon: ShoppingCart,
    roles: ["admin", "manager", "senior_manager", "storage_manager", "courier"],
  },
  {
    title: "Сборка на сегодня",
    href: "/dashboard/pickup",
    icon: ClipboardList,
    roles: ["admin", "manager", "storage_manager"],
  },
  {
    title: "Пользователи",
    href: "/dashboard/users",
    icon: UserCog,
    roles: ["admin"],
  },
]

export function AppSidebar() {
  const { user, logout } = useAuth()
  const pathname = usePathname()
  const router = useRouter()

  if (!user) return null

  const homeHref = defaultAppPath(user.role)

  const visibleItems = navItems.filter(
    (item) => user.role === "admin" || item.roles.includes(user.role)
  )

  function handleLogout() {
    logout()
    router.replace("/login")
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <a href={homeHref}>
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <Warehouse className="size-4" />
                </div>
                <div className="flex flex-col gap-0.5 leading-none">
                  <span className="font-semibold">Склад</span>
                  <span className="text-xs text-sidebar-foreground/70">
                    Управление товарами
                  </span>
                </div>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Навигация</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {visibleItems.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/dashboard" && pathname.startsWith(item.href))
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={item.title}
                    >
                      <a href={item.href}>
                        <item.icon className="size-4" />
                        <span>{item.title}</span>
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size="lg"
                  className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                >
                  <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-accent text-sidebar-accent-foreground">
                    <span className="text-sm font-semibold">
                      {user.full_name.charAt(0)}
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5 leading-none text-left">
                    <span className="text-sm font-medium truncate max-w-[140px]">
                      {user.full_name}
                    </span>
                    <span className="text-xs text-sidebar-foreground/60">
                      {ROLE_LABELS[user.role]}
                    </span>
                  </div>
                  <ChevronsUpDown className="ml-auto size-4" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-[--radix-dropdown-menu-trigger-width] min-w-56"
                side="top"
                align="start"
              >
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 size-4" />
                  Выйти
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
