import type { MediaContentType } from '../types/media.ts';

export interface ValidatedInstagramUrl {
  ok: true;
  normalizedUrl: string;
  hostname: string;
  detectedType: MediaContentType;
  shortcode?: string;
  username?: string;
}

export interface InvalidInstagramUrl {
  ok: false;
  code: 'INVALID_URL' | 'UNSUPPORTED_DOMAIN' | 'UNSUPPORTED_PATH';
  message: string;
}

export type UrlValidationResult = ValidatedInstagramUrl | InvalidInstagramUrl;

const ALLOWED_INSTAGRAM_HOSTS = new Set([
  'instagram.com',
  'www.instagram.com',
  'm.instagram.com',
  'instagr.am',
  'www.instagr.am',
]);

const RESERVED_PROFILE_SEGMENTS = new Set([
  'explore',
  'accounts',
  'direct',
  'about',
  'developer',
  'legal',
  'privacy',
  'terms',
  'api',
  'graphql',
  'static',
  'challenge',
  'oauth',
  'login',
  'signup',
  'web',
  'emails',
  'directory',
]);

const SHORTCODE_REGEX = /^[A-Za-z0-9_-]{5,64}$/;
const USERNAME_REGEX = /^[A-Za-z0-9._]{1,30}$/;

function isPrivateOrLocalHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === 'localhost' ||
    lower === '::1' ||
    lower === '[::1]' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal')
  ) {
    return true;
  }

  // Block raw IPv4 literals (including loopback, RFC1918 private, link-local metadata 169.254.169.254)
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(lower)) {
    return true;
  }

  // Block IPv6 literals
  if (lower.includes(':')) {
    return true;
  }

  return false;
}

/**
 * Validates and normalizes an Instagram URL for both client and server use.
 * Strictly enforces HTTPS/HTTP scheme, Instagram host allowlist, and known public path structures.
 */
