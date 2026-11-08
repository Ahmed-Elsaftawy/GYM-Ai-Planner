import { useState, type FormEvent } from "react";
import { Link } from "../components/ui/Link";
import { login, register } from "../services/api/auth";
import { navigate } from "../lib/navigation";

interface AuthPageProps { onNotice: (message: string) => void }

function Brand() {
  return <a className="brand" href="#/"><span className="brand-mark">ϟ</span><span>IronPulse</span></a>;
}

function AuthPitch({ variant }: { variant: "signup" | "login" }) {
  return (
    <section className={`auth-visual ${variant}`}>
      <Brand />
      {variant === "signup" ? (
        <div className="auth-pitch">
          <h1>TRANSFORM<br /><em>YOUR LIFE</em></h1>
          <p>Join the elite community. Track workouts, crush goals, and unleash your ultimate potential.</p>
          <ul><li>Personalized workout plans</li><li>Training shaped around your goals</li><li>Build a routine that fits your week</li></ul>
        </div>
      ) : (
        <div className="auth-pitch">
          <span className="tag">Member Access</span>
          <h1>WELCOME<br /><em>BACK.</em></h1>
          <p>The gym is waiting. Your progress won’t track itself. Let’s pick up where you left off.</p>
        </div>
      )}
      {variant === "login" && <div className="auth-stats"><span>5 days<small>Token lifetime</small></span><span>Secure<small>Bearer sign-in</small></span></div>}
    </section>
  );
}

export function RegisterPage() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const username = String(form.get("username") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const goal = String(form.get("goal") ?? "bulk");
    try {
      await register({ username, email, password });
      sessionStorage.setItem("ironpulse.signupGoal", goal);
      navigate("/onboarding");
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "Unable to create your account.";
      if (message.includes("Email Already Exists")) setError("An account already uses this email. Sign in instead.");
      else setError(message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <AuthPitch variant="signup" />
      <section className="auth-panel">
        <div className="auth-card">
          <header className="auth-heading"><h2>Create Account</h2><p>Start your fitness journey today.</p></header>
          <form className="form-stack" onSubmit={submit}>
            {error && <div className="inline-error" role="alert">{error}</div>}
            <div className="field"><label htmlFor="username">Full Name</label><input id="username" name="username" autoComplete="name" placeholder="John Doe" minLength={3} maxLength={20} required /></div>
            <div className="field"><label htmlFor="signup-email">Email Address</label><input id="signup-email" name="email" type="email" autoComplete="email" placeholder="john@example.com" maxLength={50} required /></div>
            <div className="field"><label htmlFor="signup-password">Password</label><div className="password-field"><input id="signup-password" name="password" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="••••••••" minLength={8} required /><button type="button" className="password-toggle" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((value) => !value)}>{showPassword ? "◉" : "◎"}</button></div></div>
            <div className="field"><label htmlFor="signup-goal">Primary Fitness Goal</label><select id="signup-goal" name="goal" defaultValue="bulk"><option value="bulk">Build muscle</option><option value="cut">Lose fat</option><option value="recomp">Body recomposition</option><option value="strength">Get stronger</option><option value="endurance">Improve endurance</option></select></div>
            <label className="form-check"><input type="checkbox" required /><span>By getting started, you agree to our <a href="#/contact">Terms of Service</a> and <a href="#/contact">Privacy Policy</a>.</span></label>
            <button className="btn full" type="submit" disabled={busy}>{busy ? "Creating account…" : "Join the Pulse"}</button>
          </form>
          <div className="separator">Or continue with</div>
          <div className="social-row"><button type="button" disabled title="Social sign-in is not available in the backend">G&nbsp; Google</button><button type="button" disabled title="Social sign-in is not available in the backend">●&nbsp; Apple</button></div>
          <p className="auth-foot">Already have an account? <Link href="/login">Log in here</Link></p>
          <p className="auth-note">Email and password accounts only</p>
        </div>
      </section>
    </main>
  );
}

export function LoginPage({ onNotice }: AuthPageProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const remember = form.get("remember") === "on";
    try {
      await login({ email, password }, remember);
      navigate("/dashboard");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <AuthPitch variant="login" />
      <section className="auth-panel">
        <div className="auth-card compact">
          <header className="auth-heading"><h2>Secure Login</h2><p>Enter your credentials to access your dashboard.</p></header>
          <form className="form-stack" onSubmit={submit}>
            {error && <div className="inline-error" role="alert">{error}</div>}
            <div className="field"><label htmlFor="login-email">Email Address</label><input id="login-email" name="email" type="email" autoComplete="email" placeholder="name@domain.com" maxLength={50} required /></div>
            <div className="field">
              <div className="form-topline"><label htmlFor="login-password">Password</label><button className="form-link link-button" type="button" onClick={() => onNotice("Password reset is not supported by the current backend.")}>Forgot Password?</button></div>
              <div className="password-field"><input id="login-password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="••••••••" minLength={8} required /><button type="button" className="password-toggle" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((value) => !value)}>{showPassword ? "◉" : "◎"}</button></div>
            </div>
            <label className="form-check remember-check"><input type="checkbox" name="remember" /><span>Keep me logged in</span></label>
            <button className="btn full login-submit" type="submit" disabled={busy}>{busy ? "Signing in…" : "Login to Pulse  →"}</button>
          </form>
          <div className="separator">Fast access</div>
          <div className="social-row"><button type="button" disabled title="Social sign-in is not available in the backend">G&nbsp; Google</button><button type="button" disabled title="Social sign-in is not available in the backend">●&nbsp; Apple</button></div>
          <p className="auth-foot">New to IronPulse? <Link href="/register">Create an account</Link></p>
        </div>
      </section>
    </main>
  );
}
