import { cookies } from "next/headers";

const NAAM = "mmanager";
const DAGEN = 30;

/** De inlogcode uit de cookie, of null. Of hij nog geldig is, bepaalt de database. */
export async function leesSessie(): Promise<string | null> {
  const token = (await cookies()).get(NAAM)?.value ?? "";
  return /^[0-9a-f]{64}$/.test(token) ? token : null;
}

export async function zetSessie(token: string) {
  (await cookies()).set(NAAM, token, { httpOnly: true, secure: true, sameSite: "lax", path: "/mmanager", maxAge: DAGEN * 86_400 });
}

export async function wisSessie() {
  (await cookies()).set(NAAM, "", { httpOnly: true, secure: true, sameSite: "lax", path: "/mmanager", maxAge: 0 });
}
