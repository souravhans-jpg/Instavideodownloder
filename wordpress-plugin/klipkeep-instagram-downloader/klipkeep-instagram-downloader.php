<?php
/**
 * Plugin Name: KlipKeep Instagram Media Downloader
 * Plugin URI:  https://klipkeep.local
 * Description: Production-ready Instagram Reels, Video, Photo, Story, Carousel, IGTV, and Profile downloader with server-side authorized API integration, signed MP4/JPG download proxy, and responsive shortcode UI.
 * Version:     1.0.0
 * Author:      KlipKeep
 * License:     GPL-2.0-or-later
 * Text Domain: klipkeep-downloader
 */

if (!defined('ABSPATH')) {
    exit;
}

final class KlipKeep_Instagram_Downloader {
    const OPTION_GROUP = 'klipkeep_settings_group';
    const OPTION_NAME  = 'klipkeep_settings';
    const REST_NS      = 'klipkeep/v1';

    public static function init() {
        add_action('admin_menu', array(__CLASS__, 'register_settings_page'));
        add_action('admin_init', array(__CLASS__, 'register_settings'));
        add_action('rest_api_init', array(__CLASS__, 'register_rest_routes'));
        add_shortcode('klipkeep_downloader', array(__CLASS__, 'render_shortcode'));
    }

    /**
     * Register WP Admin Settings -> KlipKeep Downloader page.
     */
    public static function register_settings_page() {
        add_options_page(
            'KlipKeep Downloader',
            'KlipKeep Downloader',
            'manage_options',
            'klipkeep-downloader',
            array(__CLASS__, 'render_settings_page')
        );
    }

    /**
     * Register sanitized settings stored server-side in wp_options.
     */
    public static function register_settings() {
        register_setting(
            self::OPTION_GROUP,
            self::OPTION_NAME,
            array(
                'type'              => 'array',
                'sanitize_callback' => array(__CLASS__, 'sanitize_settings'),
                'default'           => array(),
            )
        );
    }

    public static function sanitize_settings($input) {
        $existing = get_option(self::OPTION_NAME, array());
        if (!is_array($input)) {
            return $existing;
        }

        $endpoint = isset($input['api_url']) ? trim((string) $input['api_url']) : '';
        if (preg_match('/\[[^\]]*\]\((https?:\/\/[^)\s]+)\)/i', $endpoint, $m)) {
            $endpoint = trim($m[1]);
        }
        $endpoint = esc_url_raw($endpoint, array('https'));

        $api_key = isset($input['api_key']) ? trim((string) $input['api_key']) : '';
        if ($api_key === '' && !empty($existing['api_key'])) {
            // Keep existing key if admin leaves password field blank on save.
            $api_key = (string) $existing['api_key'];
        } else {
            $api_key = sanitize_text_field($api_key);
        }

        $rapidapi_host = isset($input['rapidapi_host']) ? sanitize_text_field(trim((string) $input['rapidapi_host'])) : '';
        $method        = isset($input['method']) && strtoupper((string) $input['method']) === 'POST' ? 'POST' : 'GET';
        $url_param     = isset($input['url_param']) ? trim((string) $input['url_param']) : 'url';
        if (!preg_match('/^[a-zA-Z][a-zA-Z0-9_-]{0,30}$/', $url_param)) {
            $url_param = 'url';
        }

        return array(
            'api_url'       => $endpoint,
            'api_key'       => $api_key,
            'rapidapi_host' => $rapidapi_host,
            'method'        => $method,
            'url_param'     => $url_param,
        );
    }

