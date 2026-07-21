export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

export interface ApiErrorEnvelope {
  statusCode: number;
  code: string;
  message: string;
  timestamp: string;
  path: string;
}

export interface Workspace {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface Board {
  id: string;
  workspaceId: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export type BoardRole = 'OWNER' | 'ADMIN' | 'MEMBER' | 'VIEWER';
export type AssignableBoardRole = 'ADMIN' | 'MEMBER' | 'VIEWER';
export type InviteStatus = 'PENDING' | 'ACCEPTED' | 'REVOKED';

export interface BoardMember {
  id: string;
  boardId: string;
  userId: string;
  role: BoardRole;
  createdAt: string;
  deletedAt: string | null;
  user: { id: string; email: string; name: string };
}

export interface BoardInvite {
  id: string;
  boardId: string;
  email: string;
  role: BoardRole;
  token: string;
  status: InviteStatus;
  invitedById: string;
  expiresAt: string;
  createdAt: string;
  deletedAt: string | null;
}

export interface Label {
  id: string;
  boardId: string;
  name: string;
  color: string;
  createdAt: string;
  deletedAt: string | null;
}

export interface CardLabelLink {
  cardId: string;
  labelId: string;
  label: Label;
}

export interface CardAssigneeLink {
  cardId: string;
  userId: string;
  user: { id: string; email: string; name: string };
}

export interface Card {
  id: string;
  listId: string;
  title: string;
  description: string | null;
  position: number;
  dueDate: string | null;
  coverColor: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  cardLabels: CardLabelLink[];
  assignees: CardAssigneeLink[];
}

export interface List {
  id: string;
  boardId: string;
  name: string;
  position: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface ListWithCards extends List {
  cards: Card[];
}

export interface BoardDetail extends Board {
  lists: ListWithCards[];
}

export interface Checklist {
  id: string;
  cardId: string;
  title: string;
  position: number;
  createdAt: string;
  deletedAt: string | null;
}

export interface ChecklistItem {
  id: string;
  checklistId: string;
  title: string;
  isDone: boolean;
  position: number;
  createdAt: string;
  deletedAt: string | null;
}

export interface ChecklistDetail extends Checklist {
  items: ChecklistItem[];
}

export interface Comment {
  id: string;
  cardId: string;
  authorId: string;
  body: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  author: { id: string; email: string; name: string };
}
