import "server-only"

const API_URL = process.env.API_URL ?? "http://localhost:8000"

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options)
    this.name = "ApiError"
  }
}

type FastApiValidationIssue = { loc: (string | number)[]; msg: string }
type FastApiErrorBody = { detail?: string | FastApiValidationIssue[] }

function describeError(body: FastApiErrorBody, status: number): string {
  if (typeof body.detail === "string") return body.detail
  if (Array.isArray(body.detail)) {
    return body.detail
      .map((issue) => `${issue.loc.filter((part) => part !== "body").join(".")}: ${issue.msg}`)
      .join(" · ")
  }
  return `Error ${status} en la API`
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  if (init.body !== undefined) headers.set("Content-Type", "application/json")

  let res: Response
  try {
    res = await fetch(`${API_URL}/api${path}`, { ...init, headers })
  } catch (cause) {
    throw new ApiError(503, `No se pudo conectar con la API en ${API_URL}`, { cause })
  }

  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as FastApiErrorBody
    throw new ApiError(res.status, describeError(body, res.status))
  }
  if (res.status === 204) return undefined as T
  return (await res.json()) as T
}
