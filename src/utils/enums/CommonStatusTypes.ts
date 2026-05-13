class CommonStatusType {
  static ANNOUNCEMENT = 'ANNOUNCEMENT';
  static NEW_MESSAGE_HELP = 'NEW_MESSAGE_HELP';

  static getStr(en: string) {
    switch (en) {
      case CommonStatusType.ANNOUNCEMENT:
        return 'Announcement';
      case CommonStatusType.NEW_MESSAGE_HELP:
        return 'New Message';
      default:
        return null;
    }
  }

  static getStrIdn(id: string) {
    switch (id) {
      case CommonStatusType.ANNOUNCEMENT:
        return 'Pengumuman';
      case CommonStatusType.NEW_MESSAGE_HELP:
        return 'Pesan Baru';
      default:
        return null;
    }
  }
}

export { CommonStatusType };
