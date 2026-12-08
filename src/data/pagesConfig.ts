import type { MediaContentType } from '../types/media';

export interface FAQItem {
  question: string;
  answer: string;
}

export interface SEOSectionBlock {
  heading: string;
  paragraphs: string[];
}

export interface DownloaderPageConfig {
  slug: string;
  navLabel: string;
  shortLabel: string;
  expectedType: MediaContentType;
  seoTitle: string;
  metaDescription: string;
  headline: string;
  subtitle: string;
  inputPlaceholder: string;
  sampleUrl: string;
  supportedFormatsSummary: string;
  seoBlocks: SEOSectionBlock[];
  faqs: FAQItem[];
}

export interface FeatureToolCardData {
  slug: string;
  title: string;
  description: string;
  formatNote: string;
  iconKey: 'reel' | 'video' | 'photo' | 'story' | 'carousel' | 'profile';
}

export interface HowItWorksStep {
  number: string;
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
}

export interface BenefitItem {
  index: string;
  title: string;
  description: string;
  metric: string;
}

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    number: '01',
    title: 'Copy the public Instagram link',
    description:
      'Open the public Reel, Video, Photo, Carousel, Story, or Profile in the Instagram app or web browser, tap the share menu, and choose Copy Link.',
    imageSrc: '/src/assets/images/how_step_copy_1796461173541.jpg',
    imageAlt: 'Smartphone displaying an Instagram post with the copy link action highlighted',
  },
  {
    number: '02',
    title: 'Paste the URL into KlipKeep',
    description:
      'Click the Paste button inside the input bar above—or press Ctrl+V / Cmd+V—so KlipKeep can validate the link format and detect the media type automatically.',
    imageSrc: '/src/assets/images/how_step_paste_1796461173461.jpg',
    imageAlt: 'Browser input bar receiving a pasted Instagram URL link',
  },
  {
    number: '03',
    title: 'Preview and save in original quality',
    description:
      'Once your configured media provider returns the authorized file, inspect the preview thumbnail, pick your preferred format, and download directly to your device.',
    imageSrc: '/src/assets/images/how_step_download_1796461175617.jpg',
    imageAlt: 'Media preview saving directly into a local folder',
  },
];

export const FEATURE_TOOL_CARDS: FeatureToolCardData[] = [
  {
    slug: '/instagram-reels-downloader',
    title: 'Instagram Reels Downloader',
    description:
      'Archive short-form vertical Reels in original HD MP4 quality with synchronized audio tracks preserved for offline review.',
    formatNote: 'MP4 · 1080p HD · Audio Preserved',
    iconKey: 'reel',
  },
  {
    slug: '/instagram-video-downloader',
    title: 'Instagram Video Downloader',
    description:
      'Save standard feed video posts cleanly across desktop, iOS, and Android browsers without watermarks or software installs.',
    formatNote: 'MP4 · Original Bitrate · Direct Save',
    iconKey: 'video',
  },
  {
    slug: '/instagram-photo-downloader',
    title: 'Instagram Photo Downloader',
    description:
      'Retrieve full-resolution photography from public Instagram posts in crisp JPG format without screenshot compression.',
    formatNote: 'JPG · Full Resolution · Lossless Framing',
    iconKey: 'photo',
  },
  {
    slug: '/instagram-story-downloader',
    title: 'Instagram Story Downloader',
    description:
      'Back up temporary 24-hour public Stories you own or are authorized to save before they expire from the feed.',
    formatNote: 'MP4 & JPG · 24h Public Stories',
    iconKey: 'story',
  },
  {
    slug: '/instagram-carousel-downloader',
    title: 'Instagram Carousel Downloader',
    description:
      'Inspect multi-slide album posts containing both photos and videos, then save individual slides or review every frame in order.',
    formatNote: 'Multi-Slide Gallery · Mixed Photo & Video',
    iconKey: 'carousel',
  },
  {
    slug: '/instagram-profile-downloader',
    title: 'Instagram Profile Picture Downloader',
    description:
      'View and save public Instagram profile avatars at full available resolution using a profile URL or @username.',
    formatNote: 'JPG · Full-Size Avatar Preview',
    iconKey: 'profile',
  },
];