    public static function render_settings_page() {
        if (!current_user_can('manage_options')) {
            return;
        }
        $opts = get_option(self::OPTION_NAME, array());
        $api_url       = isset($opts['api_url']) ? (string) $opts['api_url'] : '';
        $has_key       = !empty($opts['api_key']);
        $rapidapi_host = isset($opts['rapidapi_host']) ? (string) $opts['rapidapi_host'] : '';
        $method        = isset($opts['method']) ? (string) $opts['method'] : 'GET';
        $url_param     = isset($opts['url_param']) ? (string) $opts['url_param'] : 'url';
        ?>
        <div class="wrap">
            <h1>KlipKeep Instagram Downloader Settings</h1>
            <p>Configure your authorized media API provider below. Credentials are stored strictly on your WordPress server and are never exposed in browser code.</p>
            <form method="post" action="options.php">
                <?php settings_fields(self::OPTION_GROUP); ?>
                <table class="form-table" role="presentation">
                    <tr>
                        <th scope="row"><label for="kk_api_url">API Endpoint URL (HTTPS)</label></th>
                        <td>
                            <input name="<?php echo esc_attr(self::OPTION_NAME); ?>[api_url]" id="kk_api_url" type="url" class="regular-text" value="<?php echo esc_attr($api_url); ?>" placeholder="https://instagram-reels-downloader-api.p.rapidapi.com/download" required />
                        </td>
                    </tr>
                    <tr>
                        <th scope="row"><label for="kk_api_key">API Key (X-RapidAPI-Key / Bearer)</label></th>
                        <td>
                            <input name="<?php echo esc_attr(self::OPTION_NAME); ?>[api_key]" id="kk_api_key" type="password" class="regular-text" value="" placeholder="<?php echo $has_key ? 'Saved (leave blank to keep current key)' : 'Paste your API key'; ?>" autocomplete="new-password" />
                        </td>
                    </tr>
                    <tr>
                        <th scope="row"><label for="kk_rapidapi_host">X-RapidAPI-Host (Optional)</label></th>
                        <td>
                            <input name="<?php echo esc_attr(self::OPTION_NAME); ?>[rapidapi_host]" id="kk_rapidapi_host" type="text" class="regular-text" value="<?php echo esc_attr($rapidapi_host); ?>" placeholder="instagram-reels-downloader-api.p.rapidapi.com" />
                        </td>
                    </tr>
                    <tr>
                        <th scope="row"><label for="kk_method">HTTP Method</label></th>
                        <td>
                            <select name="<?php echo esc_attr(self::OPTION_NAME); ?>[method]" id="kk_method">
                                <option value="GET" <?php selected($method, 'GET'); ?>>GET</option>
                                <option value="POST" <?php selected($method, 'POST'); ?>>POST</option>
                            </select>
                        </td>
                    </tr>
                    <tr>
                        <th scope="row"><label for="kk_url_param">URL Query Parameter</label></th>
                        <td>
                            <input name="<?php echo esc_attr(self::OPTION_NAME); ?>[url_param]" id="kk_url_param" type="text" class="regular-text" value="<?php echo esc_attr($url_param); ?>" placeholder="url" />
                        </td>
                    </tr>
                </table>
                <?php submit_button('Save API Settings'); ?>
            </form>
            <hr />
            <h2>Shortcode Usage</h2>
            <p>Add the downloader to any WordPress page or post using:</p>
            <code>[klipkeep_downloader]</code>
            <p>Or customize the heading for dedicated SEO tool pages (Reels, Video, Photo, Story, Carousel, Profile, IGTV):</p>
            <code>[klipkeep_downloader title="Instagram Reels Downloader" subtitle="Paste any public Reel link to preview and save in HD MP4."]</code>
        </div>
        <?php
    }

    /**
     * Register WordPress REST API endpoints.
     */
    public static function register_rest_routes() {
        register_rest_route(
            self::REST_NS,
            '/download',
            array(
                'methods'             => 'POST',
                'callback'            => array(__CLASS__, 'handle_download_request'),
                'permission_callback' => '__return_true',
            )
        );

        register_rest_route(
            self::REST_NS,
            '/file',
            array(
                'methods'             => 'GET',
                'callback'            => array(__CLASS__, 'handle_signed_file_proxy'),
                'permission_callback' => '__return_true',
            )
        );
    }

    /**
     * Sliding-window IP rate limiter (20 requests / 60s) using WP Transients.
     */
    private static function check_rate_limit() {
        $ip  = isset($_SERVER['REMOTE_ADDR']) ? sanitize_text_field(wp_unslash($_SERVER['REMOTE_ADDR'])) : 'unknown';
        $key = 'klipkeep_rl_' . md5($ip);
        $now = time();
        $log = get_transient($key);
        if (!is_array($log)) {
            $log = array();
        }
        $log = array_values(array_filter($log, function ($ts) use ($now) {
            return is_int($ts) && ($now - $ts) < 60;
        }));
        if (count($log) >= 20) {
            return false;
        }
        $log[] = $now;
        set_transient($key, $log, 65);
        return true;
    }

