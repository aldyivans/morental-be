export function convertPhoneNumber(phoneNumber = "") {
  if (phoneNumber.startsWith('8')) {
    phoneNumber = '0' + phoneNumber;
  } else if (phoneNumber.startsWith('62')) {
    phoneNumber = '0' + phoneNumber.substr(2);
  }
  return phoneNumber;
}
