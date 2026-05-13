export class NotificationSettingsDto {
  type: 'PUSH_NOTIFICATION' | 'EMAIL';
  isActive: boolean;
  activities: Array<'CLAIM' | 'MOD' | 'STORE' | 'LOST_REPORT' | 'ANNOUNCEMENT' | 'BANNER'>;
}