    /**
     * SSRF-safe HTTPS URL verification (blocks localhost, private, and link-local IPs).
     */
    private static function is_safe_https_url($url) {
        if (!is_string($url) || $url === '' || strlen($url) > 4096) {
            return false;
        }
        $parsed = wp_parse_url($url);
        if (!$parsed || empty($parsed['scheme']) || strtolower($parsed['scheme']) !== 'https') {
            return false;
        }
        if (!empty($parsed['user']) || !empty($parsed['pass'])) {
            return false;
        }
        $host = isset($parsed['host']) ? strtolower($parsed['host']) : '';
        if ($host === '' || $host === 'localhost' || substr($host, -6) === '.local' || substr($host, -9) === '.internal') {
            return false;
        }
        if (filter_var($host, FILTER_VALIDATE_IP)) {
            return false;
        }
        $resolved = gethostbyname($host);
        if (filter_var($resolved, FILTER_VALIDATE_IP)) {
            if (!filter_var($resolved, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE)) {
                return false;
            }
        }
        return true;
    }

    /**
     * Validate and normalize an Instagram URL against official domains only.
     */
    private static function validate_instagram_url($raw) {
        $trimmed = trim((string) $raw);
        if ($trimmed === '' || strlen($trimmed) > 2048) {
            return new WP_Error('INVALID_URL', 'Please paste a valid public Instagram link.');
        }
        if (preg_match('/^@[A-Za-z0-9._]{1,30}$/', $trimmed)) {
            $trimmed = 'https://www.instagram.com/' . substr($trimmed, 1) . '/';
        } elseif (!preg_match('/^https?:\/\//i', $trimmed)) {
            $trimmed = 'https://' . $trimmed;
        }
        $parsed = wp_parse_url($trimmed);
        if (!$parsed || empty($parsed['host'])) {
            return new WP_Error('INVALID_URL', 'This does not look like a valid Instagram URL.');
        }
        $host    = strtolower($parsed['host']);
        $allowed = array('instagram.com', 'www.instagram.com', 'm.instagram.com', 'instagr.am', 'www.instagr.am');
        if (!in_array($host, $allowed, true)) {
            return new WP_Error('UNSUPPORTED_DOMAIN', 'Only official instagram.com or instagr.am links are supported.');
        }
        $path     = isset($parsed['path']) ? trim($parsed['path'], '/') : '';
        $segments = $path === '' ? array() : array_values(array_filter(explode('/', $path), 'strlen'));
        if (empty($segments)) {
            return new WP_Error('UNSUPPORTED_PATH', 'Please paste a specific Reel, Video, Photo, Story, IGTV, or Profile link.');
        }

        $offset = 0;
        if (count($segments) >= 3 && in_array(strtolower($segments[1]), array('p', 'reel', 'reels', 'tv'), true)) {
            $offset = 1;
        }
        $primary   = strtolower($segments[$offset]);
        $secondary = isset($segments[$offset + 1]) ? $segments[$offset + 1] : '';
        $tertiary  = isset($segments[$offset + 2]) ? $segments[$offset + 2] : '';

        if (in_array($primary, array('reel', 'reels', 'p', 'tv'), true) && preg_match('/^[A-Za-z0-9_-]{5,64}$/', $secondary)) {
            $seg  = $primary === 'reels' ? 'reel' : $primary;
            $type = $seg === 'reel' ? 'reel' : ($seg === 'tv' ? 'igtv' : 'post');
            return array(
                'normalizedUrl' => 'https://www.instagram.com/' . $seg . '/' . $secondary . '/',
                'detectedType'  => $type,
                'shortcode'     => $secondary,
            );
        }

        if ($primary === 'share' && $secondary !== '') {
            if (in_array(strtolower($secondary), array('reel', 'reels', 'p', 'video', 'tv'), true) && preg_match('/^[A-Za-z0-9_-]{5,64}$/', $tertiary)) {
                return array(
                    'normalizedUrl' => 'https://www.instagram.com/share/' . strtolower($secondary) . '/' . $tertiary . '/',
                    'detectedType'  => strtolower($secondary) === 'p' ? 'post' : 'reel',
                    'shortcode'     => $tertiary,
                );
            }
            if (preg_match('/^[A-Za-z0-9_-]{5,64}$/', $secondary)) {
                return array(
                    'normalizedUrl' => 'https://www.instagram.com/share/' . $secondary . '/',
                    'detectedType'  => 'post',
                    'shortcode'     => $secondary,
                );
            }
        }

        if ($primary === 'stories' && preg_match('/^[A-Za-z0-9._]{1,30}$/', $secondary)) {
            return array(
                'normalizedUrl' => 'https://www.instagram.com/stories/' . $secondary . '/',
                'detectedType'  => 'story',
                'shortcode'     => $secondary,
            );
        }

        if (count($segments) === 1 && preg_match('/^[A-Za-z0-9._]{1,30}$/', $segments[0])) {
            return array(
                'normalizedUrl' => 'https://www.instagram.com/' . $segments[0] . '/',
                'detectedType'  => 'profile',
                'shortcode'     => $segments[0],
            );
        }

        return new WP_Error('UNSUPPORTED_PATH', 'Unsupported Instagram link format.');
    }

