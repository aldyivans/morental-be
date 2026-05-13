class LogisticStatusTypes {
  public static PENDING = "PENDING";
  public static READY_TO_BE_PROCESSED = "READY_TO_BE_PROCESSED";
  public static AWAITING_PICKUP = "AWAITING_PICKUP";
  public static DONE = "DONE";
  public static CANCELLED = "CANCELLED";

  static getStr(en: string) {
    switch (en) {
      case LogisticStatusTypes.PENDING:
        return "Pending";
      case LogisticStatusTypes.AWAITING_PICKUP:
        return "Awaiting Pickup";
      case LogisticStatusTypes.DONE:
        return "Done";
      case LogisticStatusTypes.CANCELLED:
        return "Cancelled";
      case LogisticStatusTypes.READY_TO_BE_PROCESSED:
        return "Ready to be processed";
    }
  }

  static getStrIdn(en: string) {
    switch (en) {
      case LogisticStatusTypes.PENDING:
        return "Pending";
      case LogisticStatusTypes.AWAITING_PICKUP:
        return "Menunggu pengambilan";
      case LogisticStatusTypes.DONE:
        return "Selesai";
      case LogisticStatusTypes.CANCELLED:
        return "Dibatalkan";
      case LogisticStatusTypes.READY_TO_BE_PROCESSED:
        return "Siap diproses";
    }
  }
}

export { LogisticStatusTypes };
