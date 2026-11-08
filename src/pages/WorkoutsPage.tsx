import { useEffect, useMemo, useState } from "react";
import type { PlanRow, WorkoutDay } from "../types/api";
import { generatePlan, getPlan } from "../services/api/plan";
import { navigate } from "../lib/navigation";
import { ApiError } from "../services/api/client";

const filters = ["All", "Strength", "HIIT", "Yoga", "Recovery"];

function categoryFor(day: WorkoutDay) {
  const value = `${day.focus} ${day.day}`.toLowerCase();
  if (value.includes("yoga") || value.includes("mobility")) return "Yoga";
  if (value.includes("recovery")) return "Recovery";
  if (value.includes("hiit") || value.includes("cardio")) return "HIIT";
  return "Strength";
}

export function WorkoutsPage({ onNotice }: { onNotice: (message: string) => void }) {
  const [plan, setPlan] = useState<PlanRow | null>(null);
  const [filter, setFilter] = useState("All");
  const [search] = useState(() => sessionStorage.getItem("ironpulse.search") ?? "");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    let live = true;
    getPlan().then((result) => { if (live) setPlan(result); })
      .catch((caught: unknown) => {
        if (!live) return;
        if (caught instanceof ApiError && caught.status === 500 && caught.message === "something went wrong") setPlan(null);
        else setError(caught instanceof Error ? caught.message : "Unable to load your plan.");
      })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, []);

  async function createPlan() {
    setGenerating(true);
    setError("");
    try {
      setPlan(await generatePlan());
      onNotice("Your workout plan is ready.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to generate your workout plan.");
    } finally {
      setGenerating(false);
    }
  }

  const allDays = plan?.plan_json?.weeklySchedule ?? [];
  const days = useMemo(() => allDays.map((day, index) => ({ day, index })).filter(({ day }) => {
    const matchesCategory = filter === "All" || categoryFor(day) === filter;
    const term = search.trim().toLowerCase();
    const matchesQuery = !term || `${day.day} ${day.focus} ${day.exercises.map((exercise) => exercise.name).join(" ")}`.toLowerCase().includes(term);
    return matchesCategory && matchesQuery;
  }), [allDays, filter, search]);

  return (
    <>
      <section className="card workouts-hero">
        <span className="tag">Personalized plan</span>
        <h1>{plan?.plan_json?.overview?.split ?? "Your workout plan"}</h1>
        <p>{plan?.plan_json?.overview?.notes ?? "Generate a plan from your training profile to see your workout schedule here."}</p>
        <div className="workouts-hero-actions"><button className="btn" type="button" onClick={() => plan ? navigate("/workouts/0") : navigate("/onboarding")}>{plan ? "Open first session ▶" : "Complete your profile ▶"}</button><span className="muted text-small">{plan ? `${allDays.length} sessions per week` : "Plan data comes from your profile"}</span></div>
      </section>
      {error && <div className="inline-error" role="alert">{error}</div>}
      <div className="section-row workout-toolbar"><h2>Find your workout</h2><div className="tabs" role="group" aria-label="Workout category filter">{filters.map((item) => <button key={item} className={`tab ${filter === item ? "active" : ""}`} onClick={() => setFilter(item)} type="button">{item}</button>)}</div></div>
      {loading ? <div className="page-placeholder" role="status">Loading your workout plan…</div> : plan ? (
        days.length ? <div className="workout-cards">{days.map(({ day, index }) => <article className="card plan-card" key={`${day.day}-${index}`}>
          <div className="plan-card-art"><span className="day-number">{day.day}</span><span className="art-mark">ϟ</span></div>
          <span className="tag">{categoryFor(day)}</span><h3>{day.focus}</h3><p>{day.exercises.length} exercises · {plan.plan_json.overview.frequency}</p>
          <div className="card-bottom"><span className="muted text-small">{day.exercises[0]?.name ?? "Workout session"}</span><button className="btn small" type="button" aria-label={`Open ${day.focus}`} onClick={() => navigate(`/workouts/${index}`)}>▶</button></div>
        </article>)}</div> : <div className="page-placeholder">No workout days match this search and filter.</div>
      ) : <div className="page-placeholder"><div><h2>Your plan is waiting</h2><p>Complete your profile, then generate your personalized weekly workout plan.</p><div className="home-actions"><button className="btn small" type="button" onClick={() => navigate("/onboarding")}>Set up profile</button><button className="btn small outline" type="button" onClick={() => void createPlan()} disabled={generating}>{generating ? "Generating…" : "Generate plan"}</button></div></div></div>}
    </>
  );
}