export const PLATFORM_BENEFITS: BenefitItem[] = [
  {
    index: '01',
    title: 'Original Resolution Preserved',
    description:
      'KlipKeep never re-encodes or adds watermarks to media returned by your configured provider—files remain in the highest resolution supplied.',
    metric: 'Up to 1080p MP4 & Original JPG',
  },
  {
    index: '02',
    title: 'Zero Login & Minimal Footprint',
    description:
      'No Instagram sign-in, no browser extension permissions, and no persistent media storage. Temporary processing files are purged automatically.',
    metric: '0 Account Credentials Collected',
  },
  {
    index: '03',
    title: 'Cross-Device Browser Native',
    description:
      'Responsive interface tuned for one-handed mobile pasting on iOS Safari and Android Chrome as well as keyboard-first desktop workflows.',
    metric: 'Desktop · iOS · Android Ready',
  },
  {
    index: '04',
    title: 'Strict Authorization & Safety',
    description:
      'Server-side domain allowlisting, rate limiting, and explicit respect for private accounts—KlipKeep never bypasses DRM or access controls.',
    metric: 'Server-Verified Domain Policy',
  },
];

export const TOOL_SWITCHER_TABS = [
  { slug: '/', label: 'All Media', type: 'post' as MediaContentType },
  { slug: '/instagram-reels-downloader', label: 'Reels', type: 'reel' as MediaContentType },
  { slug: '/instagram-video-downloader', label: 'Video', type: 'video' as MediaContentType },
  { slug: '/instagram-photo-downloader', label: 'Photo', type: 'photo' as MediaContentType },
  { slug: '/instagram-story-downloader', label: 'Story', type: 'story' as MediaContentType },
  { slug: '/instagram-carousel-downloader', label: 'Carousel', type: 'carousel' as MediaContentType },
  { slug: '/instagram-profile-downloader', label: 'Profile', type: 'profile' as MediaContentType },
  { slug: '/instagram-igtv-downloader', label: 'IGTV', type: 'igtv' as MediaContentType },
];

