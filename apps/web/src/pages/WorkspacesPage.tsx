import type { ReactNode } from 'react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Folder, Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useCreateWorkspace, useWorkspaces } from '@/hooks/useWorkspaces';
import { getApiErrorMessage } from '@/lib/api';

export default function WorkspacesPage(): ReactNode {
  const { data: workspaces, isLoading } = useWorkspaces();
  const createWorkspace = useCreateWorkspace();
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function handleCreate(): Promise<void> {
    setError(null);
    try {
      await createWorkspace.mutateAsync({ name, description: description || undefined });
      setIsOpen(false);
      setName('');
      setDescription('');
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Workspaces</h1>
          <Button onClick={() => setIsOpen(true)}>
            <Plus className="h-4 w-4" />
            New workspace
          </Button>
        </div>

        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading workspaces…</p>
        ) : workspaces && workspaces.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {workspaces.map((workspace) => (
              <Link
                key={workspace.id}
                to={`/workspaces/${workspace.id}`}
                className="rounded-lg border border-border bg-background p-4 shadow-sm transition-colors hover:border-primary/50 hover:bg-accent"
              >
                <div className="mb-2 flex items-center gap-2">
                  <Folder className="h-5 w-5 text-muted-foreground" />
                  <h2 className="font-medium">{workspace.name}</h2>
                </div>
                {workspace.description ? (
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {workspace.description}
                  </p>
                ) : null}
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-border p-10 text-center">
            <p className="mb-3 text-sm text-muted-foreground">
              No workspaces yet. Create your first one to get started.
            </p>
            <Button onClick={() => setIsOpen(true)}>
              <Plus className="h-4 w-4" />
              New workspace
            </Button>
          </div>
        )}
      </div>

      <Dialog open={isOpen} onClose={() => setIsOpen(false)}>
        <DialogHeader>
          <DialogTitle>Create workspace</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="workspace-name">Name</Label>
            <Input
              id="workspace-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Acme team"
              autoFocus
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="workspace-description">Description (optional)</Label>
            <Input
              id="workspace-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this workspace for?"
            />
          </div>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleCreate} disabled={!name.trim() || createWorkspace.isPending}>
            Create
          </Button>
        </DialogFooter>
      </Dialog>
    </AppShell>
  );
}
