class ClaimStatus {
  static SUBMITTED = 'SUBMITTED';
  static SUBMITTED_PAID_REVIEW = 'SUBMITTED_PAID_REVIEW';
  static SUBMITTED_PAID_APPROVED = 'SUBMITTED_PAID_APPROVED';
  static SUBMITTED_PAID_REJECTED = 'SUBMITTED_PAID_REJECTED';
  static SUBMITTED_PAID_CONFIRMED = 'SUBMITTED_PAID_CONFIRMED';
  static APPROVED = 'APPROVED';
  static CANCEL_BEFORE_DELIVERY = 'CANCEL_BEFORE_DELIVERY';
  static DELIVERY = 'DELIVERY';
  static DIRECT_DELIVERY = 'DIRECT_DELIVERY';
  static MOD_RECIEVED_BY_ADMIN = 'MOD_RECIEVED_BY_ADMIN';
  static TROUBLESHOOT = 'TROUBLESHOOT';
  static DELIVERED_TO_LOGISTIC = 'DELIVERED_TO_LOGISTIC';
  static DELIVERED_CANCELLED_LOGISTIC = 'DELIVERED_CANCELLED_LOGISTIC';
  static TROUBLESHOOT_ACCEPTED = 'TROUBLESHOOT_ACCEPTED';
  static REPAIR = 'REPAIR';
  static REPAIR_DONE = 'REPAIR_DONE';
  static REPAIR_CANCELLED = 'REPAIR_CANCELLED';
  static CLAIM_DELETED = 'CLAIM_DELETED';
  static RETURN = 'RETURN';
  static DONE = 'DONE';
  static DONE_WITH_REVIEW = 'DONE_WITH_REVIEW';
  static RETURN_REJECT_DONE = 'RETURN_REJECT_DONE';
  static REJECT = 'REJECT';
  static RETURN_REJECT = 'RETURN_REJECT';
  static ADD_SPAREPART = 'ADD_SPAREPART';
  static CONFIRM_ADD_SPAREPART = 'CONFIRM_ADD_SPAREPART';
  static AGREED_ADD_SPAREPART = 'AGREED_ADD_SPAREPART';
  static PAID = 'PAID';
  static PAID_CONFIRMED = 'PAID_CONFIRMED';
  static INFO_DONE = 'INFO_DONE';
  static REPAIR_WITH_FREE_ADDITIONAL = 'REPAIR_WITH_FREE_ADDITIONAL';
  static PAYMENT_REJECT = 'PAYMENT_REJECT';
  static NEW_MESSAGE = 'NEW_MESSAGE';
  static REACTIVED = 'REACTIVED';
  static REJECT_REPAIR = 'REJECT_REPAIR';

  static CANCELLED_BY_USER = 'CANCELLED_BY_USER';
  static CANCELLED_BY_SYSTEM = 'CANCELLED_BY_SYSTEM';

  static RETURN_CANCELLED = 'RETURN_CANCELLED';
  static CANCELLED_DONE = 'CANCELLED_DONE';
  static RETURN_CANCELLED_DONE = 'RETURN_CANCELLED_DONE';

