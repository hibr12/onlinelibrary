import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { libraryApi } from "../../libraryApi";

const labels = { login: "Log in", register: "Register", reset: "Reset password" };

export default function AccountForm({ action, onAccount }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [recoveryCode, setRecoveryCode] = useState("");
  const navigate = useNavigate();
  const { state } = useLocation();
  const next = state?.next?.startsWith("/") && !state.next.startsWith("//") ? state.next : "/loans";
  const creating = action !== "login";

  async function submit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    if (creating && data.password !== data.confirmation) {
      setError("Passwords do not match.");
      return;
    }
    delete data.confirmation;
    setBusy(true);
    setError("");
    try {
      const result = await libraryApi(action, data);
      if (result.account || action === "reset") onAccount(result.account ?? null);
      if (result.recoveryCode) setRecoveryCode(result.recoveryCode);
      else navigate(next, { replace: true });
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  if (recoveryCode) return (
    <section className="workflow">
      <h1>{action === "reset" ? "Password reset" : "Account created"}</h1>
      <p>Save this recovery code somewhere safe. You’ll need it if you forget your password.</p>
      <p><code className="recovery-code">{recoveryCode}</code></p>
      <Link to={action === "reset" ? "/login" : next} state={{ next }}>Continue</Link>
    </section>
  );

  return (
    <section className="workflow">
      <h1>{labels[action]}</h1>
      <form onSubmit={submit}>
        {action === "register" && <label>Full name <input name="name" autoComplete="name" maxLength={120} required /></label>}
        <label>Email <input type="email" name="email" autoComplete="username" maxLength={254} required /></label>
        {action === "reset" && <label>Recovery code <input name="recovery code" autoComplete="off" maxLength={64} required /></label>}
        <label>{action === "reset" ? "New password" : "Password"}
          <input type="password" name="password" autoComplete={creating ? "new-password" : "current-password"} minLength={creating ? 8 : undefined} maxLength={128} required />
        </label>
        {creating && <label>Confirm password <input type="password" name="confirmation" autoComplete="new-password" minLength={8} maxLength={128} required /></label>}
        {error && <p role="alert">{error}</p>}
        <button disabled={busy}>{labels[action]}</button>
      </form>
      {action === "login" ? (
        <p><Link to="/register" state={{ next }}>Create an account</Link> · <Link to="/forgot-password" state={{ next }}>Forgot password?</Link></p>
      ) : (
        <p><Link to="/login" state={{ next }}>Back to login</Link></p>
      )}
    </section>
  );
}
