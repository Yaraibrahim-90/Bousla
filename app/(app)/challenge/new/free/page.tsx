import { BackButton } from "@/components/ui";
import { FreeChallengeForm } from "@/components/ChallengeForms";

export default function FreeChallenge() {
  return (
    <>
      <div className="row"><BackButton href="/challenge/new" /><h1 style={{ fontSize: 22 }}>تحدي حر</h1></div>
      <FreeChallengeForm />
    </>
  );
}