  static getStr(en: string) {
    switch (en) {
      case ClaimStatus.SUBMITTED:
        return "Submitted";
      case ClaimStatus.SUBMITTED_PAID_REJECTED:
        return 'Payment Proof Rejected';
      case ClaimStatus.SUBMITTED_PAID_REVIEW:
        return "Payment Under Review";
      case ClaimStatus.SUBMITTED_PAID_APPROVED:
        return "Approved -> Awaiting Payment";
      case ClaimStatus.SUBMITTED_PAID_CONFIRMED:
        return "Approved -> Awaiting Shipment";
      case ClaimStatus.APPROVED:
        return 'Approved -> Awaiting Shipment';
      case ClaimStatus.CANCEL_BEFORE_DELIVERY:
        return 'Cancelled Before Shipment';
      case ClaimStatus.DELIVERY:
        return 'In Transit';
      case ClaimStatus.DIRECT_DELIVERY:
        return 'Direct Delivery';
      case ClaimStatus.MOD_RECIEVED_BY_ADMIN:
        return 'Received by Admin';
      case ClaimStatus.TROUBLESHOOT:
        return 'Handed to Technician';
      case ClaimStatus.DELIVERED_TO_LOGISTIC:
        return 'Delivered to Logistic';
      case ClaimStatus.DELIVERED_CANCELLED_LOGISTIC:
        return 'Delivered Cancelled Logistic';
      case ClaimStatus.TROUBLESHOOT_ACCEPTED:
        return 'Under Technician Review';
      case ClaimStatus.REPAIR:
        return 'Under Repair';
      case ClaimStatus.REPAIR_DONE:
        return 'Forwarded to the admin';
      case ClaimStatus.REPAIR_CANCELLED:
        return 'Forwarded to the admin';
      case ClaimStatus.CLAIM_DELETED:
        return 'Deleted';
      case ClaimStatus.RETURN:
        return 'In Return';
      case ClaimStatus.DONE:
        return 'Completed';
      case ClaimStatus.RETURN_REJECT_DONE:
        return 'Rejected -> Returned';
      case ClaimStatus.REJECT:
        return 'Rejected';
      case ClaimStatus.RETURN_REJECT:
        return 'Rejected -> In Return';
      case ClaimStatus.ADD_SPAREPART:
        return 'Adding Paid Spare Part';
      case ClaimStatus.CONFIRM_ADD_SPAREPART:
        return 'Confirm Adding Paid Spare Part';
      case ClaimStatus.CANCELLED_BY_USER:
        return 'Cancelled by User';
      case ClaimStatus.CANCELLED_BY_SYSTEM:
        return 'Cancelled by System';
      case ClaimStatus.RETURN_CANCELLED:
        return 'Cancelled -> In Return';
      case ClaimStatus.RETURN_CANCELLED_DONE:
        return 'Cancelled -> Returned';
      case ClaimStatus.CANCELLED_DONE:
        return 'Cancelled';
      case ClaimStatus.AGREED_ADD_SPAREPART:
        return 'Awaiting Payment';
      case ClaimStatus.PAID:
        return 'Payment Under Review';
      case ClaimStatus.PAID_CONFIRMED:
        return 'Payment Confirmed';
      case ClaimStatus.INFO_DONE:
        return 'Ready for Return Shipment';
      case ClaimStatus.REPAIR_WITH_FREE_ADDITIONAL:
        return 'Under Repair with Free Additional';
      case ClaimStatus.PAYMENT_REJECT:
        return 'Payment Proof Rejected';
      case ClaimStatus.DONE_WITH_REVIEW:
        return 'Review';
      case ClaimStatus.NEW_MESSAGE:
        return 'New Discussion';
      case ClaimStatus.REACTIVED:
        return 'Reactivated';
      case ClaimStatus.REJECT_REPAIR:
        return 'Repair Rejected';
      default:
        return null;
    }
  }

