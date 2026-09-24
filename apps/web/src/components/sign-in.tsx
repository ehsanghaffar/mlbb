"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { Button } from "@mlbb/ui/components/button";
import { Loader2, Mail, Lock, Chrome } from "lucide-react";
import { authApi } from "@mlbb/api-client/endpoints";

export default function SignInButton() {
  const [isLoading, setIsLoading] = useState(false);
  const [showCredentials, setShowCredentials] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = () => {
    signIn("google", { callbackUrl: "/" });
  };

  const handleCredentialsSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      await authApi.signIn(email, password);
      window.location.href = "/";
    } catch (err) {
      setError(err instanceof Error ? err.message : "ورود ناموفق بود");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        variant="customsecondary"
        className="group relative h-9 cursor-pointer overflow-hidden rounded-xl border border-white/10 bg-linear-to-r from-cyan-500/10 to-purple-500/10 px-4 text-sm font-medium text-white transition-all duration-300 hover:border-cyan-500/30 hover:from-cyan-500/20 hover:to-purple-500/20 hover:shadow-[0_0_20px_rgba(6,182,212,0.2)]"
        onClick={handleGoogleSignIn}
        disabled={isLoading}
      >
        <span className="absolute inset-0 -z-10 opacity-0 blur-xl transition-opacity duration-300 group-hover:opacity-100">
          <span className="absolute inset-0 bg-linear-to-r from-cyan-500/20 to-purple-500/20" />
        </span>
        <span className="flex items-center gap-2">
          <Chrome className="size-4 transition-transform duration-300 group-hover:scale-110" />
          <span>ورود با گوگل</span>
        </span>
      </Button>

      <button
        type="button"
        className="text-sm text-cyan-400 hover:text-cyan-300 transition-colors"
        onClick={() => setShowCredentials(!showCredentials)}
      >
        {showCredentials ? "انصراف" : "یا ورود با ایمیل و رمز عبور"}
      </button>

      {showCredentials && (
        <form onSubmit={handleCredentialsSignIn} className="flex flex-col gap-3 w-full max-w-xs">
          {error && (
            <div className="rounded-lg bg-red-500/10 border border-red-500/30 p-3 text-sm text-red-400">
              {error}
            </div>
          )}
          <div className="relative">
            <Mail className="absolute inset-y-3 inset-s-3 size-4 text-slate-500" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ایمیل"
              className="h-10 w-full rounded-xl border border-white/15 bg-rich-black ps-10 pe-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-500/50 focus:outline-none focus:ring-1 focus:ring-cyan-500/30"
              required
              disabled={isLoading}
            />
          </div>
          <div className="relative">
            <Lock className="absolute inset-y-3 inset-s-3 size-4 text-slate-500" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="رمز عبور"
              className="h-10 w-full rounded-xl border border-white/15 bg-rich-black ps-10 pe-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-500/50 focus:outline-none focus:ring-1 focus:ring-cyan-500/30"
              required
              disabled={isLoading}
            />
          </div>
          <Button
            type="submit"
            className="h-10 rounded-xl bg-linear-to-r from-cyan-500 to-purple-500 text-white font-medium hover:from-cyan-600 hover:to-purple-600 disabled:opacity-50"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                در حال ورود...
              </>
            ) : (
              "ورود"
            )}
          </Button>
        </form>
      )}
    </div>
  );
}