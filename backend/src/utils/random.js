import crypto from 'crypto';

/** Generate a numeric OTP of given length (default 6) */
const generateOtp = (length = 6) => {
  const max = 10 ** length;
  const num = crypto.randomInt(0, max);
  return String(num).padStart(length, '0');
};

/** Generate a random hex string */
const generateRandomString = (length = 32) =>
  crypto.randomBytes(Math.ceil(length / 2)).toString('hex').slice(0, length);

/** Generate a UUID v4 */
const generateUuid = () => crypto.randomUUID();

export { generateOtp, generateRandomString, generateUuid };
