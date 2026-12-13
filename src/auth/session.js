const SESSION_KEY = "snapbuy-auth-session";
const EXPIRED_SESSION_KEY = "snapbuy-session-expired";
const ALLOWED_ROLES = ["USER", "ADMIN"];

const decodeToken = (token) => {
    try {
        const payload = token.split(".")[1];
        const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
        const paddedBase64 = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
        return JSON.parse(atob(paddedBase64));
    } catch {
        return {};
    }
};

const normalizeRole = (value) => {
    if (Array.isArray(value)) return normalizeRole(value[0]);
    if (value && typeof value === "object") {
        return normalizeRole(value.authority || value.name || value.role);
    }
    const role = String(value || "").replace(/^ROLE_/, "").toUpperCase();
    return ALLOWED_ROLES.includes(role) ? role : "";
};

export const getStoredSession = () => {
    try {
        const session = JSON.parse(sessionStorage.getItem(SESSION_KEY));
        if (!session || !session.token || !session.user || !ALLOWED_ROLES.includes(session.user.role)) return null;

        const claims = decodeToken(session.token);
        if (claims.exp && claims.exp * 1000 <= Date.now()) {
            sessionStorage.removeItem(SESSION_KEY);
            sessionStorage.setItem(EXPIRED_SESSION_KEY, "true");
            return null;
        }
        return session;
    } catch {
        sessionStorage.removeItem(SESSION_KEY);
        return null;
    }
};

export const getStoredToken = () => {
    const session = getStoredSession();
    if (!session && sessionStorage.getItem(EXPIRED_SESSION_KEY) === "true") {
        sessionStorage.removeItem(EXPIRED_SESSION_KEY);
        window.dispatchEvent(new Event("snapbuy:session-expired"));
    }
    return session ? session.token : null;
};

export const saveSessionFromResponse = (payload, fallbackEmail = "") => {
    const data = payload;
    const token = data && data.accessToken;
    if (typeof token !== "string" || !token) {
        throw new Error("The authentication response did not include a JWT token.");
    }

    const claims = decodeToken(token);
    const role = normalizeRole(data.role || claims.role);
    if (!role) throw new Error("The authentication response did not include a supported role.");
    const user = {
        id: claims.sub || null,
        name: data.fullName || claims.name || "",
        email: data.email || claims.sub || fallbackEmail,
        role,
    };
    const session = { token, user };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
};

export const clearStoredSession = () => sessionStorage.removeItem(SESSION_KEY);

export const consumeExpiredSessionFlag = () => {
    const expired = sessionStorage.getItem(EXPIRED_SESSION_KEY) === "true";
    sessionStorage.removeItem(EXPIRED_SESSION_KEY);
    return expired;
};

export const clearExpiredSessionFlag = () => sessionStorage.removeItem(EXPIRED_SESSION_KEY);