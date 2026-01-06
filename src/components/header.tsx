import { Search, Sparkles } from "lucide-react";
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
    <header className="sticky top-0 z-50">
      {/* Glassmorphism header background */}
      <div className="absolute inset-0 bg-linear-to-b from-slate-900/95 via-slate-900/90 to-slate-900/80 backdrop-blur-xl" />
      <div className="absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-cyan-500/20 to-transparent" />

      <div className="relative h-14 md:h-16 flex items-center px-4 lg:px-6">
        <div className="flex w-full max-w-350 mx-auto flex-row items-center justify-between gap-3 md:gap-6">
          {/* Logo */}
          <Link
            href="/"
            className="group flex items-center gap-2.5 transition-all duration-300 hover:opacity-90"
          >
            <div className="relative">
              <div className="absolute -inset-1 rounded-xl bg-linear-to-r from-cyan-500/20 to-purple-500/20 opacity-0 blur transition-opacity duration-300 group-hover:opacity-100" />
              <Image
                src="/mlbbhub-white.png"
                alt="MLBB Hub"
                width={40}
                height={40}
                className="relative rounded-xl ring-1 ring-white/10"
              />
            </div>
            <span className="hidden text-sm font-bold text-white sm:inline lg:text-base">
              MLBB Hub
            </span>
          </Link>

          {/* Search Section - Center (Desktop only) */}
          <div className="hidden flex-1 justify-center px-4 md:flex">
            <div className="group relative w-full max-w-sm">
              <div className="absolute -inset-0.5 rounded-xl bg-linear-to-r from-cyan-500/20 to-purple-500/20 opacity-0 blur transition-all duration-300 group-focus-within:opacity-100" />
              <div className="relative">
                <Input
                  type="text"
                  placeholder="جستجوی هیرو..."
                  className="h-10 w-full rounded-xl border-white/10 bg-white/5 pe-4 ps-10 text-sm text-white placeholder:text-muted-foreground/70 transition-all duration-300 hover:border-white/20 hover:bg-white/8 focus:border-cyan-500/50 focus:bg-white/10 focus:ring-1 focus:ring-cyan-500/30"
                  dir="rtl"
                />
                <div className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2">
                  <Search className="size-4 text-muted-foreground/70" />
                </div>
              </div>
            </div>
          </div>

          {/* Right side actions */}
          <div className="flex items-center gap-2">
            {/* Mobile search button */}
            <Button
              size="icon"
              variant="ghost"
              className="h-9 w-9 rounded-xl border border-white/10 bg-white/5 text-muted-foreground transition-all duration-300 hover:border-white/20 hover:bg-white/10 hover:text-white md:hidden"
            >
              <Search className="size-4" />
            </Button>

            {/* Auth */}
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
    </header>
  );
}
