// app/login/page.tsx — a server component, no "use client" needed
import { signIn } from "@/auth";

export default function LoginPage() {
  return (
    <form
      action={async () => {
        "use server";
        await signIn("google", { redirectTo: "/applications" });
      }}
    >
      <button type="submit">Sign in with Google</button>
    </form>
  );
}
