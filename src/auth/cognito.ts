import { UserManager, WebStorageStateStore, type User } from "oidc-client-ts";

const env = (import.meta as unknown as { env: Record<string, string | undefined> }).env;
const region = env.VITE_AWS_REGION ?? "sa-east-1";
const userPoolId = env.VITE_COGNITO_USER_POOL_ID ?? "sa-east-1_VNykibb9T";
const clientId = env.VITE_COGNITO_CLIENT_ID ?? "4jj07lh6hbs1a6urt3umvgad3g";
const cognitoDomain = (env.VITE_COGNITO_DOMAIN ?? "sa-east-1vnykibb9t.auth.sa-east-1.amazoncognito.com").replace(/^https?:\/\//, "").replace(/\/$/, "");

export const isCognitoConfigured = Boolean(region && userPoolId && clientId && cognitoDomain);

export interface AdminSession {
  accessToken: string;
  idToken: string;
  expiresAt: number;
  groups: string[];
}

let userManager: UserManager | null = null;
let initializationPromise: Promise<AdminSession | null> | null = null;

function getUserManager(): UserManager {
  if (!isCognitoConfigured) {
    throw new Error("Amazon Cognito is not configured. Check the VITE_COGNITO_* values in your .env file.");
  }

  if (!userManager) {
    userManager = new UserManager({
      authority: `https://cognito-idp.${region}.amazonaws.com/${userPoolId}`,
      client_id: clientId,
      redirect_uri: window.location.origin,
      post_logout_redirect_uri: window.location.origin,
      response_type: "code",
      scope: "openid email",
      userStore: new WebStorageStateStore({ store: window.sessionStorage }),
      stateStore: new WebStorageStateStore({ store: window.sessionStorage }),
      loadUserInfo: false,
      automaticSilentRenew: false,
      monitorSession: false,
    });
  }

  return userManager;
}

function toAdminSession(user: User | null): AdminSession | null {
  if (!user || user.expired || !user.access_token || !user.id_token) return null;

  const claims = user.profile as Record<string, unknown>;
  const rawGroups = claims["cognito:groups"];
  const groups = Array.isArray(rawGroups)
    ? rawGroups.filter((group): group is string => typeof group === "string")
    : typeof rawGroups === "string" ? [rawGroups] : [];

  return {
    accessToken: user.access_token,
    idToken: user.id_token,
    expiresAt: (user.expires_at ?? 0) * 1000,
    groups,
  };
}

export function initializeAuth(): Promise<AdminSession | null> {
  if (!initializationPromise) {
    initializationPromise = (async () => {
      if (!isCognitoConfigured) return null;

      const manager = getUserManager();
      const hasAuthorizationResponse = new URLSearchParams(window.location.search).has("code")
        || new URLSearchParams(window.location.search).has("error");

      if (hasAuthorizationResponse) {
        await manager.signinRedirectCallback();
        window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);
      }

      const user = await manager.getUser();
      const session = toAdminSession(user);
      if (!session) await manager.removeUser();
      return session;
    })().catch(error => {
      initializationPromise = null;
      throw error;
    });
  }

  return initializationPromise;
}

export async function signIn(): Promise<void> {
  await getUserManager().signinRedirect();
}

export async function signOut(): Promise<void> {
  const manager = getUserManager();
  await manager.removeUser();

  const logoutUrl = new URL("/logout", `https://${cognitoDomain}`);
  logoutUrl.searchParams.set("client_id", clientId);
  logoutUrl.searchParams.set("logout_uri", window.location.origin);
  window.location.assign(logoutUrl.toString());
}
