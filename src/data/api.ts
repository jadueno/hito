/**
 * Cliente de la API. En producción la URL llega en el build (VITE_API_URL); en local se deduce del host,
 * para poder abrir la app desde el móvil por la misma red.
 */
export const API_URL = import.meta.env.VITE_API_URL || `${window.location.protocol}//${window.location.hostname}:3014`;

const SESSION_KEY = "hito.session";

export class ApiError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const session = {
  get(): string | null {
    try {
      return localStorage.getItem(SESSION_KEY);
    } catch {
      return null;
    }
  },
  set(token: string): void {
    try {
      localStorage.setItem(SESSION_KEY, token);
    } catch {
      // Sin almacenamiento (modo privado estricto) la sesión dura lo que la pestaña: no es un error.
    }
  },
  clear(): void {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      // Igual que arriba.
    }
  },
};

let onUnauthorized: () => void = () => {};
/** Qué hacer cuando la sesión caduca a mitad de uso: la app vuelve al login. */
export function setUnauthorizedHandler(handler: () => void): void {
  onUnauthorized = handler;
}

export async function request<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const token = session.get();
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: options.method ?? "GET",
      headers: {
        ...(options.body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiError(0, "No hay conexión con el servidor. Prueba otra vez en un momento.");
  }
  if (response.status === 401 && path !== "/login") {
    session.clear();
    onUnauthorized();
  }
  if (!response.ok) {
    const data = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new ApiError(response.status, data?.error ?? "Algo ha fallado. Prueba otra vez.");
  }
  return (response.status === 204 ? undefined : await response.json()) as T;
}

export async function login(username: string, password: string): Promise<void> {
  const { token } = await request<{ token: string }>("/login", { method: "POST", body: { username, password } });
  session.set(token);
}
