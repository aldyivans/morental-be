class Ownership {
  static REQUEST_OWNERSHIP = 'REQUEST_OWNERSHIP';
  static VALIDATE_OWNERSHIP = 'VALIDATE_OWNERSHIP';
  static UNLINK_OWNERSHIP = 'UNLINK_OWNERSHIP';
  static REJECT_OWNERSHIP = 'REJECT_OWNERSHIP';

  static getStr(en: string) {
    switch (en) {
      case Ownership.REQUEST_OWNERSHIP:
        return 'Ownership Claim Requested';
      case Ownership.VALIDATE_OWNERSHIP:
        return 'Ownership Validated';
      case Ownership.UNLINK_OWNERSHIP:
        return 'Ownership Unlinked';
      case Ownership.REJECT_OWNERSHIP:
        return 'Ownership Claim Rejected';
      default:
        return null;
    }
  }

  static getStrIdn(id: string) {
    switch (id) {
      case Ownership.REQUEST_OWNERSHIP:
        return 'Pendaftaran Hexohm Diajukan';
      case Ownership.VALIDATE_OWNERSHIP:
        return 'Kepemilikan Valid';
      case Ownership.UNLINK_OWNERSHIP:
        return 'Lepas Kepemilikan';
      case Ownership.REJECT_OWNERSHIP:
        return 'Pendaftaran Ditolak';
      default:
        return null;
    }
  }
}

const OwnershipOpts = [
  { value: Ownership.REQUEST_OWNERSHIP, label: Ownership.getStr(Ownership.REQUEST_OWNERSHIP) }
];

export { Ownership, OwnershipOpts };
