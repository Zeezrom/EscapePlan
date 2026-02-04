import { redirect } from "next/navigation";

export default function Home() {
  // Invite-first onboarding: users enter an invite code before auth.
  redirect("/redeem-invite");
}
