import { useState } from "react";
import { ArrowLeft, LockKeyhole, LogOut } from "lucide-react";
import { isCognitoConfigured, signIn } from "./auth/cognito";

type Props = {
  onBack: () => void;
  error?: string;
  loading?: boolean;
  authenticated?: boolean;
  onSignOut?: () => void;
};

export default function AdminLogin({
  onBack,
  error,
  loading = false,
  authenticated = false,
  onSignOut,
}: Props) {
  const [redirecting, setRedirecting] = useState(false);
  const [signInError, setSignInError] = useState("");

  async function handleSignIn() {
    setSignInError("");
    setRedirecting(true);
    try {
      await signIn();
    } catch (cause) {
      setSignInError(cause instanceof Error ? cause.message : "Unable to start Cognito sign-in.");
      setRedirecting(false);
    }
  }

  return <main className="admin-login-shell">
    <section className="admin-login-card">
      <span className="admin-login-brand">COUNTER INTEL / RESTRICTED ACCESS</span>
      <h1>Admin <em>login.</em></h1>
      <p>Continue to the secure Amazon Cognito sign-in page to access the control room.</p>
      {!isCognitoConfigured && <div className="admin-login-config">COGNITO SETUP REQUIRED. Configure VITE_AWS_REGION, VITE_COGNITO_USER_POOL_ID, VITE_COGNITO_CLIENT_ID, and VITE_COGNITO_DOMAIN in your local .env file.</div>}
      {(error || signInError) && <div className="admin-login-error" role="alert">{error || signInError}</div>}
      {loading && <p role="status">CHECKING ADMINISTRATOR SESSION...</p>}
      <div className="admin-login-actions">
        {authenticated ? (
          <button className="admin-login-submit" type="button" onClick={onSignOut}>
            <LogOut size={14} /> SIGN OUT
          </button>
        ) : (
          <button className="admin-login-submit" type="button" onClick={handleSignIn} disabled={!isCognitoConfigured || redirecting || loading}>
            <LockKeyhole size={14} /> {redirecting ? "REDIRECTING..." : "CONTINUE WITH COGNITO"}
          </button>
        )}
        <button className="back-button admin-login-back" type="button" onClick={onBack}><ArrowLeft size={15}/> BACK TO COUNTER LOOKUP</button>
      </div>
    </section>
  </main>;
}
