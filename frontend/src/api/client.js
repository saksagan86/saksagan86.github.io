const statusTeksten = {
  400: "De invoer is niet geldig.",
  401: "Niet ingelogd (401). Log in om dit te doen.",
  403: "Onvoldoende rechten (403). Alleen een Editor of Admin mag dit.",
  404: "Niet gevonden.",
  502: "De API is niet bereikbaar. Draait de backend?",
};

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// CSRF (Les 11): vraag vóór elke schrijfactie een antiforgery-token op bij de API.
async function haalCsrfToken(signal) {
  const result = await fetch("/api/security/csrf", { credentials: "include", cache: "no-store", signal });
  if (!result.ok) throw new ApiError(result.status, "Beveiligingstoken ophalen is mislukt.");
  return (await result.json()).token;
}

export async function apiRequest(path, options = {}) {
  const { body, ...rest } = options;
  const method = (rest.method ?? "GET").toUpperCase();
  const csrf = method === "GET" ? {} : { "X-CSRF-TOKEN": await haalCsrfToken(rest.signal) };

  const request = {
    ...rest,
    credentials: "include",
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...csrf,
      ...rest.headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  };

  const result = await fetch(`/api${path}`, request);

  if (!result.ok) {
    const details = await leesValidatiefouten(result);
    const message =
      details ?? statusTeksten[result.status] ?? `Er ging iets mis (${result.status}).`;
    throw new ApiError(result.status, message);
  }

  const tekst = await result.text();
  return tekst ? JSON.parse(tekst) : null;
}

// Bij 400 stuurt ASP.NET een ValidationProblem met de fouten per veld.
async function leesValidatiefouten(result) {
  if (result.status !== 400) return null;
  try {
    const problem = await result.json();
    if (!problem.errors) return null;
    return Object.values(problem.errors).flat().join(" ");
  } catch {
    return null;
  }
}
