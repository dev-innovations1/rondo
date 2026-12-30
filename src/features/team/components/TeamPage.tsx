import { Plus } from 'lucide-react';
import Link from 'next/link';
import { buttonVariants } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Notice';
import { PageHeader } from '@/components/ui/PageHeader';
import { Links } from '@/config/paths';
import { getBranches, getInvitations, getPeople } from '../queries/getTeam';
import type { Viewer } from '../types';
import { BranchesTable } from './BranchesTable';
import { InvitationsTable } from './InvitationsTable';
import { PeopleTable } from './PeopleTable';

type TeamPageProps = {
  viewer: Viewer;
  invitationResult?: 'sent' | 'unsent';
};

function count(number: number, one: string, many: string) {
  return `${number} ${number === 1 ? one : many}`;
}

export async function TeamPage({ viewer, invitationResult }: TeamPageProps) {
  const { companyId, userId, role } = viewer;
  const isOwner = role === 'owner';
  const seesEverything = isOwner || role === 'auditor';
  const [people, branches, invitations] = await Promise.all([
    getPeople(companyId),
    getBranches(companyId),
    getInvitations(companyId),
  ]);

  const openBranches = branches.filter(({ isArchived }) => !isArchived);
  const peopleCount = count(people.length, 'person', 'people');
  const branchCount = count(openBranches.length, 'branch', 'branches');

  return (
    <>
      <PageHeader
        title="Team"
        description={seesEverything ? `${peopleCount} in ${branchCount}` : peopleCount}
        actions={
          isOwner && (
            <>
              <Link href={Links.team.newBranch} className={buttonVariants({ variant: 'outline' })}>
                <Plus aria-hidden="true" />
                Add branch
              </Link>
              <Link href={Links.team.invite} className={buttonVariants()}>
                <Plus aria-hidden="true" />
                Invite person
              </Link>
            </>
          )
        }
      />
      {invitationResult === 'sent' && <Notice tone="success">Invitation sent.</Notice>}
      {invitationResult === 'unsent' && (
        <Notice tone="error">
          The invitation is saved, but the email didn’t go out. Wait a minute and choose “Send
          again”.
        </Notice>
      )}
      <PeopleTable
        people={people}
        branches={branches}
        viewerId={userId}
        canEdit={isOwner}
        showsTwoFactor={seesEverything}
      />
      {invitations.length > 0 && (
        <InvitationsTable invitations={invitations} branches={branches} canEdit={isOwner} />
      )}
      {branches.length > 0 && (
        <BranchesTable branches={branches} people={people} canEdit={isOwner} />
      )}
    </>
  );
}
