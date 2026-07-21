import type { ReactNode } from 'react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Copy, Trash2 } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useBoard, useBoardMembers, useCurrentBoardRole, useRemoveBoardMember, useUpdateBoardMemberRole } from '@/hooks/useBoards';
import { useCreateInvite, useInvites, useRevokeInvite } from '@/hooks/useInvites';
import type { AssignableBoardRole } from '@/types';
import { getApiErrorMessage } from '@/lib/api';
import { initials } from '@/lib/utils';

const ASSIGNABLE_ROLES: AssignableBoardRole[] = ['ADMIN', 'MEMBER', 'VIEWER'];

export default function BoardSettingsPage(): ReactNode {
  const { id } = useParams<{ id: string }>();
  const boardId = id as string;
  const { data: board } = useBoard(boardId);
  const { data: members } = useBoardMembers(boardId);
  const { data: invites } = useInvites(boardId);
  const role = useCurrentBoardRole(boardId);
  const canManage = role === 'OWNER' || role === 'ADMIN';

  const updateRole = useUpdateBoardMemberRole(boardId);
  const removeMember = useRemoveBoardMember(boardId);
  const createInvite = useCreateInvite(boardId);
  const revokeInvite = useRevokeInvite(boardId);

  const [email, setEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<AssignableBoardRole>('MEMBER');
  const [error, setError] = useState<string | null>(null);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  async function handleInvite(): Promise<void> {
    setError(null);
    try {
      await createInvite.mutateAsync({ email, role: inviteRole });
      setEmail('');
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  function copyToken(token: string): void {
    void navigator.clipboard.writeText(token);
    setCopiedToken(token);
    setTimeout(() => setCopiedToken(null), 1500);
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl px-4 py-8">
        <Link
          to={`/boards/${boardId}`}
          className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          {board?.name ?? 'Board'}
        </Link>
        <h1 className="mb-6 text-2xl font-semibold">Members & invites</h1>

        <section className="mb-8">
          <h2 className="mb-3 text-sm font-medium text-muted-foreground">Members</h2>
          <div className="space-y-2">
            {(members ?? []).map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between rounded-md border border-border p-3"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                    {initials(member.user.name)}
                  </span>
                  <div>
                    <p className="text-sm font-medium">{member.user.name}</p>
                    <p className="text-xs text-muted-foreground">{member.user.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {canManage && member.role !== 'OWNER' ? (
                    <>
                      <select
                        value={member.role}
                        onChange={(e) =>
                          updateRole.mutate({
                            userId: member.userId,
                            role: e.target.value as AssignableBoardRole,
                          })
                        }
                        className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                      >
                        {ASSIGNABLE_ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => removeMember.mutate(member.userId)}
                        className="text-muted-foreground hover:text-destructive"
                        title="Remove member"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </>
                  ) : (
                    <Badge variant="secondary">{member.role}</Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {canManage ? (
          <section className="mb-8">
            <h2 className="mb-3 text-sm font-medium text-muted-foreground">Invite a member</h2>
            <div className="flex flex-wrap items-end gap-2 rounded-md border border-border p-3">
              <div className="flex-1 space-y-1.5">
                <Label htmlFor="invite-email">Email</Label>
                <Input
                  id="invite-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="teammate@example.com"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="invite-role">Role</Label>
                <select
                  id="invite-role"
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as AssignableBoardRole)}
                  className="h-9 rounded-md border border-input bg-background px-2 text-sm"
                >
                  {ASSIGNABLE_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <Button onClick={handleInvite} disabled={!email.trim() || createInvite.isPending}>
                Send invite
              </Button>
            </div>
            {error ? <p className="mt-2 text-sm text-destructive">{error}</p> : null}
          </section>
        ) : null}

        {canManage ? (
          <section>
            <h2 className="mb-3 text-sm font-medium text-muted-foreground">Pending invites</h2>
            <p className="mb-3 text-xs text-muted-foreground">
              No email is sent (v1). Copy the token and share it — the invitee accepts it after
              logging in.
            </p>
            <div className="space-y-2">
              {(invites ?? [])
                .filter((invite) => invite.status === 'PENDING')
                .map((invite) => (
                  <div
                    key={invite.id}
                    className="flex items-center justify-between rounded-md border border-border p-3"
                  >
                    <div>
                      <p className="text-sm font-medium">{invite.email}</p>
                      <p className="text-xs text-muted-foreground">
                        {invite.role} · expires {new Date(invite.expiresAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => copyToken(invite.token)}
                        className="flex items-center gap-1 rounded-md border border-input px-2 py-1 text-xs hover:bg-accent"
                      >
                        {copiedToken === invite.token ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        {copiedToken === invite.token ? 'Copied' : 'Copy token'}
                      </button>
                      <button
                        type="button"
                        onClick={() => revokeInvite.mutate(invite.id)}
                        className="text-muted-foreground hover:text-destructive"
                        title="Revoke invite"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              {(invites ?? []).filter((invite) => invite.status === 'PENDING').length === 0 ? (
                <p className="text-sm text-muted-foreground">No pending invites</p>
              ) : null}
            </div>
          </section>
        ) : null}
      </div>
    </AppShell>
  );
}
