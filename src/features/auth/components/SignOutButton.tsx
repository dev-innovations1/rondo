import { SubmitButton } from '@/components/ui/SubmitButton';
import { signOut } from '../actions/session';

export function SignOutButton({ children }: { children: string }) {
  return (
    <form action={signOut}>
      <SubmitButton variant="link" size="inline">
        {children}
      </SubmitButton>
    </form>
  );
}
