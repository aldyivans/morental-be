class LostFinderType {
  static ACTIVE = 'ACTIVE_LOST_FINDER';
  static ONPROGRESS = 'ONPROGRESS_LOST_FINDER';
  static INACTIVE = 'INACTIVE_LOST_FINDER';
  static REJECTED = 'REJECTED_LOST_FINDER';

  static getStr(en: string) {
    switch (en) {
      case LostFinderType.ACTIVE:
        return 'Terlapor Ditemukan';
      case LostFinderType.ONPROGRESS:
        return 'Proses Mediasi';
      case LostFinderType.INACTIVE:
        return 'Barang Dikembalikan';
      case LostFinderType.REJECTED:
        return 'Laporan Ditolak';
      default:
        return 'Unknown';
    }
  }

  static getColor(en: string) {
    switch (en) {
      case LostFinderType.ACTIVE:
        return '#28a745';
      case LostFinderType.ONPROGRESS:
        return '#FF9900';
      case LostFinderType.INACTIVE:
        return '#6c757d';
      case LostFinderType.REJECTED:
        return '#ff0000';
      default:
        return 'Unknown';
    }
  }
}

const LostFinderTypeOpts = [
  { value: LostFinderType.ACTIVE, label: LostFinderType.getStr(LostFinderType.ACTIVE) },
  { value: LostFinderType.ONPROGRESS, label: LostFinderType.getStr(LostFinderType.ONPROGRESS) },
  { value: LostFinderType.INACTIVE, label: LostFinderType.getStr(LostFinderType.INACTIVE) },
  { value: LostFinderType.REJECTED, label: LostFinderType.getStr(LostFinderType.REJECTED) }
];

export { LostFinderType, LostFinderTypeOpts };
