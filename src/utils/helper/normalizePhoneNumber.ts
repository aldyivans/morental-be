export function normalizePhoneNumber(phoneNumber = ""): string {
  let digits = phoneNumber.replace(/\D/g, ""); // buang semua non-digit

  if (digits.startsWith("62")) {
    digits = digits.substring(2); // buang "62"
  } else if (digits.startsWith("0")) {
    digits = digits.substring(1); // buang "0"
  }

  return digits; // hasil akhir: 895123123123
}
