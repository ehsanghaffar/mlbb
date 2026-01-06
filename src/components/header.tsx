import { Search } from "lucide-react";
import MobileBottomNav from "@/components/mobile-bottom-nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { NavUser } from "./nav-user";
import Image from "next/image";
import SignInButton from "./sign-in";

export async function Header() {
  const session = await auth();

  return (
    <div className="sticky top-0 z-50 bg-white/5 backdrop-blur-xl border-b border-white/10 rounded-2xl">
      <div className="md:h-16 lg:h-16 h-14 flex items-center px-4 lg:px-8">
        <div className="flex w-full max-w-[1920px] mx-auto flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 min-w-fit">
            <Link
              href="/"
              className="flex flex-row gap-2 items-center hover:opacity-80 transition-opacity"
            >
              <Image
                src="/mlbbhub-white.png"
                alt="MLBB Hub"
                width={50}
                height={50}
                className="rounded-lg"
              />
              <span className="text-xs lg:text-sm font-semibold text-foreground hidden sm:inline">
                MLBB Hub
              </span>
            </Link>
          </div>

          {/* Search Section - Center */}
          <div className="flex-1 flex items-center justify-center px-4">
            <div className="hidden md:flex relative w-full max-w-xs">
              <Input
                type="text"
                placeholder="جستجوی هیرو..."
                className="h-11 w-full px-4 ps-10 text-sm bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20 transition-colors rounded-(--radius-md)"
                dir="rtl"
              />
              <div className="absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none">
                <Search className="size-4 text-muted-foreground" />
              </div>
            </div>
          </div>

          {/* Auth Button - Left aligned (RTL) */}
          <div className="flex items-center gap-2 min-w-fit">
            <div className="md:hidden">
              <Button size="icon" variant="ghost" className="h-9 w-9 rounded-(--radius-md)">
                <Search className="size-4" />
              </Button>
            </div>
            {session?.user ? (
              <NavUser
                // @ts-ignore
                user={session.user}
              />
            ) : (
              <SignInButton />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
