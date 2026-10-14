import {
  Crown,
  Home,
  MessageCircle,
  Newspaper,
  Swords,
  Users,
  Shield,
} from "lucide-react";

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

const mainItems = [
  { title: "صفحه اصلی", url: "/", icon: Home },
  { title: "رده‌بندی هیروها", url: "/hero-tier", icon: Crown },
  { title: "همه هیروها", url: "/heroes", icon: Users },
  { title: "کانتر پیک", url: "/counter-pick", icon: Swords },
  { title: "امبلم‌ها", url: "/emblem", icon: Shield },
  { title: "دستیار MLBB", url: "/ai-chat", icon: MessageCircle },
  { title: "وبلاگ", url: "/blog", icon: Newspaper },
];

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar side="right" variant="sidebar" collapsible="icon" {...props}>
      <SidebarHeader className="border-b border-dc-line pb-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="group h-auto py-3 data-[slot=sidebar-menu-button]:p-2! group-data-[collapsible=icon]:justify-center"
            >
              <Link
                href="/"
                className="flex items-center gap-3 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0"
              >
                <Image
                  src="/icon.svg"
                  alt=""
                  width={34}
                  height={34}
                  className="shrink-0"
                />
                <span className="flex flex-col gap-0.5 group-data-[collapsible=icon]:hidden">
                  <span className="font-display text-sm font-bold text-dc-sand sm:inline">
                    لجـندز بیس
                  </span>
                  <span className="text-[10px] text-dc-muted">
                    مرجع فارسی موبایل لجندز
                  </span>
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="py-4">
        <SidebarGroup>
          <SidebarGroupLabel className="mb-2 px-3 text-xs font-medium text-dc-muted group-data-[collapsible=icon]:hidden">
            منوی اصلی
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-0.5 px-2">
              {mainItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    className="group/item h-10 border-s-2 border-transparent transition-colors hover:bg-dc-raised data-[active=true]:border-s-dc-amber data-[active=true]:bg-dc-raised data-[active=true]:text-dc-amber group-data-[collapsible=icon]:justify-center"
                  >
                    <Link
                      href={item.url}
                      className="flex items-center gap-3 text-dc-muted group-hover/item:text-dc-sand group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0"
                    >
                      <item.icon
                        className="size-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="text-sm font-medium group-data-[collapsible=icon]:hidden">
                        {item.title}
                      </span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-dc-line p-4 group-data-[collapsible=icon]:hidden">
        <p className="text-xs text-dc-muted">داده‌ها از هر پچ به‌روز می‌شود.</p>
      </SidebarFooter>
    </Sidebar>
  );
}