    /**
     * HMAC-SHA256 signed short-lived token (10 min TTL) for safe attachment proxying.
     */
    private static function sign_download_token($url, $filename) {
        $safe_name = preg_replace('/[^a-zA-Z0-9._-]/', '_', (string) $filename);
        if (!$safe_name) {
            $safe_name = 'klipkeep-media.mp4';
        }
        $payload = wp_json_encode(array(
            'url'      => $url,
            'filename' => substr($safe_name, 0, 120),
            'exp'      => time() + 600,
        ));
        $encoded = rtrim(strtr(base64_encode($payload), '+/', '-_'), '=');
        $sig     = hash_hmac('sha256', $encoded, wp_salt('auth'));
        return $encoded . '.' . $sig;
    }

    private static function verify_download_token($token) {
        $parts = explode('.', (string) $token);
        if (count($parts) !== 2) {
            return null;
        }
        $expected = hash_hmac('sha256', $parts[0], wp_salt('auth'));
        if (!hash_equals($expected, $parts[1])) {
            return null;
        }
        $json = base64_decode(strtr($parts[0], '-_', '+/'));
        $data = json_decode($json, true);
        if (!is_array($data) || empty($data['url']) || empty($data['filename']) || empty($data['exp'])) {
            return null;
        }
        if (time() > (int) $data['exp']) {
            return null;
        }
        return $data;
    }

