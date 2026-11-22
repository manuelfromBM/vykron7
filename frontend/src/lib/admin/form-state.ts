export type FormState =
  | { status: "idle" }
  | { status: "success"; message: string }
  | { status: "error"; message: string }

export const initialFormState: FormState = { status: "idle" }
