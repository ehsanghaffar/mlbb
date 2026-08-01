import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex flex-col gap-4 flex-1 items-center justify-center min-h-screen">
      <Loader2 className="animate-spin text-4xl text-primary" size={40} />
      <p className="text-lg text-center text-primary/80">در حال بارگذاری هیرو ...</p>
    </div>
  );
}
