export class ChatGroupDto {
  createdAt: string;
  updatedAt: string;
  latestChatId?: string;
  userId?: string;
  claimId?: string;
  type: 'TICKET' | 'HELP';
  isRead: "1" | "0"
}
