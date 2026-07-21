import type { ReactNode } from 'react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, LayoutGrid, Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useWorkspace } from '@/hooks/useWorkspaces';
import { useBoards, useCreateBoard } from '@/hooks/useBoards';
import { getApiErrorMessage } from '@/lib/api';

export default function BoardsPage(): ReactNode {
  const { id } = useParams<{ id: string }>();
  const workspaceId = id as string;
  const { data: workspace } = useWorkspace(workspaceId);
  const { data: boards, isLoading } = useBoards(workspaceId);
  const createBoard = useCreateBoard(workspaceId);
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function handleCreate(): Promise<void> {
    setError(null);
    try {
      await createBoard.mutateAsync({ name, description: description || undefined });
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
        <Link
          to="/"
          className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Workspaces
        </Link>
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-semibold">{workspace?.name ?? 'Boards'}</h1>
          <Button onClick={() => setIsOpen(true)}>
            <Plus className="h-4 w-4" />
            New board
          </Button>
        </div>

        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading boards…</p>
        ) : boards && boards.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {boards.map((board) => (
              <Link
                key={board.id}
                to={`/boards/${board.id}`}
                className="rounded-lg border border-border bg-background p-4 shadow-sm transition-colors hover:border-primary/50 hover:bg-accent"
              >
                <div className="mb-2 flex items-center gap-2">
                  <LayoutGrid className="h-5 w-5 text-muted-foreground" />
                  <h2 className="font-medium">{board.name}</h2>
                </div>
                {board.description ? (
                  <p className="line-clamp-2 text-sm text-muted-foreground">{board.description}</p>
                ) : null}
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-border p-10 text-center">
            <p className="mb-3 text-sm text-muted-foreground">
              No boards yet. Create your first board to start planning.
            </p>
            <Button onClick={() => setIsOpen(true)}>
              <Plus className="h-4 w-4" />
              New board
            </Button>
          </div>
        )}
      </div>

      <Dialog open={isOpen} onClose={() => setIsOpen(false)}>
        <DialogHeader>
          <DialogTitle>Create board</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="board-name">Name</Label>
            <Input
              id="board-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Sprint planning"
              autoFocus
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="board-description">Description (optional)</Label>
            <Input
              id="board-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this board for?"
            />
          </div>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleCreate} disabled={!name.trim() || createBoard.isPending}>
            Create
          </Button>
        </DialogFooter>
      </Dialog>
    </AppShell>
  );
}