export function validateInstagramUrl(rawInput: string): UrlValidationResult {
  if (typeof rawInput !== 'string') {
    return {
      ok: false,
      code: 'INVALID_URL',
      message: 'Please provide a valid Instagram URL.',
    };
  }

  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      ok: false,
      code: 'INVALID_URL',
      message: 'Please paste an Instagram link before clicking Download.',
    };
  }

  if (trimmed.length > 2048) {
    return {
      ok: false,
      code: 'INVALID_URL',
      message: 'The entered URL is too long. Please copy the direct Instagram post link.',
    };
  }

  // Reject dangerous schemes immediately
  const lowerStart = trimmed.toLowerCase();
  if (
    lowerStart.startsWith('javascript:') ||
    lowerStart.startsWith('data:') ||
    lowerStart.startsWith('file:') ||
    lowerStart.startsWith('vbscript:')
  ) {
    return {
      ok: false,
      code: 'INVALID_URL',
      message: 'Unsupported URL scheme. Only public https://instagram.com links are accepted.',
    };
  }

  // Support users entering @username or instagram.com/... without protocol
  let candidate = trimmed;
  if (/^@[A-Za-z0-9._]{1,30}$/.test(candidate)) {
    candidate = `https://www.instagram.com/${candidate.slice(1)}/`;
  } else if (!/^https?:\/\//i.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return {
      ok: false,
      code: 'INVALID_URL',
      message: 'This does not look like a valid URL. Example: https://www.instagram.com/reel/CODE/',
    };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return {
      ok: false,
      code: 'INVALID_URL',
      message: 'Only HTTP and HTTPS Instagram links are supported.',
    };
  }

  if (parsed.username || parsed.password) {
    return {
      ok: false,
      code: 'INVALID_URL',
      message: 'Links containing embedded credentials are not permitted.',
    };
  }

  if (parsed.port && parsed.port !== '443' && parsed.port !== '80') {
    return {
      ok: false,
      code: 'UNSUPPORTED_DOMAIN',
      message: 'Custom network ports are not allowed.',
    };
  }

  const hostname = parsed.hostname.toLowerCase();
  if (isPrivateOrLocalHostname(hostname) || !ALLOWED_INSTAGRAM_HOSTS.has(hostname)) {
    return {
      ok: false,
      code: 'UNSUPPORTED_DOMAIN',
      message:
        'Only official instagram.com or instagr.am links are supported. Please paste a direct Instagram link.',
    };
  }

  const segments = parsed.pathname
    .split('/')
    .map((s) => s.trim())
    .filter(Boolean);

  if (segments.length === 0) {
    return {
      ok: false,
      code: 'UNSUPPORTED_PATH',
      message:
        'Please paste a specific Reel, Photo, Video, Story, IGTV, or Profile link rather than the Instagram homepage.',
    };
  }

  // Handle /<username>/p/<code> or /<username>/reel/<code>
  let offset = 0;
  let ownerHint: string | undefined;
  if (
    segments.length >= 3 &&
    ['p', 'reel', 'reels', 'tv'].includes(segments[1].toLowerCase()) &&
    USERNAME_REGEX.test(segments[0]) &&
    !RESERVED_PROFILE_SEGMENTS.has(segments[0].toLowerCase())
  ) {
    ownerHint = segments[0];
    offset = 1;
  }

  const primary = segments[offset].toLowerCase();
  const secondary = segments[offset + 1];
  const tertiary = segments[offset + 2];

  // Reels: /reel/<code> or /reels/<code>
  if (primary === 'reel' || primary === 'reels') {
    if (!secondary || !SHORTCODE_REGEX.test(secondary)) {
      return {
        ok: false,
        code: 'UNSUPPORTED_PATH',
        message: 'Could not detect a valid Reel ID. Example: https://www.instagram.com/reel/Cx9YzAb1234/',
      };
    }
    return {
      ok: true,
      normalizedUrl: `https://www.instagram.com/reel/${secondary}/`,
      hostname: 'www.instagram.com',
      detectedType: 'reel',
      shortcode: secondary,
      username: ownerHint,
    };
  }

  // Posts (Photo, Video, or Carousel): /p/<code>
  if (primary === 'p') {
    if (!secondary || !SHORTCODE_REGEX.test(secondary)) {
      return {
        ok: false,
        code: 'UNSUPPORTED_PATH',
        message: 'Could not detect a valid post ID. Example: https://www.instagram.com/p/Cx9YzAb1234/',
      };
    }
    return {
      ok: true,
      normalizedUrl: `https://www.instagram.com/p/${secondary}/`,
      hostname: 'www.instagram.com',
      detectedType: 'post',
      shortcode: secondary,
      username: ownerHint,
    };
  }

  // IGTV: /tv/<code>
  if (primary === 'tv') {
    if (!secondary || !SHORTCODE_REGEX.test(secondary)) {
      return {
        ok: false,
        code: 'UNSUPPORTED_PATH',
        message: 'Could not detect a valid IGTV video ID. Example: https://www.instagram.com/tv/Cx9YzAb1234/',
      };
    }
    return {
      ok: true,
      normalizedUrl: `https://www.instagram.com/tv/${secondary}/`,
      hostname: 'www.instagram.com',
      detectedType: 'igtv',
      shortcode: secondary,
      username: ownerHint,
    };
  }

  // Stories: /stories/<username>/<storyId?>
  if (primary === 'stories') {
    if (!secondary || !USERNAME_REGEX.test(secondary) || RESERVED_PROFILE_SEGMENTS.has(secondary.toLowerCase())) {
      return {
        ok: false,
        code: 'UNSUPPORTED_PATH',
        message:
          'Could not detect a valid Story username. Example: https://www.instagram.com/stories/username/1234567890/',
      };
    }
    const storyId = tertiary && /^\d{5,30}$/.test(tertiary) ? tertiary : undefined;
    return {
      ok: true,
      normalizedUrl: storyId
        ? `https://www.instagram.com/stories/${secondary}/${storyId}/`
        : `https://www.instagram.com/stories/${secondary}/`,
      hostname: 'www.instagram.com',
      detectedType: 'story',
      username: secondary,
      shortcode: storyId,
    };
  }

  // Modern Instagram mobile share links: /share/reel/<code>, /share/p/<code>, /share/video/<code>, /share/<code>
  if (primary === 'share') {
    if (
      secondary &&
      ['reel', 'reels', 'p', 'video', 'tv'].includes(secondary.toLowerCase()) &&
      tertiary &&
      SHORTCODE_REGEX.test(tertiary)
    ) {
      const shareKind = secondary.toLowerCase();
      const detectedType: MediaContentType =
        shareKind === 'reel' || shareKind === 'reels'
          ? 'reel'
          : shareKind === 'video'
          ? 'video'
          : shareKind === 'tv'
          ? 'igtv'
          : 'post';
      return {
        ok: true,
        normalizedUrl: `https://www.instagram.com/share/${shareKind}/${tertiary}/`,
        hostname: 'www.instagram.com',
        detectedType,
        shortcode: tertiary,
      };
    }

    if (secondary && SHORTCODE_REGEX.test(secondary)) {
      return {
        ok: true,
        normalizedUrl: `https://www.instagram.com/share/${secondary}/`,
        hostname: 'www.instagram.com',
        detectedType: 'post',
        shortcode: secondary,
      };
    }

    return {
      ok: false,
      code: 'UNSUPPORTED_PATH',
      message:
        'Could not detect a valid Instagram share link ID. Please copy the full link using Share → Copy Link.',
    };
  }

  // Profile: /<username>/
  if (segments.length === 1 && USERNAME_REGEX.test(primary) && !RESERVED_PROFILE_SEGMENTS.has(primary)) {
    const originalHandle = segments[0];
    return {
      ok: true,
      normalizedUrl: `https://www.instagram.com/${originalHandle}/`,
      hostname: 'www.instagram.com',
      detectedType: 'profile',
      username: originalHandle,
    };
  }

  return {
    ok: false,
    code: 'UNSUPPORTED_PATH',
    message:
      'Unsupported Instagram link format. Supported links include Reels (/reel/...), Posts (/p/...), IGTV (/tv/...), Stories (/stories/...), and public Profiles.',
  };
}

/**
 * Validates that an outbound configured provider endpoint URL is safe from SSRF.
 */
export function isSafeOutboundProviderUrl(urlString: string): boolean {
  try {
    const parsed = new URL(urlString);
    if (parsed.protocol !== 'https:') {
      return false;
    }
    if (parsed.username || parsed.password) {
      return false;
    }
    if (isPrivateOrLocalHostname(parsed.hostname)) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Validates that a returned media download URL uses a safe HTTP(S) protocol (blocks javascript:/data:).
 */
export function isSafeClientMediaUrl(urlString: string): boolean {
  if (urlString.startsWith('/api/demo-asset/')) {
    return true;
  }
  try {
    const parsed = new URL(urlString);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