    /**
     * POST /wp-json/klipkeep/v1/download
     */
    public static function handle_download_request(WP_REST_Request $request) {
        if (!self::check_rate_limit()) {
            return new WP_REST_Response(array(
                'status'  => 'error',
                'message' => 'Too many requests. Please wait a minute and try again.',
            ), 429);
        }

        $params     = $request->get_json_params();
        $raw_url    = is_array($params) && isset($params['url']) ? (string) $params['url'] : '';
        $validated  = self::validate_instagram_url($raw_url);
        if (is_wp_error($validated)) {
            return new WP_REST_Response(array(
                'status'  => 'error',
                'message' => $validated->get_error_message(),
            ), 400);
        }

        $opts          = get_option(self::OPTION_NAME, array());
        $endpoint      = isset($opts['api_url']) ? trim((string) $opts['api_url']) : '';
        $api_key       = isset($opts['api_key']) ? trim((string) $opts['api_key']) : '';
        $rapidapi_host = isset($opts['rapidapi_host']) ? trim((string) $opts['rapidapi_host']) : '';
        $method        = isset($opts['method']) && strtoupper((string) $opts['method']) === 'POST' ? 'POST' : 'GET';
        $url_param     = isset($opts['url_param']) && preg_match('/^[a-zA-Z][a-zA-Z0-9_-]{0,30}$/', (string) $opts['url_param']) ? (string) $opts['url_param'] : 'url';

        if (!self::is_safe_https_url($endpoint) || strlen($api_key) < 8) {
            return new WP_REST_Response(array(
                'status'        => 'not_configured',
                'detectedType'  => $validated['detectedType'],
                'normalizedUrl' => $validated['normalizedUrl'],
                'message'       => 'No authorized media API is configured yet. Open WordPress Admin → Settings → KlipKeep Downloader to add your API URL and API Key.',
            ), 200);
        }

        $headers = array(
            'Accept' => 'application/json',
        );
        if ($rapidapi_host !== '') {
            $headers['X-RapidAPI-Key']  = $api_key;
            $headers['X-RapidAPI-Host'] = $rapidapi_host;
        } else {
            $headers['Authorization'] = 'Bearer ' . $api_key;
        }

        if ($method === 'GET') {
            $target   = add_query_arg(array($url_param => $validated['normalizedUrl']), $endpoint);
            $response = wp_remote_get($target, array('headers' => $headers, 'timeout' => 25));
        } else {
            $headers['Content-Type'] = 'application/json';
            $response = wp_remote_post($endpoint, array(
                'headers' => $headers,
                'body'    => wp_json_encode(array('url' => $validated['normalizedUrl'])),
                'timeout' => 25,
            ));
        }

        if (is_wp_error($response)) {
            return new WP_REST_Response(array(
                'status'  => 'error',
                'message' => 'Could not reach the configured media provider. Please try again.',
            ), 422);
        }

        $code = wp_remote_retrieve_response_code($response);
        $body = wp_remote_retrieve_body($response);

        // Automatic /download fallback if a RapidAPI path returns "does not exist"
        if ($code === 404 && $rapidapi_host !== '' && stripos($body, 'does not exist') !== false) {
            $p = wp_parse_url($endpoint);
            if (!empty($p['scheme']) && !empty($p['host'])) {
                $fallback = $p['scheme'] . '://' . $p['host'] . '/download';
                $target   = $method === 'GET' ? add_query_arg(array($url_param => $validated['normalizedUrl']), $fallback) : $fallback;
                $response = $method === 'GET'
                    ? wp_remote_get($target, array('headers' => $headers, 'timeout' => 25))
                    : wp_remote_post($target, array('headers' => $headers, 'body' => wp_json_encode(array('url' => $validated['normalizedUrl'])), 'timeout' => 25));
                if (!is_wp_error($response)) {
                    $code = wp_remote_retrieve_response_code($response);
                    $body = wp_remote_retrieve_body($response);
                }
            }
        }

        if ($code < 200 || $code >= 300) {
            return new WP_REST_Response(array(
                'status'  => 'error',
                'message' => 'The media provider could not retrieve this public post (HTTP ' . intval($code) . ').',
            ), 422);
        }

        $raw  = json_decode($body, true);
        if (!is_array($raw)) {
            return new WP_REST_Response(array(
                'status'  => 'error',
                'message' => 'Unexpected response from the configured media provider.',
            ), 422);
        }

        $root = (isset($raw['data']) && is_array($raw['data']) && array_keys($raw['data']) !== range(0, count($raw['data']) - 1))
            ? $raw['data']
            : $raw;

        if ((isset($raw['success']) && $raw['success'] === false) || !empty($root['error'])) {
            return new WP_REST_Response(array(
                'status'  => 'error',
                'message' => !empty($raw['message']) ? sanitize_text_field((string) $raw['message']) : 'Media is unavailable.',
            ), 404);
        }

        $raw_items = array();
        foreach (array('items', 'medias', 'media', 'result') as $arr_key) {
            if (isset($root[$arr_key]) && is_array($root[$arr_key])) {
                $raw_items = $root[$arr_key];
                break;
            }
        }

        $top_thumb  = !empty($root['thumbnail']) && self::is_safe_https_url($root['thumbnail']) ? (string) $root['thumbnail'] : '';
        $shortcode  = !empty($root['shortcode']) ? preg_replace('/[^a-zA-Z0-9_-]/', '', (string) $root['shortcode']) : $validated['shortcode'];
        $title_base = !empty($root['title']) ? trim(explode("\n", (string) $root['title'])[0]) : 'Instagram Media';
        $username   = !empty($root['owner']['username']) ? sanitize_text_field((string) $root['owner']['username']) : 'creator';

        $items       = array();
        $audio_fmts  = array();
        $proxy_base  = rest_url(self::REST_NS . '/file');

        foreach ($raw_items as $idx => $entry) {
            if (!is_array($entry)) {
                continue;
            }
            $direct_url = '';
            foreach (array('downloadUrl', 'download_url', 'video_url', 'image_url', 'url') as $u_key) {
                if (!empty($entry[$u_key]) && self::is_safe_https_url($entry[$u_key])) {
                    $direct_url = (string) $entry[$u_key];
                    break;
                }
            }
            if ($direct_url === '') {
                continue;
            }

            $type_hint = isset($entry['type']) ? strtolower((string) $entry['type']) : '';
            $ext_raw   = isset($entry['extension']) ? strtolower(ltrim((string) $entry['extension'], '.')) : '';
            if ($ext_raw === '') {
                $ext_raw = $type_hint === 'audio' ? 'm4a' : (($type_hint === 'video' || strpos($direct_url, '.mp4') !== false) ? 'mp4' : 'jpg');
            }
            $fmt_upper = strtoupper($ext_raw);
            $quality   = !empty($entry['quality']) ? sanitize_text_field((string) $entry['quality']) : 'Original HD';
            $filename  = 'klipkeep-' . $shortcode . ($type_hint === 'audio' ? '-audio' : '-' . ($idx + 1)) . '.' . $ext_raw;
            $dl_token  = self::sign_download_token($direct_url, $filename);

            $fmt_obj = array(
                'label'       => $type_hint === 'audio' ? 'Download Audio (' . $fmt_upper . ')' : ($fmt_upper === 'MP4' ? 'Download Video (MP4)' : 'Download Photo (' . $fmt_upper . ')'),
                'quality'     => $quality,
                'format'      => $fmt_upper,
                'filename'    => $filename,
                'downloadUrl' => add_query_arg(array('token' => $dl_token), $proxy_base),
            );

            if ($type_hint === 'audio') {
                $audio_fmts[] = $fmt_obj;
                continue;
            }

            $thumb_raw = !empty($entry['thumbnail']) && self::is_safe_https_url($entry['thumbnail']) ? (string) $entry['thumbnail'] : $top_thumb;
            $thumb_url = '';
            if ($thumb_raw !== '') {
                $t_token   = self::sign_download_token($thumb_raw, 'preview-' . ($idx + 1) . '.jpg');
                $thumb_url = add_query_arg(array('token' => $t_token, 'inline' => '1'), $proxy_base);
            }

            $items[] = array(
                'title'        => sanitize_text_field(mb_substr($title_base, 0, 90)),
                'kind'         => $fmt_upper === 'MP4' ? 'video' : 'image',
                'thumbnailUrl' => $thumb_url,
                'resolution'   => !empty($entry['resolution']) ? sanitize_text_field((string) $entry['resolution']) : '',
                'formats'      => array($fmt_obj),
            );
        }

        if (!empty($audio_fmts) && !empty($items)) {
            $items[0]['formats'] = array_merge($items[0]['formats'], $audio_fmts);
        }

        if (empty($items)) {
            return new WP_REST_Response(array(
                'status'  => 'error',
                'message' => 'No downloadable media items were returned for this link.',
            ), 404);
        }

        return new WP_REST_Response(array(
            'status'   => 'ok',
            'username' => $username,
            'caption'  => sanitize_text_field((string) ($root['title'] ?? '')),
            'items'    => $items,
        ), 200);
    }

