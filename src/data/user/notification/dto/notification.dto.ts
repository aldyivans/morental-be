export class NotificationDto {
  title: string;
  message: string;
  isRead: string;
  recipient: any;
  claimId: string;
  url?: string;
  rejectReason?: string;
  attachment?: string;
  hexId?: string;
  ticketCode?: string;
  noEmail?: boolean;
  pic?: string;
}