  static getStrIdn(en: string) {
    switch (en) {
      case ClaimStatus.SUBMITTED:
        return 'Diajukan -> Menunggu Pengiriman';
      case ClaimStatus.APPROVED:
        return 'Disetujui -> Menunggu Pengiriman';
      case ClaimStatus.CANCEL_BEFORE_DELIVERY:
        return 'Dibatalkan Sebelum Pengiriman';
      case ClaimStatus.DELIVERY:
        return 'Dalam Perjalanan';
      case ClaimStatus.DIRECT_DELIVERY:
        return 'Menunggu Pengantaran Langsung';
      case ClaimStatus.MOD_RECIEVED_BY_ADMIN:
        return 'Diterima oleh admin';
      case ClaimStatus.TROUBLESHOOT:
        return 'Diserahkan ke teknisi';
      case ClaimStatus.DELIVERED_TO_LOGISTIC:
        return 'Diserahkan oleh logistic';
      case ClaimStatus.TROUBLESHOOT_ACCEPTED:
        return 'Dalam Pemeriksaan oleh teknisi';
      case ClaimStatus.REPAIR:
        return 'Dalam Perbaikan';
      case ClaimStatus.REPAIR_DONE:
        return 'Diteruskan ke admin';
      case ClaimStatus.REPAIR_CANCELLED:
        return 'Diteruskan ke admin';
      case ClaimStatus.RETURN:
        return 'Dalam Pengembalian';
      case ClaimStatus.DONE:
        return 'Selesai';
      case ClaimStatus.RETURN_REJECT_DONE:
        return 'Ditolak -> Dikembalikan';
      case ClaimStatus.REJECT:
        return 'Ditolak';
      case ClaimStatus.RETURN_REJECT:
        return 'Ditolak -> Dalam Pengembalian';
      case ClaimStatus.ADD_SPAREPART:
        return 'Terdapat penambahan sparepart berbayar';
      case ClaimStatus.CONFIRM_ADD_SPAREPART:
        return 'Menunggu Pembayaran';
      case ClaimStatus.CANCELLED_BY_USER:
        return 'Dibatalkan Oleh Pengguna';
      case ClaimStatus.CANCELLED_BY_SYSTEM:
        return 'Dibatalkan Oleh System';
      case ClaimStatus.RETURN_CANCELLED:
        return 'Dibatalkan -> Dalam Pengembalian';
      case ClaimStatus.RETURN_CANCELLED_DONE:
        return 'Dibatalkan -> Dikembalikan';
      case ClaimStatus.CLAIM_DELETED:
        return 'Ditutup';
      case ClaimStatus.CANCELLED_DONE:
        return 'Dibatalkan';
      case ClaimStatus.AGREED_ADD_SPAREPART:
        return 'Menunggu Pembayaran';
      case ClaimStatus.PAID:
        return 'Pembayaran Ditinjau';
      case ClaimStatus.PAID_CONFIRMED:
        return 'Pembayaran Terkonfirmasi';
      case ClaimStatus.INFO_DONE:
        return 'Siap Untuk Dikirim Kembali';
      case ClaimStatus.REPAIR_WITH_FREE_ADDITIONAL:
        return 'Dalam Perbaikan';
      case ClaimStatus.PAYMENT_REJECT:
        return 'Bukti Pembayaran Ditolak';
      case ClaimStatus.SUBMITTED_PAID_REJECTED:
        return 'Bukti Pembayaran Ditolak';
      case ClaimStatus.DONE_WITH_REVIEW:
        return 'Ulasan';
      case ClaimStatus.NEW_MESSAGE:
        return 'Diskusi Baru';
      case ClaimStatus.REACTIVED:
        return 'Diaktifkan kembali';
      case ClaimStatus.REJECT_REPAIR:
        return 'Perbaikan ditolak';
      default:
        return null;
    }
  }


