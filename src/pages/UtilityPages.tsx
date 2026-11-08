import { useEffect, useState, type FormEvent } from "react";
import type { ProfileRequest } from "../types/api";
import { getProfile } from "../services/api/profile";

export function CommunityPage() {
  return <>
    <h1 className="page-title">Community</h1><p className="page-subtitle">Connect with other athletes and share your progress.</p>
    <div className="community-layout"><section className="community-feed"><div className="card community-compose"><div className="avatar">IP</div><div className="community-compose-body"><span>Share your progress with the IronPulse community…</span><p className="muted text-small">Posting is unavailable because the backend does not include community APIs.</p></div><button className="btn small" type="button" disabled>Post</button></div><article className="card community-empty"><span className="feature-icon">♧</span><h2>Your community feed</h2><p>Community posts, comments, challenges, leaderboards, and suggested users are not available from the current backend.</p></article></section><aside className="card card-pad"><div className="card-heading">Community tools</div><div className="disabled-overlay">The Figma screen includes social features. They’ll become interactive when the backend provides endpoints for them.</div></aside></div>
  </>;
}

export function SettingsPage({ onLogout }: { onLogout: () => void }) {
  const [profile, setProfile] = useState<ProfileRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState(() => localStorage.getItem("ironpulse.theme") ?? "dark");
  const [units, setUnits] = useState(() => localStorage.getItem("ironpulse.units") ?? "metric");
  useEffect(() => {
    let live = true;
    getProfile().then((value) => { if (live) setProfile(value); }).catch(() => { if (live) setProfile(null); }).finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, []);
  const chooseTheme = (value: string) => {
    setTheme(value);
    localStorage.setItem("ironpulse.theme", value);
    document.documentElement.dataset.theme = value;
  };
  const chooseUnits = (value: string) => { setUnits(value); localStorage.setItem("ironpulse.units", value); };

  return <>
    <h1 className="page-title">Settings</h1>
    <section className="card card-pad settings-profile"><div className="card-heading">Profile information <span className="muted text-small">Read-only with current API</span></div><div className="profile-form-grid"><div className="profile-placeholder"><span className="avatar">IP</span><span>Profile image<br />not provided</span></div><div className="profile-data">{loading ? <div className="page-placeholder">Loading profile…</div> : profile ? <div className="settings-data-grid"><div><small>PRIMARY GOAL</small><div className="readonly-field">{profile.goal}</div></div><div><small>EXPERIENCE</small><div className="readonly-field">{profile.experience}</div></div><div><small>TRAINING DAYS</small><div className="readonly-field">{profile.daysPerWeek} days / week</div></div><div><small>SESSION LENGTH</small><div className="readonly-field">{profile.sessionLength} minutes</div></div><div><small>EQUIPMENT</small><div className="readonly-field">{profile.equipment}</div></div><div><small>PREFERRED SPLIT</small><div className="readonly-field">{profile.preferredSplit}</div></div><div className="settings-wide"><small>INJURIES / LIMITS</small><div className="readonly-field">{profile.injuries || "Not specified"}</div></div></div> : <div className="page-placeholder">No saved training profile was returned.</div>}</div></div><p className="settings-note">The backend exposes profile creation and reading, but not profile updates. These profile fields are read-only until an update endpoint is added.</p></section>
    <div className="settings-two-col"><section className="card preference-card"><div className="card-heading">Notifications</div><div className="preferences-list"><div className="preference-row"><span>Push notifications<br /><small>Activity alerts and reminders</small></span><button className="toggle" aria-checked="false" type="button" disabled title="Notifications are not persisted by the backend" /></div><div className="preference-row"><span>Email notifications<br /><small>Weekly summaries and news</small></span><button className="toggle" aria-checked="false" type="button" disabled title="Notifications are not persisted by the backend" /></div></div><p className="settings-note">Notification settings are not supported by the backend.</p></section><section className="card preference-card"><div className="card-heading">Privacy</div><div className="preferences-list"><div className="preference-row"><span>Public profile<br /><small>Allow others to see your progress</small></span><button className="toggle" aria-checked="false" type="button" disabled title="Privacy settings are not persisted by the backend" /></div><div className="preference-row"><span>Activity sharing<br /><small>Automatically post achievements</small></span><button className="toggle" aria-checked="false" type="button" disabled title="Privacy settings are not persisted by the backend" /></div></div><p className="settings-note">Privacy controls are not supported by the backend.</p></section></div>
    <section className="card preference-card settings-section"><div className="card-heading">App preferences</div><div className="preference-selects"><div><small>THEME SELECTION</small><div className="tabs">{["dark","light","system"].map((value) => <button type="button" key={value} className={`tab ${theme===value?"active":""}`} onClick={() => chooseTheme(value)}>{value}</button>)}</div></div><div><small>MEASUREMENT UNITS</small><div className="tabs">{["metric","imperial"].map((value) => <button type="button" key={value} className={`tab ${units===value?"active":""}`} onClick={() => chooseUnits(value)}>{value === "metric" ? "Metric (kg)" : "Imperial (lbs)"}</button>)}</div></div></div><p className="settings-note">These preferences are stored in this browser. Unit conversion does not apply to backend plan data because the API does not include weight-based measurements.</p></section>
    <section className="card preference-card settings-section"><div className="card-heading">Account management</div><div className="account-row"><span className="account-icon">▣</span><span>Password &amp; security<small>Password reset and security settings are not available through the backend.</small></span><button className="form-link link-button" type="button" disabled>Unavailable</button></div><div className="account-row danger-row"><span className="account-icon">×</span><span>Delete account<small>Account deletion is not available through the backend.</small></span><button className="danger-link link-button" type="button" disabled>Unavailable</button></div><button className="btn outline logout-button" type="button" onClick={onLogout}>Sign out</button></section>
  </>;
}

export function ContactPage({ onNotice }: { onNotice: (message: string) => void }) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const subject = encodeURIComponent(String(data.get("subject") || "IronPulse support"));
    const body = encodeURIComponent(`From: ${data.get("name")} (${data.get("email")})\n\n${data.get("message")}`);
    window.location.href = `mailto:support@ironpulse.com?subject=${subject}&body=${body}`;
    onNotice("Opening your email app to send the message.");
  }
  return <>
    <h1 className="page-title">Get in <em>touch</em></h1><p className="page-subtitle">Have a question about your training plan? Send us a message.</p>
    <div className="support-grid"><section className="card contact-panel"><div className="card-heading">Send us a message</div><form className="contact-form" onSubmit={submit}><div className="field-row"><div className="field"><label htmlFor="contact-name">Full name</label><input id="contact-name" name="name" autoComplete="name" required placeholder="Your name" /></div><div className="field"><label htmlFor="contact-email">Email address</label><input id="contact-email" name="email" type="email" required placeholder="you@example.com" /></div></div><div className="field"><label htmlFor="contact-subject">Subject</label><input id="contact-subject" name="subject" required defaultValue="Membership inquiry" /></div><div className="field"><label htmlFor="contact-message">Your message</label><textarea id="contact-message" name="message" required placeholder="How can we help?" /></div><button className="btn full" type="submit">Send message&nbsp; ↗</button></form></section><aside className="contact-aside"><div className="contact-methods"><article className="card contact-method"><span className="feature-icon">☎</span><b>Call us</b><span>+1 (555) IRON-PLS</span><small>Mon–Fri 8am–8pm</small></article><article className="card contact-method"><span className="feature-icon">✉</span><b>Email us</b><a href="mailto:support@ironpulse.com">support@ironpulse.com</a><small>24/7 support</small></article></div><div className="card contact-map"><span className="feature-icon">⌖</span><h3>HQ Performance Center</h3><p>742 Industry Way, Suite 101<br />Metropolis Gym District, NY 10001</p><small>Address shown in the supplied Figma design.</small></div><a className="btn" href="mailto:support@ironpulse.com">Contact support</a></aside></div>
  </>;
}
