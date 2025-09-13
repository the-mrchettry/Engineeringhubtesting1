
"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  BookCopy,
  FileQuestion,
  Home,
  LogOut,
  Settings,
  ListPlus,
  FileText,
  Archive,
  Image,
  Trophy,
  KeyRound,
  Share2,
  ListOrdered,
} from "lucide-react"
import { useAuth } from "@/context/AuthContext"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar"
import { ModeToggle } from "@/components/common/mode-toggle"
import { UserNav } from "@/components/common/Header"

const menuItems = [
  {
    href: "/admin",
    icon: Home,
    label: "Dashboard",
  },
  {
    href: "/admin/images",
    icon: Image,
    label: "Image Management",
  },
  {
    href: "/admin/ctevt",
    icon: BookCopy,
    label: "CTEVT Resources",
  },
   {
    href: "/admin/ctevt/options",
    icon: ListOrdered,
    label: "CTEVT Options",
  },
  {
    href: "/admin/loksewa/leaderboard",
    icon: Trophy,
    label: "Quiz Leaderboard",
  },
  {
    href: "/admin/loksewa/quiz",
    icon: ListPlus,
    label: "Loksewa Quiz",
  },
  {
    href: "/admin/loksewa/mcqs",
    icon: FileText,
    label: "Loksewa MCQs",
  },
  {
    href: "/admin/loksewa/old-questions",
    icon: Archive,
    label: "Loksewa Old Questions",
  },
  {
    href: "/admin/settings",
    icon: Settings,
    label: "General Settings",
  },
  {
    href: "/admin/settings/api-keys",
    icon: KeyRound,
    label: "API Settings",
  },
  {
    href: "/admin/settings/socials",
    icon: Share2,
    label: "Social Links",
  },
]

function AdminLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { user, loading, logout } = useAuth()
  const router = useRouter()
  const { setOpenMobile } = useSidebar();

  React.useEffect(() => {
    // If the context is still loading, we don't do anything yet.
    if (loading) {
      return; 
    }

    if (pathname !== '/admin/login' && (!user || user.role !== 'admin')) {
      router.replace('/admin/login');
    }
  }, [user, loading, router, pathname]);

  // Don't render the layout on the login page or while loading or if user is not an admin.
  // This avoids a flash of the layout before the redirect happens.
  if (pathname === '/admin/login' || loading || !user || user.role !== 'admin') {
    return <>{children}</>;
  }
  
  const handleLogout = () => {
    logout()
    router.push('/admin/login')
  }

  const handleLinkClick = () => {
    setOpenMobile(false);
  }

  const getPageTitle = () => {
    const matchingItems = menuItems.filter(item => pathname.startsWith(item.href));
    if (matchingItems.length === 0) return "Dashboard";
    // Find the item with the longest href, which is the most specific match
    const currentItem = matchingItems.reduce((prev, curr) => 
        prev.href.length > curr.href.length ? prev : curr
    );
    return currentItem.label;
  }

  return (
    <>
      <Sidebar>
          <SidebarHeader>
              <div className="flex h-12 items-center justify-between p-2">
                  <Button variant="ghost" className="h-8 w-full justify-start px-2">
                      <span className="ml-2 font-bold">Admin Panel</span>
                  </Button>
                  <SidebarTrigger className="hidden md:flex" />
              </div>
          </SidebarHeader>
          <SidebarContent>
              <SidebarMenu>
                  {menuItems.map((item) => {
                      const isActive = item.href === '/admin' ? pathname === item.href : pathname.startsWith(item.href);
                      return (
                          <SidebarMenuItem key={item.href}>
                              <Link href={item.href} onClick={handleLinkClick}>
                                  <SidebarMenuButton
                                      isActive={isActive}
                                      tooltip={item.label}
                                  >
                                      <item.icon />
                                      <span>{item.label}</span>
                                  </SidebarMenuButton>
                              </Link>
                          </SidebarMenuItem>
                      )
                  })}
              </SidebarMenu>
          </SidebarContent>
            <SidebarFooter>
              <SidebarMenu>
                  <SidebarMenuItem>
                      <SidebarMenuButton onClick={handleLogout} tooltip="Logout">
                          <LogOut />
                          <span>Logout</span>
                      </SidebarMenuButton>
                  </SidebarMenuItem>
              </SidebarMenu>
          </SidebarFooter>
      </Sidebar>
      <SidebarInset>
          <header className="flex h-12 items-center justify-between border-b bg-background px-4">
              <div className="flex items-center gap-2">
                  <SidebarTrigger className="flex md:hidden" />
                  <h1 className="text-lg font-semibold">{getPageTitle()}</h1>
              </div>
              <div className="flex items-center gap-2">
                  <ModeToggle />
                  <Button asChild variant="outline" size="icon">
                      <Link href="/">
                          <Home className="h-4 w-4"/>
                          <span className="sr-only">Back to site</span>
                      </Link>
                  </Button>
                  <UserNav />
              </div>
          </header>
          <main className="flex-1 p-4 md:p-6">{children}</main>
      </SidebarInset>
    </>
  )
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <SidebarProvider>
      <AdminLayoutContent>{children}</AdminLayoutContent>
    </SidebarProvider>
  )
}