  static getColor(en: string) {
    switch (en) {
      case ClaimStatus.SUBMITTED:
        return '#FF9900';
      case ClaimStatus.SUBMITTED_PAID_REVIEW:
        return '#FF9900';
      case ClaimStatus.SUBMITTED_PAID_APPROVED:
        return '#FF9900';
      case ClaimStatus.APPROVED:
        return '#FF9900';
      case ClaimStatus.CANCEL_BEFORE_DELIVERY:
        return '#ff0000';
      case ClaimStatus.DELIVERY:
        return '#FF9900';
      case ClaimStatus.MOD_RECIEVED_BY_ADMIN:
        return '#FF9900';
      case ClaimStatus.TROUBLESHOOT:
        return '#FF9900';
      case ClaimStatus.TROUBLESHOOT_ACCEPTED:
        return '#FF9900';
      case ClaimStatus.REPAIR:
        return '#FF9900';
      case ClaimStatus.REPAIR_DONE:
        return '#FF9900';
      case ClaimStatus.REPAIR_CANCELLED:
        return '#FF9900';
      case ClaimStatus.CLAIM_DELETED:
        return '#ff0000';
      case ClaimStatus.RETURN:
        return '#FF9900';
      case ClaimStatus.DONE:
        return '#20c600';
      case ClaimStatus.REJECT:
        return '#ff0000';
      case ClaimStatus.RETURN_REJECT:
        return '#FF9900';
      case ClaimStatus.ADD_SPAREPART:
        return '#FF9900';
      case ClaimStatus.CONFIRM_ADD_SPAREPART:
        return '#FF9900';
      case ClaimStatus.CANCELLED_BY_USER:
        return '#FF9900';
      case ClaimStatus.CANCELLED_BY_SYSTEM:
        return '#FF9900';

      case ClaimStatus.RETURN_CANCELLED:
        return '#FF9900';
      case ClaimStatus.RETURN_CANCELLED_DONE:
        return '#ff0000';
      case ClaimStatus.CANCELLED_DONE:
        return '#ff0000';
      case ClaimStatus.AGREED_ADD_SPAREPART:
        return '#FF9900';
      case ClaimStatus.PAID:
        return '#FF9900';
      case ClaimStatus.PAID_CONFIRMED:
        return '#FF9900';
      case ClaimStatus.INFO_DONE:
        return '#FF9900';
      case ClaimStatus.REPAIR_WITH_FREE_ADDITIONAL:
        return '#FF9900';
      case ClaimStatus.PAYMENT_REJECT:
        return '#FF9900';
      case ClaimStatus.SUBMITTED_PAID_REJECTED:
        return '#FF9900';
      case ClaimStatus.DONE_WITH_REVIEW:
        return '#20c600';
      case ClaimStatus.RETURN_REJECT_DONE:
        return '#ff0000';
      case ClaimStatus.NEW_MESSAGE:
        return '#2786ff';
      case ClaimStatus.REACTIVED:
        return '#FF9900';
      case ClaimStatus.REJECT_REPAIR:
        return '#ff0000';
      default:
        return 'Unknown';
    }
  }
}

const ClaimStatusOpts = [
  { value: `${ClaimStatus.SUBMITTED}`, label: ClaimStatus.getStr(ClaimStatus.SUBMITTED) },
  { value: `${ClaimStatus.APPROVED}`, label: ClaimStatus.getStr(ClaimStatus.APPROVED) },
  { value: `${ClaimStatus.DELIVERY}`, label: ClaimStatus.getStr(ClaimStatus.DELIVERY) },
  { value: `${ClaimStatus.DIRECT_DELIVERY}`, label: ClaimStatus.getStr(ClaimStatus.DIRECT_DELIVERY) },
  { value: `${ClaimStatus.MOD_RECIEVED_BY_ADMIN}`, label: ClaimStatus.getStr(ClaimStatus.MOD_RECIEVED_BY_ADMIN) },
  { value: `${ClaimStatus.TROUBLESHOOT}`, label: ClaimStatus.getStr(ClaimStatus.TROUBLESHOOT) },
  { value: `${ClaimStatus.TROUBLESHOOT_ACCEPTED}`, label: ClaimStatus.getStr(ClaimStatus.TROUBLESHOOT_ACCEPTED) },
  { value: `${ClaimStatus.REPAIR}`, label: ClaimStatus.getStr(ClaimStatus.REPAIR) },
  { value: `${ClaimStatus.REPAIR_DONE}`, label: ClaimStatus.getStr(ClaimStatus.REPAIR_DONE) },
  { value: `${ClaimStatus.DONE}|${ClaimStatus.DONE_WITH_REVIEW}`, label: ClaimStatus.getStr(ClaimStatus.DONE) },
  { value: `${ClaimStatus.INFO_DONE}`, label: ClaimStatus.getStr(ClaimStatus.INFO_DONE) },
  { value: `${ClaimStatus.RETURN}`, label: ClaimStatus.getStr(ClaimStatus.RETURN) }
];

const ClaimStatusOptions = Object.values(ClaimStatus)
  .filter(value => typeof value === 'string')
  .map(value => ({
    value,
    label: ClaimStatus.getStr(value)
  }));

export { ClaimStatus, ClaimStatusOpts, ClaimStatusOptions };