export function WorkoutDetailPage({ dayIndex, onNotice }: { dayIndex: number; onNotice: (message: string) => void }) {
  const [plan, setPlan] = useState<PlanRow | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    let live = true;
    getPlan().then((result) => { if (live) setPlan(result); })
      .catch((caught: unknown) => { if (live) setError(caught instanceof Error ? caught.message : "Unable to load this workout."); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, []);
  const days = plan?.plan_json?.weeklySchedule ?? [];
  const current = days[dayIndex];

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title: current?.focus ?? "IronPulse workout", url }); }
      catch { /* The user dismissed the native share sheet. */ }
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(url);
      onNotice("Workout link copied.");
    }
  };

  if (loading) return <div className="page-placeholder" role="status">Loading workout details…</div>;
  if (error) return <div className="inline-error" role="alert">{error}</div>;
  if (!current) return <div className="page-placeholder"><div><p>This session is not in your current plan.</p><a className="btn small" href="#/workouts">Back to workouts</a></div></div>;

  return <>
    <section className="detail-hero card">
      <div><div className="tabs"><span className="tag">{plan?.plan_json?.overview?.frequency}</span><span className="tag">{plan?.plan_json?.overview?.split}</span></div><h1>{current.day} <em>{current.focus}</em></h1><p>{plan?.plan_json?.overview?.notes}</p><div className="workouts-hero-actions"><button className="btn" type="button" onClick={() => onNotice("Workout completion tracking is not available in the current backend.")}>▶ &nbsp;Start workout</button><button className="round-action" type="button" aria-label={saved ? "Remove bookmark" : "Bookmark workout"} onClick={() => { const next = !saved; setSaved(next); localStorage.setItem(`ironpulse.saved.${dayIndex}`, String(next)); onNotice(next ? "Workout bookmarked on this device." : "Bookmark removed."); }}>{saved ? "★" : "☆"}</button><button className="round-action" type="button" aria-label="Share workout" onClick={() => void share()}>↗</button></div></div>
    </section>
    <div className="details-grid">
      <section><div className="section-row"><h2>Exercise routine</h2><span className="muted text-small">{current.exercises.length} exercises</span></div><div className="exercise-list">{current.exercises.map((exercise, index) => <article className="card exercise-card" key={`${exercise.name}-${index}`}><div><h3>{exercise.name}</h3><p>{exercise.notes ?? "Follow controlled form and stop if you feel pain."}</p><div className="exercise-stats"><span>SETS<b>{exercise.sets}</b></span><span>REPS<b>{exercise.reps}</b></span><span>REST<b>{exercise.rest}</b></span><span>RPE<b>{exercise.rpe}</b></span></div>{exercise.alternatives?.length ? <p className="exercise-alternatives">Alternatives: {exercise.alternatives.join(" · ")}</p> : null}</div><span className="exercise-arrow" aria-hidden="true">›</span></article>)}</div></section>
      <aside className="dashboard-right"><section className="card card-pad"><div className="card-heading">Muscle focus</div><div className="focus-disc"><span>{current.focus}</span></div><p className="muted text-small">Targets and workout structure are from your generated plan.</p></section><section className="card card-pad"><div className="card-heading">Equipment</div><p className="text-small">{plan?.plan_json?.overview?.notes}</p><p className="muted text-small">Specific equipment requirements are not provided separately by the backend.</p></section></aside>
    </div>
  </>;
}