    /**
     * GET /wp-json/klipkeep/v1/file?token=...
     * Securely streams authorized files & inline thumbnails using server-signed tokens.
     */
    public static function handle_signed_file_proxy(WP_REST_Request $request) {
        $token   = sanitize_text_field((string) $request->get_param('token'));
        $inline  = $request->get_param('inline') === '1';
        $payload = self::verify_download_token($token);

        if (!$payload || !self::is_safe_https_url($payload['url'])) {
            return new WP_REST_Response(array('status' => 'error', 'message' => 'Invalid or expired download link.'), 403);
        }

        $resp = wp_remote_get($payload['url'], array(
            'timeout'     => 30,
            'redirection' => 3,
            'user-agent'  => 'KlipKeep-WordPress-Downloader/1.0',
        ));

        if (is_wp_error($resp)) {
            return new WP_REST_Response(array('status' => 'error', 'message' => 'Failed to retrieve media stream.'), 422);
        }

        $code = wp_remote_retrieve_response_code($resp);
        if ($code < 200 || $code >= 300) {
            return new WP_REST_Response(array('status' => 'error', 'message' => 'Media stream unavailable.'), 422);
        }

        $content_type = wp_remote_retrieve_header($resp, 'content-type');
        if (!$content_type) {
            $content_type = 'application/octet-stream';
        }
        $body = wp_remote_retrieve_body($resp);

        header('X-Content-Type-Options: nosniff');
        header('Content-Type: ' . $content_type);
        if ($inline && strpos($content_type, 'image/') === 0) {
            header('Content-Disposition: inline');
            header('Cache-Control: private, max-age=300');
        } else {
            header('Content-Disposition: attachment; filename="' . $payload['filename'] . '"');
            header('Cache-Control: no-store');
        }
        header('Content-Length: ' . strlen($body));
        echo $body; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
        exit;
    }

