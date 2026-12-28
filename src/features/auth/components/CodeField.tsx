import { Field } from '@/components/ui/Field';

export function CodeField({ error }: { error?: string }) {
  return (
    <Field
      label="6-digit code"
      name="code"
      inputMode="numeric"
      autoComplete="one-time-code"
      // Room for a space in the middle, the way many apps show the code.
      maxLength={7}
      placeholder="000000"
      required
      autoFocus
      error={error}
      className="h-17 rounded-2xl border-2 border-foreground px-5.5 text-3xl font-semibold tracking-[0.34em]"
    />
  );
}
