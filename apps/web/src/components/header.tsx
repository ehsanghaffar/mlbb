import { Search } from "lucide-react";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { NavUser } from "./nav-user";
import Image from "next/image";
import SignInButton from "./sign-in";
import { SidebarTrigger } from "@mlbb/ui/components/sidebar";

export async function Header() {
  const session = await auth();

  return (
    <header className="sticky top-0 z-50 border-b border-dc-line bg-dc-ink">
      <div className="flex h-14 items-center px-4 sm:h-16 lg:px-6">
        <div className="mx-auto flex w-full flex-row items-center justify-between gap-3 md:gap-6">
          {/* Sidebar toggle - top right (start in RTL, matches side="right") */}
          <SidebarTrigger className="shrink-0 text-dc-muted hover:text-dc-sand" />

          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-dc-amber"
          >
            <Image src="/icon.svg" alt="" width={34} height={34} />
            <span className="hidden text-base font-bold text-dc-sand sm:inline">
              لجـندز بیس
            </span>
          </Link>

          {/* Search Section - Center (Desktop only) */}
          <div className="hidden flex-1 justify-center px-4 md:flex">
            <div className="relative w-full max-w-sm">
              <input
                type="text"
                placeholder="جستجوی هیرو..."
                aria-label="جستجوی هیرو"
                dir="rtl"
                className="h-10 w-full border border-dc-line bg-dc-surface pe-3 ps-9 text-sm text-dc-sand transition-colors placeholder:text-dc-muted hover:border-dc-muted/60 focus:border-dc-amber focus:outline-none"
              />
              <span className="pointer-events-none absolute inset-y-0 start-3 flex items-center">
                <Search className="size-4 text-dc-muted" aria-hidden="true" />
              </span>
            </div>
          </div>

          {/* Right side actions */}
          <div className="flex items-center gap-2">
            {session?.user ? (
              <NavUser
                user={session.user as NonNullable<typeof session.user>}
              />
            ) : (
              <SignInButton />
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
