function maskPhone(phone: string) {
  const s = phone.toString();
  return s.slice(0, 4) + "*".repeat(s.length - 8) + s.slice(-4);
}

export default maskPhone;
