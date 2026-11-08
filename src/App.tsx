import { useEffect, useState } from "react";
import { session } from "./services/api/client";
import { AppShell } from "./components/layout/AppShell";
import { HomePage } from "./pages/HomePage";
import { LoginPage, RegisterPage } from "./pages/AuthPages";
import { OnboardingPage } from "./pages/OnboardingPage";
import { DashboardPage } from "./pages/DashboardPage";
import { WorkoutsPage, WorkoutDetailPage } from "./pages/WorkoutsPage";
import { CommunityPage, ContactPage, SettingsPage } from "./pages/UtilityPages";
import { ProgressPage } from "./pages/ProgressPage";
import { navigate } from "./lib/navigation";

function currentRoute() {
  return window.location.hash.slice(1) || "/";
}

export default function App() {
  const [route, setRoute] = useState(currentRoute);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    document.documentElement.dataset.theme = localStorage.getItem("ironpulse.theme") ?? "dark";
  }, []);

  useEffect(() => {
    const update = () => setRoute(currentRoute());
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);

  useEffect(() => {
    const protectedPaths = ["/dashboard", "/onboarding", "/workouts", "/progress", "/community", "/settings"];
    if (protectedPaths.some((path) => route === path || route.startsWith(`${path}/`)) && !session.token) {
      navigate("/login");
    }
  }, [route]);

  const showNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 4200);
  };

  if (route === "/login") return <LoginPage onNotice={showNotice} />;
  if (route === "/register") return <RegisterPage />;
  if (route === "/onboarding") return <OnboardingPage onNotice={showNotice} />;
  if (route === "/") return <HomePage />;

  const handleLogout = () => {
    session.clear();
    navigate("/");
  };

  let content;
  if (route === "/dashboard") content = <DashboardPage onNotice={showNotice} />;
  else if (route === "/workouts") content = <WorkoutsPage onNotice={showNotice} />;
  else if (route.startsWith("/workouts/")) {
    const dayIndex = Number(route.split("/")[2]);
    content = <WorkoutDetailPage dayIndex={Number.isFinite(dayIndex) ? dayIndex : 0} onNotice={showNotice} />;
  } else if (route === "/community") content = <CommunityPage />;
  else if (route === "/progress") content = <ProgressPage />;
  else if (route === "/settings") content = <SettingsPage onLogout={handleLogout} />;
  else if (route === "/contact") content = <ContactPage onNotice={showNotice} />;
  else content = <DashboardPage onNotice={showNotice} />;

  return (
    <AppShell route={route} username={session.username} onLogout={handleLogout} onNotice={showNotice}>
      {content}
      {notice && <div className="toast" role="status">{notice}</div>}
    </AppShell>
  );
}
