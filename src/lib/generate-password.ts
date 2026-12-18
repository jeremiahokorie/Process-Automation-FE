// No 0/O or 1/l/I: people copy this password from an email by eye.
const CHARACTERS =
  "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%*?";
const LENGTH = 12;

/** A random default password, using the browser's secure generator. */
export default function generatePassword(): string {
  // Bytes past the last full round would favour the first characters.
  const limit = 256 - (256 % CHARACTERS.length);
  let password = "";
  while (password.length < LENGTH) {
    const [byte] = crypto.getRandomValues(new Uint8Array(1));
    if (byte < limit) password += CHARACTERS[byte % CHARACTERS.length];
  }
  return password;
}