export const DOWNLOADER_PAGES: Record<string, DownloaderPageConfig> = {
  '/': {
    slug: '/',
    navLabel: 'Home',
    shortLabel: 'Instagram Downloader',
    expectedType: 'post',
    seoTitle: 'KlipKeep – Instagram Video, Reels, Photo & Story Downloader',
    metaDescription:
      'Download public and authorized Instagram Videos, Reels, Photos, Stories, Carousels, IGTV, and Profile Pictures in original HD quality with KlipKeep.',
    headline: 'Instagram Downloader for Videos, Reels & Photos',
    subtitle:
      'Paste any public or authorized Instagram link to inspect metadata, preview formats, and save original-quality media directly from your browser.',
    inputPlaceholder: 'Paste Instagram link (e.g. https://www.instagram.com/reel/...)',
    sampleUrl: 'https://www.instagram.com/p/Cx9ArchivalDemo01/',
    supportedFormatsSummary: 'Reels · Feed Videos · Photos · Carousels · Stories · IGTV · Profiles',
    seoBlocks: [
      {
        heading: 'One reliable workspace for archiving public Instagram media',
        paragraphs: [
          'KlipKeep brings every core Instagram media utility into a single, uncluttered web application. Instead of juggling separate browser extensions or compressed screen recordings, creators, archivists, and social teams can paste a public link and immediately see the detected format, dimensions, and available download options.',
          'Every URL submitted through KlipKeep is validated both in the browser and on our server against official Instagram domains before it is passed to a configured, authorized media provider adapter. This ensures fast error feedback for malformed links and prevents unsupported third-party URLs from being processed.',
        ],
      },
      {
        heading: 'Built around creator ownership and authorized access',
        paragraphs: [
          'Respecting privacy boundaries is foundational to KlipKeep. The platform is strictly intended for saving content that you own or have permission to archive from public accounts. KlipKeep never asks for your Instagram password, never circumvents private account permissions, and never strips digital rights protections.',
          'When deployed with your own authorized media provider credentials in server environment variables, all API keys remain strictly server-side—never exposed to browser JavaScript—and any temporary server files are confined and cleaned up automatically.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Which Instagram links are supported by KlipKeep?',
        answer:
          'KlipKeep validates and recognizes public Instagram Reels (/reel/...), feed posts and multi-slide carousels (/p/...), IGTV videos (/tv/...), public Stories (/stories/username/...), and public Profile URLs or @usernames.',
      },
      {
        question: 'Can KlipKeep download media from private Instagram accounts?',
        answer:
          'No. KlipKeep strictly respects privacy and access controls. It never bypasses private account restrictions, authentication walls, or DRM protections.',
      },
      {
        question: 'Why does KlipKeep show an API-not-configured message by default?',
        answer:
          'KlipKeep uses a clean server-side provider adapter architecture instead of scraping Instagram or faking downloads. To resolve live Instagram URLs, set MEDIA_PROVIDER_API_URL and MEDIA_PROVIDER_API_KEY in your server environment. You can also use the clearly labeled Demo Mode to test the full preview and download interface.',
      },
      {
        question: 'Does KlipKeep store downloaded videos or photos on its servers?',
        answer:
          'No. KlipKeep does not maintain a media library or log your personal files. Any transient server-side temporary files are isolated and deleted automatically.',
      },
      {
        question: 'Does KlipKeep work on iPhone, Android, macOS, and Windows?',
        answer:
          'Yes. Because KlipKeep runs entirely in modern web browsers using responsive layouts and native download handling, it works across iOS Safari, Android Chrome, desktop Chrome, Firefox, and Edge.',
      },
    ],
  },

  '/instagram-video-downloader': {
    slug: '/instagram-video-downloader',
    navLabel: 'Video',
    shortLabel: 'Video Downloader',
    expectedType: 'video',
    seoTitle: 'Instagram Video Downloader – Save HD MP4 Videos | KlipKeep',
    metaDescription:
      'Save public and authorized Instagram feed videos in crisp HD MP4 format directly in your browser with KlipKeep. Fast, clean, and no login required.',
    headline: 'Instagram Video Downloader',
    subtitle:
      'Save public and authorized Instagram feed videos in original HD MP4 format with clean audio and zero added watermarks.',
    inputPlaceholder: 'Paste Instagram video link (e.g. https://www.instagram.com/p/...)',
    sampleUrl: 'https://www.instagram.com/p/Cx9VideoArchive24/',
    supportedFormatsSummary: 'MP4 Video · 1080p / 720p HD · Original Audio Track',
    seoBlocks: [
      {
        heading: 'Preserve full-resolution Instagram feed videos in MP4',
        paragraphs: [
          'Screen-recording an Instagram video introduces notification popups, cropped aspect ratios, and degraded audio quality. KlipKeep’s Instagram Video Downloader connects through a server-side authorized media provider so you can inspect the video preview and download the original MP4 container directly.',
          'Whether you are backing up a product launch video from your brand’s public feed or archiving a client deliverable, the downloader preserves native framing and MP4 compatibility for QuickTime, VLC, Premiere Pro, and mobile photo libraries.',
        ],
      },
      {
        heading: 'Consistent performance across desktop and mobile browsers',
        paragraphs: [
          'Copy the video link directly from the Instagram share sheet, tap Paste inside KlipKeep, and review the returned resolution details before saving. Real-time progress feedback lets you track larger HD video transfers cleanly.',
        ],
      },
    ],
    faqs: [
      {
        question: 'What video file format does the Instagram Video Downloader provide?',
        answer:
          'Authorized video posts are delivered as standard MP4 files compatible with iPhone, Android, Windows, macOS, and all major video editing software.',
      },
      {
        question: 'Is there a watermark added to downloaded videos?',
        answer:
          'No. KlipKeep never adds logos, overlays, or watermarks to files supplied by your configured media provider.',
      },
      {
        question: 'Can I save videos longer than 60 seconds?',
        answer:
          'Yes. Both standard feed videos and longer legacy IGTV videos (/tv/...) are recognized and processed according to your configured provider’s limits.',
      },
      {
        question: 'How do I copy a video link from the Instagram mobile app?',
        answer:
          'Open the public video post in Instagram, tap the paper-airplane Share icon (or three-dot menu), and tap Copy Link. Then return here and tap Paste.',
      },
    ],
  },

  '/instagram-reels-downloader': {
    slug: '/instagram-reels-downloader',
    navLabel: 'Reels',
    shortLabel: 'Reels Downloader',
    expectedType: 'reel',
    seoTitle: 'Instagram Reels Downloader – Save Reels in HD MP4 | KlipKeep',
    metaDescription:
      'Download public and authorized Instagram Reels in original 1080p HD MP4 with synchronized audio. Free browser tool with no app install required.',
    headline: 'Instagram Reels Downloader',
    subtitle:
      'Inspect and save public or authorized Instagram Reels in vertical HD MP4 with original audio intact—straight from any browser.',
    inputPlaceholder: 'Paste Instagram Reel link (e.g. https://www.instagram.com/reel/...)',
    sampleUrl: 'https://www.instagram.com/reel/Cx9CoastalReel88/',
    supportedFormatsSummary: 'Vertical 9:16 Reels · 1080p HD MP4 · Original Audio',
    seoBlocks: [
      {
        heading: 'Fast vertical Reels archiving for creators and editors',
        paragraphs: [
          'Short-form Reels are often published directly from a mobile phone and later needed for cross-platform portfolios, client recaps, or offline archival storage. KlipKeep recognizes both /reel/ and /reels/ URL structures immediately and prepares clean MP4 download options when an authorized provider is connected.',
          'Unlike screen capture methods that drop frame rates and distort audio synchronization, direct authorized MP4 saving maintains sharp 9:16 vertical clarity.',
        ],
      },
      {
        heading: 'Simple copy-and-paste flow on iOS and Android',
        paragraphs: [
          'On mobile, tap Share on any public Reel, choose Copy Link, switch to KlipKeep, and tap the Paste button. Validation happens instantaneously so you know immediately if a link is valid before the server query begins.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Does the Reels Downloader keep the original Reel audio?',
        answer:
          'Yes. When the configured authorized provider supplies the Reel MP4 stream, both the video and original audio track remain intact.',
      },
      {
        question: 'Do both /reel/ and /reels/ URLs work?',
        answer:
          'Yes. KlipKeep automatically normalizes both instagram.com/reel/... and instagram.com/reels/... links, including links containing creator usernames in the path.',
      },
      {
        question: 'Can I download someone else’s private Reel?',
        answer:
          'No. KlipKeep only works with public or explicitly authorized content and never circumvents private account controls.',
      },
      {
        question: 'Where do saved Reels go on my phone or computer?',
        answer:
          'Files save to your browser’s default Downloads folder (Files app on iPhone/iPad, Downloads folder on Android, macOS, and Windows).',
      },
    ],
  },

  '/instagram-photo-downloader': {
    slug: '/instagram-photo-downloader',
    navLabel: 'Photo',
    shortLabel: 'Photo Downloader',
    expectedType: 'photo',
    seoTitle: 'Instagram Photo Downloader – Save Full-Resolution JPG | KlipKeep',
    metaDescription:
      'Download public and authorized Instagram photos in original high-resolution JPG without cropping or screenshot blur. Works on desktop and mobile.',
    headline: 'Instagram Photo Downloader',
    subtitle:
      'Save full-resolution photography from public Instagram posts in crisp original JPG quality without taking blurry screenshots.',
    inputPlaceholder: 'Paste Instagram photo link (e.g. https://www.instagram.com/p/...)',
    sampleUrl: 'https://www.instagram.com/p/Cx9StudioPhoto12/',
    supportedFormatsSummary: 'Original JPG · Square, Portrait & Landscape Framing',
    seoBlocks: [
      {
        heading: 'Full-resolution image saving without screenshot artifacts',
        paragraphs: [
          'Taking a phone screenshot of an Instagram photograph cuts pixel density, introduces interface borders, and forces manual cropping. KlipKeep’s Instagram Photo Downloader retrieves the cleanest original image asset provided by your authorized backend provider.',
          'All aspect ratios—1:1 square, 4:5 vertical portrait, and 1.91:1 landscape—are displayed in a crisp preview card with pixel dimensions and one-click saving.',
        ],
      },
      {
        heading: 'Automatic handling for single photos and multi-photo albums',
        paragraphs: [
          'If the /p/ link you paste turns out to be a multi-image Carousel post rather than a single photo, KlipKeep automatically displays every slide in an organized gallery so you can save only the exact frames you need.',
        ],
      },
    ],
    faqs: [
      {
        question: 'What image quality does the Instagram Photo Downloader output?',
        answer:
          'KlipKeep delivers the highest original JPG resolution returned by your configured authorized provider (typically up to 1080px–1440px wide depending on the source upload).',
      },
      {
        question: 'What if the photo link contains multiple images?',
        answer:
          'KlipKeep detects multi-item posts automatically and renders individual preview cards with dedicated download buttons for each image.',
      },
      {
        question: 'Do I need to install an app to download Instagram photos?',
        answer:
          'No installation is needed. KlipKeep runs directly inside your desktop or mobile web browser.',
      },
      {
        question: 'Are photos edited or compressed by KlipKeep?',
        answer:
          'No. KlipKeep does not re-compress, crop, or apply watermarks to retrieved image files.',
      },
    ],
  },

  '/instagram-story-downloader': {
    slug: '/instagram-story-downloader',
    navLabel: 'Stories',
    shortLabel: 'Story Downloader',
    expectedType: 'story',
    seoTitle: 'Instagram Story Downloader – Save Public Stories HD | KlipKeep',
    metaDescription:
      'Archive public and authorized Instagram Stories in original MP4 video or JPG photo quality before they expire after 24 hours. Fast browser tool.',
    headline: 'Instagram Story Downloader',
    subtitle:
      'Archive temporary 24-hour public Instagram Stories you own or are authorized to keep in original video and photo formats.',
    inputPlaceholder: 'Paste Story link or @username (e.g. https://www.instagram.com/stories/username/)',
    sampleUrl: 'https://www.instagram.com/stories/studio.archival/3482910482910/',
    supportedFormatsSummary: '24h Public Stories · Video MP4 & Photo JPG · Full Frame',
    seoBlocks: [
      {
        heading: 'Archive ephemeral Stories before the 24-hour window closes',
        paragraphs: [
          'Instagram Stories vanish from public feeds after 24 hours unless added to Highlights. Creators and brand managers frequently need clean copies of their published Stories for campaign archives, press kits, or compliance records.',
          'Paste either a direct /stories/username/story-id/ link or a public @username to inspect active public Story frames through your configured authorized provider.',
        ],
      },
      {
        heading: 'Strict respect for private accounts and Close Friends',
        paragraphs: [
          'KlipKeep strictly supports public or authorized Stories only. Private account Stories and Close Friends Stories cannot be accessed and are never bypassed.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Can I paste just a public @username to fetch Stories?',
        answer:
          'Yes. KlipKeep accepts both full instagram.com/stories/username/... links and public @username handles.',
      },
      {
        question: 'Can KlipKeep download expired Stories older than 24 hours?',
        answer:
          'No. Once a public Story expires after 24 hours and is no longer publicly available, it cannot be retrieved unless it was saved as a public Highlight.',
      },
      {
        question: 'Are both photo Stories and video Stories supported?',
        answer:
          'Yes. Video Stories save as MP4 with audio, and image Stories save as high-resolution JPG.',
      },
      {
        question: 'Can I download Stories from a private account?',
        answer:
          'No. KlipKeep never bypasses private account protections or requires Instagram login credentials.',
      },
    ],
  },

  '/instagram-carousel-downloader': {
    slug: '/instagram-carousel-downloader',
    navLabel: 'Carousel',
    shortLabel: 'Carousel Downloader',
    expectedType: 'carousel',
    seoTitle: 'Instagram Carousel Downloader – Save All Album Slides | KlipKeep',
    metaDescription:
      'Inspect and download multiple photos and videos from public Instagram Carousel posts in original HD quality. Preview every slide cleanly in KlipKeep.',
    headline: 'Instagram Carousel Downloader',
    subtitle:
      'Preview every photo and video slide inside a public Instagram Carousel post and save individual items in full original quality.',
    inputPlaceholder: 'Paste Instagram Carousel post link (e.g. https://www.instagram.com/p/...)',
    sampleUrl: 'https://www.instagram.com/p/Cx9GalleryCarousel03/',
    supportedFormatsSummary: 'Up to 20 Slides · Mixed JPG Photos & MP4 Videos · Per-Slide Download',
    seoBlocks: [
      {
        heading: 'Clean multi-slide inspection for photo and video albums',
        paragraphs: [
          'Instagram Carousels combine multiple photographs and video clips into a single post URL. Instead of saving slides one by one through clumsy workarounds, KlipKeep unpacks the entire carousel response into a clean, numbered gallery grid.',
          'Each slide card displays its media type, pixel dimensions, preview thumbnail, and dedicated format download button with live progress feedback.',
        ],
      },
      {
        heading: 'Supports mixed photo and video slides in one URL',
        paragraphs: [
          'Whether slide 1 is a crisp studio JPG and slide 2 is a 1080p MP4 clip, KlipKeep detects the exact format of every item in the album automatically.',
        ],
      },
    ],
    faqs: [
      {
        question: 'How many slides in a Carousel can KlipKeep display?',
        answer:
          'KlipKeep renders all slides returned by your configured authorized media provider—supporting multi-item albums of up to 20 photos and videos.',
      },
      {
        question: 'Can I download just one slide from a Carousel?',
        answer:
          'Yes. Every item in the Carousel preview grid has its own download button so you can save only the specific photo or video you need.',
      },
      {
        question: 'Does it work with Carousels that mix photos and videos?',
        answer:
          'Yes. Image slides provide JPG downloads and video slides provide MP4 downloads within the same unified gallery view.',
      },
      {
        question: 'Why does my Carousel link look identical to a regular photo link?',
        answer:
          'Instagram uses the same /p/shortcode/ URL format for single photos, single videos, and multi-slide Carousels. KlipKeep detects the exact structure once resolved.',
      },
    ],
  },

  '/instagram-profile-downloader': {
    slug: '/instagram-profile-downloader',
    navLabel: 'Profile',
    shortLabel: 'Profile Downloader',
    expectedType: 'profile',
    seoTitle: 'Instagram Profile Picture Downloader – Full Size HD | KlipKeep',
    metaDescription:
      'View and save public Instagram profile pictures at full available resolution using a profile URL or @username. Fast, private, and browser-based.',
    headline: 'Instagram Profile Picture Downloader',
    subtitle:
      'Inspect and save public Instagram profile pictures at full available resolution by pasting a profile URL or @username.',
    inputPlaceholder: 'Paste profile URL or @username (e.g. https://www.instagram.com/username/)',
    sampleUrl: 'https://www.instagram.com/studio.archival/',
    supportedFormatsSummary: 'Full-Size Avatar Preview · Original JPG · Username or URL',
    seoBlocks: [
      {
        heading: 'Inspect full-size public profile avatars cleanly',
        paragraphs: [
          'Instagram displays profile pictures in a small circular crop across feeds and comments, making it difficult to verify brand logos or high-resolution headshots. KlipKeep accepts either a full instagram.com/username/ link or a simple @username handle to retrieve the full uncropped square image from your configured authorized provider.',
        ],
      },
      {
        heading: 'Fast lookup without signing in',
        paragraphs: [
          'No account authentication is required. Enter the public profile link, inspect the full-resolution preview, and download the JPG file directly to your device.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Can I enter just a username instead of a full link?',
        answer:
          'Yes. Typing @username (for example @studio.archival) is automatically normalized to https://www.instagram.com/username/ before validation.',
      },
      {
        question: 'Will the profile picture be downloaded as a circle or full square?',
        answer:
          'Profile pictures are saved as the full uncropped square JPG supplied by the provider.',
      },
      {
        question: 'Does the account owner get notified when I view their public profile picture?',
        answer:
          'KlipKeep does not sign into any Instagram account and never triggers interactive profile engagement events.',
      },
    ],
  },

  '/instagram-story-viewer': {
    slug: '/instagram-story-viewer',
    navLabel: 'Story Viewer',
    shortLabel: 'Story Viewer',
    expectedType: 'story',
    seoTitle: 'Instagram Story Viewer – Preview Public Stories Online | KlipKeep',
    metaDescription:
      'Preview public and authorized Instagram Stories directly in your browser without installing apps or logging into an account. Clean HD media viewer.',
    headline: 'Instagram Story Viewer',
    subtitle:
      'Preview active public and authorized Instagram Stories cleanly in your browser with optional original-quality saving.',
    inputPlaceholder: 'Enter public Story URL or @username (e.g. @studio.archival)',
    sampleUrl: 'https://www.instagram.com/stories/studio.archival/',
    supportedFormatsSummary: 'Browser Preview · Public Stories Only · Optional HD Save',
    seoBlocks: [
      {
        heading: 'Distraction-free browser viewing for public Stories',
        paragraphs: [
          'KlipKeep’s Instagram Story Viewer displays public and authorized Story items in a calm, distraction-free web frame—ideal for reviewing brand campaigns, verifying story typography, or checking public updates from a desktop browser without logging into the mobile app.',
          'Every preview card includes media dimensions, playback metadata, and an optional direct download button if you need to archive a frame.',
        ],
      },
      {
        heading: 'Public content policy',
        paragraphs: [
          'Only active Stories from public accounts (or content you are explicitly authorized to retrieve via your configured provider) can be viewed. Private profiles remain strictly protected.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Do I need an Instagram account to use the Story Viewer?',
        answer:
          'No. KlipKeep never asks for an Instagram username, password, or session cookie.',
      },
      {
        question: 'Can I view Stories from private accounts?',
        answer:
          'No. KlipKeep strictly respects Instagram privacy settings and does not bypass private account restrictions.',
      },
      {
        question: 'Can I save a Story after previewing it?',
        answer:
          'Yes. Every item displayed in the Story Viewer includes a direct Download button for original-quality MP4 or JPG saving.',
      },
    ],
  },

  '/instagram-igtv-downloader': {
    slug: '/instagram-igtv-downloader',
    navLabel: 'IGTV',
    shortLabel: 'IGTV Downloader',
    expectedType: 'igtv',
    seoTitle: 'Instagram IGTV Downloader – Save Long-Form Videos HD | KlipKeep',
    metaDescription:
      'Save long-form public Instagram IGTV videos (/tv/...) in original HD MP4 format directly in your browser. Reliable progress tracking and zero watermarks.',
    headline: 'Instagram IGTV Downloader',
    subtitle:
      'Archive long-form public and authorized Instagram IGTV videos in original HD MP4 format with reliable download progress feedback.',
    inputPlaceholder: 'Paste Instagram IGTV link (e.g. https://www.instagram.com/tv/...)',
    sampleUrl: 'https://www.instagram.com/tv/Cx9LongFormTalk07/',
    supportedFormatsSummary: 'Long-Form /tv/ Videos · HD MP4 · Progress Tracking',
    seoBlocks: [
      {
        heading: 'Built for longer archival Instagram videos',
        paragraphs: [
          'Many tutorials, creator interviews, and product walkthroughs live under Instagram’s /tv/ IGTV link structure. Because long-form videos produce larger MP4 files, KlipKeep provides clear loading states, configurable server request timeouts, and live browser download progress reporting.',
          'Simply copy the /tv/ link from the public video post, paste it above, and download the original MP4 directly to your computer or mobile device.',
        ],
      },
      {
        heading: 'Reliable handling for legacy and merged video URLs',
        paragraphs: [
          'Instagram gradually unified IGTV with standard feed videos, so older posts may use /tv/ while newer long videos use /p/ or /reel/. KlipKeep accepts all three formats cleanly.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Does KlipKeep support legacy /tv/ links?',
        answer:
          'Yes. KlipKeep explicitly validates and normalizes instagram.com/tv/... links alongside /p/ and /reel/ video URLs.',
      },
      {
        question: 'How are larger long-form video downloads handled?',
        answer:
          'KlipKeep tracks download progress in the browser so you can monitor transfer completion and retry cleanly if your connection drops.',
      },
      {
        question: 'Are IGTV videos downloaded with full audio?',
        answer:
          'Yes. Original MP4 audio and video streams supplied by your configured authorized provider are preserved intact.',
      },
    ],
  },
};
