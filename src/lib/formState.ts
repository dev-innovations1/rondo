import type { z } from 'zod';

export type FormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
  isDone?: boolean;
};

export type FormAction = (state: FormState, formData: FormData) => Promise<FormState>;

export function getFieldErrors(error: z.ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};

  for (const { path, message } of error.issues) {
    fieldErrors[String(path[0])] ??= message;
  }

  return fieldErrors;
}

export function getTypedValues(formData: FormData, names: string[]): Record<string, string> {
  return Object.fromEntries(names.map((name) => [name, String(formData.get(name) ?? '')]));
}
