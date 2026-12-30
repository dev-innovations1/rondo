import { notFound } from 'next/navigation';
import { removePerson } from '../actions/people';
import { getBranches, getPeople } from '../queries/getTeam';
import type { Viewer } from '../types';
import { ConfirmAction } from './ConfirmAction';
import { EditPersonForm } from './EditPersonForm';
import { FormPage } from './FormPage';

export async function EditPersonPage({ viewer, personId }: { viewer: Viewer; personId: string }) {
  if (viewer.role !== 'owner') {
    notFound();
  }

  const [people, branches] = await Promise.all([
    getPeople(viewer.companyId),
    getBranches(viewer.companyId),
  ]);

  const person = people.find(({ id }) => id === personId);

  if (!person || person.userId === viewer.userId) {
    notFound();
  }

  return (
    <FormPage title={person.name} description={person.email ?? undefined}>
      <EditPersonForm
        person={person}
        branches={branches.filter(
          ({ id, isArchived }) => !isArchived || person.branchIds.includes(id),
        )}
      />
      <ConfirmAction
        id={person.id}
        title="Remove from the company"
        description="They lose access right away. You can invite them again later."
        label="Remove"
        confirmLabel={`Remove ${person.name}`}
        action={removePerson}
      />
    </FormPage>
  );
}
