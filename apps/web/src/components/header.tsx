import { Search } from "lucide-react";
import Link from "next/link";
import { authApi } from "@mlbb/api-client/endpoints";
import { NavUser } from "./nav-user";
import Image from "next/image";
import SignInButton from "./sign-in";
import { SidebarTrigger } from "@mlbb/ui/components/sidebar";
import { Input } from "@mlbb/ui/components/input";

export async function Header() {
  let session = null;
  try {
    session = await authApi.getSession();
  } catch (error) {
    console.error("Failed to get session:", error);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-deep-navy/95 backdrop-blur-xl">

      <div className="relative flex h-14 items-center px-4 sm:h-16 lg:px-6">
        <div className="flex w-full mx-auto flex-row items-center justify-between gap-3 md:gap-6">
          {/* Sidebar toggle - top right (start in RTL, matches side="right") */}
          <SidebarTrigger className="shrink-0 text-muted-foreground hover:text-foreground" />

          {/* Logo */}
          <Link
            href="/"
            className="group flex items-center gap-2.5 transition-opacity hover:opacity-90"
          >
            <div className="relative">
              <Image
                src="/icon.svg"
                alt="MLBB Hub"
                width={42}
                height={42}
                className="relative"
              />
            </div>
            <span className="hidden text-sm font-bold text-white sm:inline lg:text-base">
              لجـندز بیس
            </span>
          </Link>

          {/* Search Section - Center (Desktop only) */}
          <div className="hidden flex-1 justify-center px-4 md:flex">
            <div className="group relative w-full max-w-sm">
              <div className="relative">
                <Input
                  type="text"
                  placeholder="جستجوی هیرو..."
                  className="h-10 w-full rounded-md border-white/15 bg-black/10 pe-4 ps-10 text-sm text-white placeholder:text-muted-foreground/70 transition-colors hover:border-white/25 focus:border-cyan-500/50 focus:bg-black/20 focus:ring-1 focus:ring-cyan-500/30"
                  dir="rtl"
                />
                <div className="pointer-events-none absolute inset-s-3 top-1/2 -translate-y-1/2">
                  <Search className="size-4 text-muted-foreground/70" />
                </div>
              </div>
            </div>
          </div>

          {/* Right side actions */}
          <div className="flex items-center gap-2">

            {/* Auth */}
            {session?.user ? (
              <NavUser user={session.user as NonNullable<typeof session.user>} />
            ) : (
              <SignInButton />
            )}
          </div>
        </div>
      </div>
    </header>
  );
}