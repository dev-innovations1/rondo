import { type ComponentProps, useId } from 'react';
import { Input } from './Input';

type FieldProps = Omit<ComponentProps<'input'>, 'id'> & {
  label: string;
  hint?: string;
  error?: string;
};

export function Field({ label, hint, error, ...props }: FieldProps) {
  const id = useId();
  const noteId = `${id}-note`;
  const note = error ?? hint;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <Input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? noteId : undefined}
        {...props}
      />
      {note && (
        <p
          id={noteId}
          className={
            error ? 'text-sm font-medium text-destructive' : 'text-sm text-muted-foreground'
          }
        >
          {note}
        </p>
      )}
    </div>
  );
}
