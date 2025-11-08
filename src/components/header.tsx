import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { auth, signIn } from "@/lib/auth";
import { NavUser } from "./nav-user";

export async function Header() {
  const session = await auth();

  return (
    <div className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="h-16 flex items-center px-4 lg:px-6">
        <div className="flex w-full max-w-[1920px] mx-auto flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex flex-row gap-2 items-center"
            >
              <div className="h-8 w-8 rounded bg-linear-to-br from-info to-primary flex items-center justify-center">
                <span className="text-white font-bold text-sm">
                  M
                </span>
              </div>
              <span className="text-sm font-medium text-foreground">
                MLBB Hub
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Input
                type="text"
                placeholder="جستجوی هیرو..."
                className="h-9 w-20 md:w-64 px-4 pl-10  md:text-sm text-xs"
                dir="rtl"
              />
              <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                <Search className="h-4 w-4 text-muted-foreground" />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {session?.user ? (
              <NavUser
              // @ts-ignore
              user={session.user} />
            ) : (
              <>
                <form
                  action={async () => {
                    "use server";
                    await signIn("google");
                  }}
                >
                  <Button
                    className="h-9 px-4 place-self-start cursor-pointer"
                    type="submit"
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
