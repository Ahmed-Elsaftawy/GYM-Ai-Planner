import { useEffect, useState } from "react";
import type { PlanRow, ProfileRequest } from "../types/api";
import { getProfile } from "../services/api/profile";
import { generatePlan, getPlan } from "../services/api/plan";
import { navigate } from "../lib/navigation";
import { ApiError } from "../services/api/client";

export function DashboardPage({ onNotice }: { onNotice: (message: string) => void }) {
  const [profile, setProfile] = useState<ProfileRequest | null>(null);
  const [plan, setPlan] = useState<PlanRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    async function load() {
      setLoading(true);
      try {
        const currentProfile = await getProfile();
        if (!live) return;
        if (!currentProfile) {
          navigate("/onboarding");
          return;
        }
        setProfile(currentProfile);
        try {
          setPlan(await getPlan());
        } catch (caught) {
          if (caught instanceof ApiError && caught.status === 500 && caught.message === "something went wrong") {
            setPlan(null);
          } else {
            throw caught;
          }
        }
      } catch (caught) {
        if (live) setError(caught instanceof Error ? caught.message : "Unable to load your dashboard.");
      } finally {
        if (live) setLoading(false);
      }
    }
    void load();
    return () => { live = false; };
  }, []);

  async function onGenerate() {
    setGenerating(true);
    setError("");
    try {
      const nextPlan = await generatePlan();
      setPlan(nextPlan);
      onNotice("Your workout plan is ready.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to generate a workout plan.");
    } finally {
      setGenerating(false);
    }
  }

  const days = plan?.plan_json?.weeklySchedule ?? [];
  const firstDays = days.slice(0, 2);
  const goal = profile?.goal?.replaceAll("_", " ") ?? "—";

  return (
    <>
      <section className="card dashboard-hero">
        <div>
          <h1>Welcome back, <em>Athlete.</em></h1>
          <p>{plan?.plan_json?.overview?.notes ?? "Your next session starts with a plan built around your goals."}</p>
          {plan ? <a className="btn" href="#/workouts">View your plan&nbsp; ▶</a> : <button className="btn" type="button" disabled={loading || generating || !profile} onClick={onGenerate}>{generating ? "Building your plan…" : "Generate my plan ▶"}</button>}
        </div>
      </section>
      {error && <div className="inline-error dashboard-error" role="alert">{error}</div>}
      {loading ? <div className="page-placeholder" role="status">Loading your profile and workout plan…</div> : (
        <div className="dashboard-grid">
          <section className="dashboard-left">
            <div className="stat-grid">
              <article className="card stat-card"><span className="stat-icon">ϟ</span><div><small>Primary goal</small><strong>{goal}</strong></div></article>
              <article className="card stat-card"><span className="stat-icon">▦</span><div><small>Training frequency</small><strong>{profile?.daysPerWeek ?? "—"} <small>days / week</small></strong></div></article>
            </div>
            <section id="progress" className="card card-pad">
              <div className="card-heading"><span>Progress</span><a className="form-link" href="#/progress">Details</a></div>
              <div className="empty-chart">Progress history is not available from the backend yet.<br />Your profile and generated plan are ready here.</div>
            </section>
            <section>
              <div className="section-row"><h2>Upcoming workouts</h2><a href="#/workouts" className="form-link">View plan</a></div>
              {firstDays.length ? <div className="workout-list">{firstDays.map((day, index) => <a className="card workout-row" key={`${day.day}-${index}`} href={`#/workouts/${index}`}><div><span className="tag">{day.day}</span><h3>{day.focus}</h3><p>{day.exercises?.length ?? 0} exercises · {day.exercises?.[0]?.name ?? "Personalized session"}</p></div><span className="btn small" aria-hidden="true">→</span></a>)}</div> : <div className="page-placeholder">{profile ? <>Your weekly sessions will appear here after you generate a plan.<br /><button className="btn small" type="button" onClick={onGenerate} disabled={generating}>{generating ? "Generating…" : "Generate plan"}</button></> : "Finish your training profile to continue."}</div>}
            </section>
          </section>
          <aside className="dashboard-right">
            <section className="card card-pad">
              <div className="card-heading"><span>Plan overview</span><span className="tag">{plan ? "Active" : "Setup"}</span></div>
              {plan ? <><p className="muted text-small">{plan.plan_json.overview.goal}</p><div className="summary-lines"><div><span>Frequency</span><b>{plan.plan_json.overview.frequency}</b></div><div><span>Split</span><b>{plan.plan_json.overview.split}</b></div><div><span>Days planned</span><b>{days.length}</b></div></div><p className="muted text-small">{plan.plan_json.progression}</p></> : <div className="disabled-overlay">Complete your profile and generate a plan to see its overview.</div>}
            </section>
            <section className="card card-pad"><div className="card-heading">Training profile</div>{profile ? <div className="summary-lines"><div><span>Experience</span><b>{profile.experience}</b></div><div><span>Equipment</span><b>{profile.equipment}</b></div><div><span>Session length</span><b>{profile.sessionLength} min</b></div><div><span>Preferred split</span><b>{profile.preferredSplit}</b></div></div> : <p className="muted text-small">Profile not loaded.</p>}</section>
            <section className="card card-pad disabled-block"><div className="card-heading">Pulse AI</div><div className="disabled-overlay">AI chat is shown in the Figma design, but the backend has no chat endpoint yet.</div></section>
          </aside>
        </div>
      )}
    </>
  );
}
