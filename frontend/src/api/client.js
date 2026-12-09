const statusTeksten = {
  400: "De invoer is niet geldig.",
  401: "Niet ingelogd.",
  403: "Onvoldoende rechten.",
  404: "Niet gevonden.",
  502: "De API is niet bereikbaar. Draait de backend?",
};

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export async function apiRequest(path, options = {}) {
  const { body, ...rest } = options;

  const request = {
    ...rest,
    credentials: "include",
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...rest.headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  };

  const result = await fetch(`/api${path}`, request);

  if (!result.ok) {
    const message = statusTeksten[result.status] ?? `Er ging iets mis (${result.status}).`;
    throw new ApiError(result.status, message);
  }

  return result.status === 204 ? null : result.json();
}
