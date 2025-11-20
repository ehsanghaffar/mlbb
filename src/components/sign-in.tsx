import { signIn } from "@/lib/auth";
import { Button } from "./ui/button";

export default function SignInButton() {
  return (
    <form
      action={async () => {
        "use server";
        await signIn("google");
      }}
    >
      <Button className="cursor-pointer" variant="secondary" type="submit">
        ورود با گوگل
      </Button>
    </form>
  );
}
