import crypto from 'crypto';

const TOKEN_SECRET =
  process.env.DOWNLOAD_TOKEN_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_MS = 10 * 60 * 1000; // 10 minutes

export interface SignedDownloadPayload {
  url: string;
  filename: string;
  exp: number;
}

function sanitizeFilename(name: string): string {
  const cleaned = name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120);
  return cleaned || 'klipkeep-media.mp4';
}

export function signDownloadToken(url: string, filename: string): string {
  const payload: SignedDownloadPayload = {
    url,
    filename: sanitizeFilename(filename),
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

export function verifyDownloadToken(token: string): SignedDownloadPayload | null {
  if (typeof token !== 'string' || !token.includes('.')) {
    return null;
  }
  const parts = token.split('.');
  if (parts.length !== 2) {
    return null;
  }
  const [encodedPayload, receivedSig] = parts;
  if (!encodedPayload || !receivedSig) {
    return null;
  }

  const expectedSig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  const receivedBuf = Buffer.from(receivedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (receivedBuf.length !== expectedBuf.length) {
    return null;
  }
  if (!crypto.timingSafeEqual(receivedBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as Partial<SignedDownloadPayload>;

    if (
      typeof parsed.url !== 'string' ||
      typeof parsed.filename !== 'string' ||
      typeof parsed.exp !== 'number'
    ) {
      return null;
    }

    if (Date.now() > parsed.exp) {
      return null;
    }

    return {
      url: parsed.url,
      filename: sanitizeFilename(parsed.filename),
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}
