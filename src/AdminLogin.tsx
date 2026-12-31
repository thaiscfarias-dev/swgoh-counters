import { useState, type FormEvent } from "react";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { isCognitoConfigured, signIn, type AdminSession } from "./auth/cognito";

type Props = {
  onBack: () => void;
  onAuthenticated: (session: AdminSession) => void;
};

export default function AdminLogin({ onBack, onAuthenticated }: Props) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const session = await signIn(username.trim(), password);
      setPassword("");
      onAuthenticated(session);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to sign in. Check your credentials and try again.");
    } finally {
      setLoading(false);
    }
  }

  return <main className="admin-login-shell">
    <section className="admin-login-card">
      <span className="admin-login-brand">COUNTER INTEL / RESTRICTED ACCESS</span>
      <h1>Admin <em>login.</em></h1>
      <p>Sign in with the administrator account to access the control room.</p>
      <form className="admin-login-form" onSubmit={handleSubmit}>
        <label>USERNAME<input autoComplete="username" value={username} onChange={event => setUsername(event.target.value)} required disabled={!isCognitoConfigured}/></label>
        <label>PASSWORD<input type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} required disabled={!isCognitoConfigured}/></label>
        <button className="admin-login-submit" type="submit" disabled={!isCognitoConfigured || loading || !username.trim() || !password}>
          <LockKeyhole size={14} /> {loading ? "AUTHENTICATING..." : "SIGN IN"}
        </button>
      </form>
      {!isCognitoConfigured && <div className="admin-login-config">COGNITO SETUP REQUIRED. Create an Amazon Cognito User Pool and configure VITE_AWS_REGION, VITE_COGNITO_USER_POOL_ID, and VITE_COGNITO_CLIENT_ID in your local .env file. No password is stored in this application.</div>}
      {error && <div className="admin-login-error" role="alert">{error}</div>}
      <button className="back-button admin-login-back" type="button" onClick={onBack}><ArrowLeft size={15}/> BACK TO COUNTER LOOKUP</button>
    </section>
  </main>;
}