    /**
     * Render responsive shortcode UI [klipkeep_downloader].
     */
    public static function render_shortcode($atts) {
        $atts = shortcode_atts(array(
            'title'       => 'Instagram Video, Reels & Photo Downloader',
            'subtitle'    => 'Paste any public or authorized Instagram link to preview and save in original HD quality.',
            'placeholder' => 'Paste Instagram link (e.g. https://www.instagram.com/reel/...)',
        ), $atts, 'klipkeep_downloader');

        $endpoint = esc_url_raw(rest_url(self::REST_NS . '/download'));
        $uid      = 'kk_' . wp_generate_password(6, false, false);

        ob_start();
        ?>
        <div id="<?php echo esc_attr($uid); ?>" class="kk-wrap" data-endpoint="<?php echo esc_attr($endpoint); ?>">
            <style>
                .kk-wrap{max-width:780px;margin:2rem auto;font-family:system-ui,-apple-system,sans-serif;color:#0f172a}
                .kk-head{text-align:center;margin-bottom:1.5rem}
                .kk-head h2{font-size:clamp(1.6rem,3vw,2.25rem);font-weight:700;margin:0 0 .5rem;color:#0f172a;letter-spacing:-.02em}
                .kk-head p{font-size:1rem;color:#475569;margin:0 auto;max-width:560px;line-height:1.5}
                .kk-card{background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:14px;box-shadow:0 8px 28px rgba(15,23,42,.06)}
                .kk-form{display:flex;gap:10px;flex-wrap:wrap}
                .kk-input-box{flex:1 1 280px;display:flex;align-items:center;border:1px solid #cbd5e1;border-radius:12px;padding:4px 6px 4px 12px;background:#fff}
                .kk-input-box:focus-within{border-color:#e11d48;box-shadow:0 0 0 3px rgba(225,29,72,.12)}
                .kk-input{flex:1;min-width:0;border:0;outline:0;font-size:15px;padding:10px 6px;color:#0f172a;background:transparent}
                .kk-paste{border:0;background:#f1f5f9;color:#334155;font-size:12px;font-weight:600;padding:8px 12px;border-radius:8px;cursor:pointer;white-space:nowrap}
                .kk-paste:hover{background:#e2e8f0}
                .kk-submit{border:0;background:#e11d48;color:#fff;font-size:15px;font-weight:600;padding:12px 24px;border-radius:12px;cursor:pointer;white-space:nowrap}
                .kk-submit:hover{background:#be123c}
                .kk-submit:disabled{opacity:.6;cursor:not-allowed}
                .kk-trust{text-align:center;font-size:12px;color:#64748b;margin-top:12px}
                .kk-status{margin-top:16px;padding:14px 16px;border-radius:12px;font-size:14px;display:none}
                .kk-status.kk-error{display:block;background:#fff1f2;border:1px solid #fecdd3;color:#9f1239}
                .kk-status.kk-info{display:block;background:#f8fafc;border:1px solid #e2e8f0;color:#334155}
                .kk-results{margin-top:20px;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}
                .kk-item{background:#fff;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;display:flex;flex-direction:column}
                .kk-thumb{width:100%;aspect-ratio:4/3;object-fit:cover;background:#f1f5f9;display:block}
                .kk-body{padding:14px;display:flex;flex-direction:column;gap:10px;flex:1}
                .kk-title{font-size:14px;font-weight:600;color:#0f172a;margin:0}
                .kk-meta{font-size:12px;color:#64748b;margin:0}
                .kk-dl-btn{display:inline-flex;align-items:center;justify-content:center;text-decoration:none;background:#0f172a;color:#fff!important;font-size:13px;font-weight:600;padding:10px 14px;border-radius:10px;text-align:center}
                .kk-dl-btn:hover{background:#1e293b}
                .kk-dl-sec{background:#f1f5f9;color:#0f172a!important}
                .kk-dl-sec:hover{background:#e2e8f0}
            </style>
            <div class="kk-head">
                <h2><?php echo esc_html($atts['title']); ?></h2>
                <p><?php echo esc_html($atts['subtitle']); ?></p>
            </div>
            <div class="kk-card">
                <form class="kk-form" novalidate>
                    <div class="kk-input-box">
                        <input type="url" class="kk-input" placeholder="<?php echo esc_attr($atts['placeholder']); ?>" aria-label="Instagram URL" required />
                        <button type="button" class="kk-paste">Paste</button>
                    </div>
                    <button type="submit" class="kk-submit">Download</button>
                </form>
            </div>
            <p class="kk-trust">Public &amp; authorized media only · Original HD quality · No login required</p>
            <div class="kk-status" role="status" aria-live="polite"></div>
            <div class="kk-results"></div>
        </div>
        <script>
        (function(){
            var root = document.getElementById(<?php echo wp_json_encode($uid); ?>);
            if (!root) return;
            var endpoint = root.getAttribute('data-endpoint');
            var form     = root.querySelector('.kk-form');
            var input    = root.querySelector('.kk-input');
            var pasteBtn = root.querySelector('.kk-paste');
            var submitBtn= root.querySelector('.kk-submit');
            var statusEl = root.querySelector('.kk-status');
            var resultsEl= root.querySelector('.kk-results');

            function setStatus(type, text) {
                statusEl.className = 'kk-status ' + (type ? 'kk-' + type : '');
                statusEl.textContent = text || '';
            }

            pasteBtn.addEventListener('click', function() {
                if (input.value.trim()) {
                    input.value = '';
                    pasteBtn.textContent = 'Paste';
                    resultsEl.textContent = '';
                    setStatus('', '');
                    input.focus();
                    return;
                }
                if (navigator.clipboard && navigator.clipboard.readText) {
                    navigator.clipboard.readText().then(function(txt) {
                        if (txt && txt.trim()) {
                            input.value = txt.trim();
                            pasteBtn.textContent = 'Clear';
                        } else {
                            setStatus('error', 'Clipboard is empty. Copy an Instagram link first.');
                        }
                    }).catch(function() {
                        setStatus('error', 'Clipboard access blocked. Please paste with Ctrl+V / Cmd+V.');
                    });
                }
            });

            input.addEventListener('input', function() {
                pasteBtn.textContent = input.value.trim() ? 'Clear' : 'Paste';
            });

            form.addEventListener('submit', function(e) {
                e.preventDefault();
                var url = input.value.trim();
                resultsEl.textContent = '';
                if (!url) {
                    setStatus('error', 'Please paste a public Instagram URL first.');
                    return;
                }
                submitBtn.disabled = true;
                submitBtn.textContent = 'Checking...';
                setStatus('info', 'Validating Instagram link and retrieving media...');

                fetch(endpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                    body: JSON.stringify({ url: url })
                })
                .then(function(r) { return r.json(); })
                .then(function(data) {
                    if (!data || data.status !== 'ok') {
                        setStatus('error', (data && data.message) ? data.message : 'Unable to retrieve media.');
                        return;
                    }
                    setStatus('info', '@' + (data.username || 'creator') + ' · ' + data.items.length + (data.items.length === 1 ? ' item ready' : ' items ready'));
                    data.items.forEach(function(item) {
                        var card = document.createElement('div');
                        card.className = 'kk-item';

                        if (item.thumbnailUrl) {
                            var img = document.createElement('img');
                            img.className = 'kk-thumb';
                            img.src = item.thumbnailUrl;
                            img.alt = item.title || 'Instagram media preview';
                            img.loading = 'lazy';
                            card.appendChild(img);
                        }

                        var body = document.createElement('div');
                        body.className = 'kk-body';

                        var title = document.createElement('p');
                        title.className = 'kk-title';
                        title.textContent = item.title || 'Instagram Media';
                        body.appendChild(title);

                        var meta = document.createElement('p');
                        meta.className = 'kk-meta';
                        var parts = [item.kind === 'video' ? 'Video' : 'Photo'];
                        if (item.resolution) parts.push(item.resolution);
                        meta.textContent = parts.join(' · ');
                        body.appendChild(meta);

                        (item.formats || []).forEach(function(fmt, idx) {
                            var a = document.createElement('a');
                            a.className = 'kk-dl-btn' + (idx > 0 ? ' kk-dl-sec' : '');
                            a.href = fmt.downloadUrl;
                            a.download = fmt.filename || '';
                            a.textContent = fmt.label + (fmt.quality ? ' · ' + fmt.quality : '');
                            body.appendChild(a);
                        });

                        card.appendChild(body);
                        resultsEl.appendChild(card);
                    });
                })
                .catch(function() {
                    setStatus('error', 'Network error while contacting the server. Please try again.');
                })
                .finally(function() {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Download';
                });
            });
        })();
        </script>
        <?php
        return ob_get_clean();
    }
}

KlipKeep_Instagram_Downloader::init();
