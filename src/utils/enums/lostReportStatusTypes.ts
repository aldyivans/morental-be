class LostReportType {
  static ACTIVE = 'ACTIVE_LOST_REPORT';
  static INACTIVE = 'INACTIVE_LOST_REPORT';
  static REJECT = 'REJECT_LOST_REPORT';

  static getStr(en: string) {
    switch (en) {
      case LostReportType.ACTIVE:
        return 'Reported Missing';
      case LostReportType.INACTIVE:
        return 'Founded';
      case LostReportType.REJECT:
        return 'Rejected';
      default:
        return null;
    }
  }

  static getStrIdn(id: string) {
    switch (id) {
      case LostReportType.ACTIVE:
        return 'Terlapor Hilang';
      case LostReportType.INACTIVE:
        return 'Barang Ditemukan';
      case LostReportType.REJECT:
        return 'Laporan Kehilangan Ditolak';
      default:
        return null;
    }
  }

  static getColor(en: string) {
    switch (en) {
      case LostReportType.ACTIVE:
        return '#28a745';
      case LostReportType.INACTIVE:
        return '#6c757d';
      case LostReportType.REJECT:
        return '#ff0000';
      default:
        return 'Unknown';
    }
  }
}

const LostReportTypeOpts = [
  { value: LostReportType.ACTIVE, label: LostReportType.getStr(LostReportType.ACTIVE) },
  { value: LostReportType.INACTIVE, label: LostReportType.getStr(LostReportType.INACTIVE) },
  { value: LostReportType.REJECT, label: LostReportType.getStr(LostReportType.REJECT) }
];

export { LostReportType, LostReportTypeOpts };
