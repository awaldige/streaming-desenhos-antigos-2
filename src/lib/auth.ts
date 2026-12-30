import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const COOKIE_NAME = "da_admin_session";
const SESSION_DURATION = 60 * 60 * 8;

function getSecret() {
  const secret = process.env.AUTH_SECRET;

  if (!secret) {
    throw new Error("AUTH_SECRET não configurada.");
  }

  return new TextEncoder().encode(secret);
}

export async function criarSessaoAdmin(userId: number) {
  const token = await new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(userId))
    .setIssuedAt()
    .setExpirationTime("8h")
    .setIssuer("streaming-desenhos-antigos")
    .setAudience("da-admin")
    .sign(getSecret());

  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION,
  });
}

export async function verificarSessaoAdmin() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;

    if (!token) return null;

    const { payload } = await jwtVerify(token, getSecret(), {
      algorithms: ["HS256"],
      issuer: "streaming-desenhos-antigos",
      audience: "da-admin",
    });

    if (payload.role !== "admin" || !payload.sub) {
      return null;
    }

    return {
      userId: Number(payload.sub),
    };
  } catch {
    return null;
  }
}

export async function encerrarSessaoAdmin() {
  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}


const SUBSCRIBER_COOKIE_NAME = "da_subscriber_session";

export async function criarSessaoAssinante(userId: number) {
  const token = await new SignJWT({ role: "assinante" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(userId))
    .setIssuedAt()
    .setExpirationTime("8h")
    .setIssuer("streaming-desenhos-antigos")
    .setAudience("da-subscriber")
    .sign(getSecret());

  const cookieStore = await cookies();

  cookieStore.set(SUBSCRIBER_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION,
  });
}

export async function verificarSessaoAssinante() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SUBSCRIBER_COOKIE_NAME)?.value;

    if (!token) return null;

    const { payload } = await jwtVerify(token, getSecret(), {
      algorithms: ["HS256"],
      issuer: "streaming-desenhos-antigos",
      audience: "da-subscriber",
    });

    if (payload.role !== "assinante" || !payload.sub) {
      return null;
    }

    const userId = Number(payload.sub);

    if (!Number.isSafeInteger(userId) || userId <= 0) {
      return null;
    }

    return { userId };
  } catch {
    return null;
  }
}

export async function encerrarSessaoAssinante() {
  const cookieStore = await cookies();

  cookieStore.set(SUBSCRIBER_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

