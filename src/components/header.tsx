import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { auth, signIn } from "@/lib/auth";
import { NavUser } from "./nav-user";
import Image from "next/image";

export async function Header() {
  const session = await auth();

  return (
    <div className="sticky top-0 z-50 border-b border-white/5 bg-background/80 backdrop-blur-md">
      <div className="h-14 flex items-center px-4 lg:px-8">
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
                className="h-9 w-full px-4 pl-10 text-sm bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20 transition-colors rounded-lg"
                dir="rtl"
              />
              <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                <Search className="h-4 w-4 text-muted-foreground" />
              </div>
            </div>
          </div>

          {/* Auth Button - Left aligned (RTL) */}
          <div className="flex items-center gap-2 min-w-fit">
            {session?.user ? (
              <NavUser
                // @ts-ignore
                user={session.user}
              />
            ) : (
              <>
                <form
                  action={async () => {
                    "use server";
                    await signIn("google");
                  }}
                >
                  <Button
                    className="h-9 px-4 text-xs lg:text-sm font-medium bg-primary hover:bg-primary/80 text-primary-foreground rounded-lg transition-colors"
                    type="button"
                  >
                    ورود با گوگل
                  </Button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
