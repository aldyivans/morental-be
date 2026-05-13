export const sanitizeUser = (user: any) => {
  const sanitized = user.toObject();
  delete sanitized['password'];
  delete sanitized['refreshToken'];
  return sanitized;
}
