import { useState, type FormEvent, type ReactNode } from "react";
import { navigate } from "../../lib/navigation";

interface AppShellProps {
  route: string;
  username: string;
  onLogout: () => void;
  onNotice: (message: string) => void;
  children: ReactNode;
}

const navigation = [
  { href: "/dashboard", label: "Dashboard", icon: "⌂" },
  { href: "/workouts", label: "Workouts", icon: "✣" },
  { href: "/progress", label: "Progress", icon: "⌁" },
  { href: "/community", label: "Community", icon: "♧" },
  { href: "/settings", label: "Settings", icon: "⚙" },
];

export function AppShell({ route, username, onLogout, onNotice, children }: AppShellProps) {
  const [query, setQuery] = useState("");
  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    sessionStorage.setItem("ironpulse.search", query.trim());
    navigate("/workouts");
  };
  const activeRoute = route.startsWith("/workouts") ? "/workouts" : route;

  return (
    <div className="site-layout">
      <aside className="sidebar">
        <div>
          <a className="brand sidebar-brand" href="#/dashboard"><span className="brand-mark">ϟ</span>IronPulse</a>
          <nav className="nav-list" aria-label="Main navigation">
            {navigation.map((item) => (
              <a key={item.href} className={`nav-item ${activeRoute === item.href ? "active" : ""}`} href={`#${item.href}`}>
                <span className="nav-icon" aria-hidden="true">{item.icon}</span>{item.label}
              </a>
            ))}
          </nav>
        </div>
        <div className="sidebar-bottom">
          <div className="user-chip">
            <span className="avatar" aria-hidden="true">{username.slice(0, 1).toUpperCase()}</span>
            <span>{username}<small>IronPulse member</small></span>
            <button className="side-logout" type="button" title="Sign out" aria-label="Sign out" onClick={onLogout}>⇥</button>
          </div>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <form className="search-box" onSubmit={submitSearch} role="search">
            <span aria-hidden="true">⌕</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search your workout plan..." aria-label="Search your workout plan" />
          </form>
          <div className="topbar-meta">
            <button className="icon-button" type="button" onClick={() => onNotice("Notifications are not provided by the current backend.")} aria-label="Notifications">♢</button>
            <span>SESSION<br /><b>ACTIVE</b></span>
          </div>
        </header>
        <div className="page-content">{children}</div>
      </main>
      <button className="chat-fab" type="button" onClick={() => onNotice("AI chat is not available from the current backend yet.")} aria-label="Pulse AI unavailable">ϟ</button>
    </div>
  );
}
