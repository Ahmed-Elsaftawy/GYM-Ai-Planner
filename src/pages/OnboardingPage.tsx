import { useState, type FormEvent } from "react";
import type { ProfileRequest } from "../types/api";
import { createProfile } from "../services/api/profile";
import { navigate } from "../lib/navigation";

export function OnboardingPage({ onNotice }: { onNotice: (message: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const profile: ProfileRequest = {
      goal: String(form.get("goal")),
      experience: String(form.get("experience")),
      daysPerWeek: Number(form.get("daysPerWeek")),
      sessionLength: Number(form.get("sessionLength")),
      equipment: String(form.get("equipment")),
      preferredSplit: String(form.get("preferredSplit")),
      injuries: String(form.get("injuries") ?? "").trim(),
    };
    try {
      await createProfile(profile);
      sessionStorage.removeItem("ironpulse.signupGoal");
      onNotice("Profile saved. You can now generate a personalized plan.");
      navigate("/dashboard");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to save your profile.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="onboarding-page">
      <div className="onboarding-top"><a className="brand" href="#/"><span className="brand-mark">ϟ</span>IronPulse</a><span className="muted text-small">Profile setup · 1 of 1</span></div>
      <div className="onboarding-wrap">
        <span className="tag">Your training profile</span>
        <h1>Make your plan<br /><em>fit you.</em></h1>
        <p className="onboarding-intro">A few details help IronPulse shape a workout plan around your goals, time, and equipment.</p>
        <form className="card card-pad onboarding-form" onSubmit={submit}>
          {error && <div className="inline-error" role="alert">{error}</div>}
          <div className="field-row">
            <div className="field"><label htmlFor="goal">Primary fitness goal</label><select id="goal" name="goal" defaultValue={sessionStorage.getItem("ironpulse.signupGoal") ?? "bulk"}><option value="bulk">Build muscle</option><option value="cut">Lose fat</option><option value="recomp">Body recomposition</option><option value="strength">Get stronger</option><option value="endurance">Improve endurance</option></select></div>
            <div className="field"><label htmlFor="experience">Training experience</label><select id="experience" name="experience" defaultValue="begginer"><option value="begginer">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select></div>
          </div>
          <div className="field-row">
            <div className="field"><label htmlFor="days">Training days per week</label><select id="days" name="daysPerWeek" defaultValue="3">{[1,2,3,4,5,6,7].map((n) => <option key={n} value={n}>{n} days</option>)}</select></div>
            <div className="field"><label htmlFor="session-length">Session length</label><select id="session-length" name="sessionLength" defaultValue="60"><option value="30">30 minutes</option><option value="45">45 minutes</option><option value="60">60 minutes</option><option value="75">75 minutes</option><option value="90">90 minutes</option></select></div>
          </div>
          <div className="field-row">
            <div className="field"><label htmlFor="equipment">Available equipment</label><select id="equipment" name="equipment" defaultValue="full_gym"><option value="full_gym">Full gym</option><option value="home">Home / bodyweight</option><option value="dumbelss">Dumbbells and bench</option></select></div>
            <div className="field"><label htmlFor="split">Preferred workout split</label><select id="split" name="preferredSplit" defaultValue="full_body"><option value="full_body">Full body</option><option value="upper_lower">Upper / lower</option><option value="ppl">Push / pull / legs</option><option value="custom">Custom</option></select></div>
          </div>
          <div className="field"><label htmlFor="injuries">Injuries or movement limits <span className="muted">(optional)</span></label><textarea id="injuries" name="injuries" placeholder="Share anything your plan should account for" /></div>
          <button className="btn full" type="submit" disabled={busy}>{busy ? "Saving profile…" : "Save profile"}</button>
        </form>
      </div>
    </main>
  );
}
