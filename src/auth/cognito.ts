const SESSION_KEY = "swgoh-counter-intel-admin-session-v1";

type CognitoAuthResponse = {
  AuthenticationResult?: {
    AccessToken?: string;
    IdToken?: string;
    ExpiresIn?: number;
  };
  ChallengeName?: string;
  message?: string;
  Message?: string;
  __type?: string;
};

export interface AdminSession {
  accessToken: string;
  idToken: string;
  expiresAt: number;
}

const env = (import.meta as unknown as { env: Record<string, string | undefined> }).env;
const userPoolId = env.VITE_COGNITO_USER_POOL_ID ?? "";
const clientId = env.VITE_COGNITO_CLIENT_ID ?? "";
const region = env.VITE_AWS_REGION || userPoolId.split("_")[0] || "";

export const isCognitoConfigured = Boolean(userPoolId && clientId && region);

export function getAdminSession(): AdminSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as AdminSession;
    if (!session.accessToken || !session.idToken || !session.expiresAt || session.expiresAt <= Date.now()) {
      window.sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    window.sessionStorage.removeItem(SESSION_KEY);
    return null;
  }
}

export async function signIn(username: string, password: string): Promise<AdminSession> {
  if (!isCognitoConfigured) {
    throw new Error("Amazon Cognito is not configured. Add the User Pool settings to your local .env file first.");
  }

  const response = await fetch(`https://cognito-idp.${region}.amazonaws.com/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-amz-json-1.1",
      "X-Amz-Target": "AWSCognitoIdentityProviderService.InitiateAuth",
    },
    body: JSON.stringify({
      AuthFlow: "USER_PASSWORD_AUTH",
      ClientId: clientId,
      AuthParameters: { USERNAME: username, PASSWORD: password },
    }),
  });

  const payload = await response.json() as CognitoAuthResponse;
  if (!response.ok) {
    const message = payload.message || payload.Message || payload.__type?.split("#").pop() || "Authentication failed.";
    throw new Error(message);
  }

  if (payload.ChallengeName) {
    if (payload.ChallengeName === "NEW_PASSWORD_REQUIRED") {
      throw new Error("This account requires a password change. Set a permanent password for the administrator in the Cognito console, then sign in again.");
    }
    throw new Error(`Cognito requires an additional authentication step (${payload.ChallengeName}). This sign-in flow has not been configured for that challenge yet.`);
  }

  const result = payload.AuthenticationResult;
  if (!result?.AccessToken || !result.IdToken) {
    throw new Error("Cognito did not return a valid sign-in session.");
  }

  const session: AdminSession = {
    accessToken: result.AccessToken,
    idToken: result.IdToken,
    expiresAt: Date.now() + (result.ExpiresIn ?? 3600) * 1000,
  };
  window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export function signOut(): void {
  if (typeof window !== "undefined") window.sessionStorage.removeItem(SESSION_KEY);
}
