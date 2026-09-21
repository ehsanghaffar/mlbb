import { Crown, Home, Newspaper, Swords, BarChart3, BookOpen, Sparkles, Users, Shield } from "lucide-react";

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
} from "@mlbb/ui/components/sidebar";
import Link from "next/link";
import Image from "next/image";
import { Badge } from "@mlbb/ui/components/badge";

// Menu items with categories
const mainItems = [
  {
    title: "صفحه اصلی",
    url: "/",
    icon: Home,
    color: "text-cyan-400",
    bgColor: "bg-cyan-500/10",
  },
  {
    title: "رده‌بندی هیروها",
    url: "/hero-tier",
    icon: Crown,
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
  },
  {
    title: "همه هیروها",
    url: "/heroes",
    icon: Users,
    color: "text-cyan-300",
    bgColor: "bg-cyan-500/10",
  },
  {
    title: "کانتر پیک",
    url: "/counter-pick",
    icon: Swords,
    color: "text-threat-coral",
    bgColor: "bg-threat-coral/10",
  },
  {
    title: "امبلم‌ها",
    url: "/emblem",
    icon: Shield,
    color: "text-amber-300",
    bgColor: "bg-amber-500/10",
  },
  {
    title: "وبلاگ",
    url: "/blog",
    icon: Newspaper,
    color: "text-blue-400",
    bgColor: "bg-blue-500/10",
  },
];

const comingSoonItems = [
  {
    title: "آمار و ارقام",
    url: "#",
    icon: BarChart3,
    color: "text-green-400",
    bgColor: "bg-green-500/10",
  },
  {
    title: "راهنمای بیلد",
    url: "#",
    icon: BookOpen,
    color: "text-pink-400",
    bgColor: "bg-pink-500/10",
  },
];

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar side="right" variant="sidebar" collapsible="icon" {...props}>
      {/* Header */}
      <SidebarHeader className="border-b border-white/10 pb-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="group h-auto py-3 data-[slot=sidebar-menu-button]:p-2! group-data-[collapsible=icon]:justify-center"
            >
              <Link href="/" className="flex items-center gap-3 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0">
                <div className="relative shrink-0">
                  <Image
                    src="/icon.svg"
                    alt="MLBB Hub Logo"
                    width={36}
                    height={36}
                  />
                </div>
                <div className="flex flex-col gap-0.5 group-data-[collapsible=icon]:hidden">
                  <span className="hidden text-sm font-bold text-white sm:inline lg:text-base">
                    لجـندز بیس
                  </span>
                  <span className="text-[10px] text-muted-foreground">مرجع فارسی موبایل لجندز</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      {/* Main Content */}
      <SidebarContent className="py-4">
        {/* Main Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel className="mb-2 px-3 text-[10px] font-semibold text-muted-foreground/70 group-data-[collapsible=icon]:hidden">
            منوی اصلی
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1 px-2">
              {mainItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    className="group/item h-10 rounded-md border border-transparent transition-colors hover:border-white/10 hover:bg-white/5 data-[active=true]:border-cyan-500/30 data-[active=true]:bg-cyan-500/10 group-data-[collapsible=icon]:justify-center"
                  >
                    <Link href={item.url} className="flex items-center gap-3 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0">
                      <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${item.bgColor} transition-colors group-hover/item:scale-105`}>
                        <item.icon className={`h-4 w-4 ${item.color}`} />
                      </div>
                      <span className="text-sm font-medium text-white/90 transition-colors group-hover/item:text-white group-data-[collapsible=icon]:hidden">
                        {item.title}
                      </span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Coming Soon Section */}
        <SidebarGroup className="mt-4">
          <SidebarGroupLabel className="mb-2 flex items-center gap-2 px-3 text-[10px] font-semibold text-muted-foreground/70 group-data-[collapsible=icon]:hidden">
            <span>بزودی</span>
            <Sparkles className="h-3 w-3 text-purple-400" />
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1 px-2">
              {comingSoonItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    disabled
                    className="group/item h-10 cursor-not-allowed rounded-md opacity-50 transition-opacity duration-200 group-data-[collapsible=icon]:justify-center"
                  >
                    <div className="flex items-center gap-3 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0">
                      <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${item.bgColor}`}>
                        <item.icon className={`h-4 w-4 ${item.color}`} />
                      </div>
                      <span className="text-sm font-medium text-white/70 group-data-[collapsible=icon]:hidden">{item.title}</span>
                    </div>
                    <Badge variant="outline" className="ms-auto border-white/10 bg-white/5 px-1.5 py-0 text-[9px] text-muted-foreground group-data-[collapsible=icon]:hidden">
                      بزودی
                    </Badge>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer */}
      <SidebarFooter className="border-t border-white/10 p-4 group-data-[collapsible=icon]:hidden">
        <div className="flex items-center gap-2 border border-cyan-500/20 bg-cyan-500/5 p-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-cyan-500/20">
            <Sparkles className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="flex-1">
            <p className="text-xs font-medium text-white">نسخه ۲.۰</p>
            <p className="text-[10px] text-muted-foreground">متا جدید</p>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
