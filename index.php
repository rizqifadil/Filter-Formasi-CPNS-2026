<?php
declare(strict_types=1);

const DEFAULT_CACHE_SECONDS = 900;

function sourceUrl(): string
{
    $configured = trim((string) getenv('SSCASN_API_URL'));
    if ($configured === '') {
        return 'https://sscasn-six.vercel.app/api/formasi';
    }
    $parts = parse_url($configured);
    if (!is_array($parts) || ($parts['scheme'] ?? '') !== 'https' || empty($parts['host'])) {
        return 'https://sscasn-six.vercel.app/api/formasi';
    }
    return $configured;
}

function cacheLifetime(): int
{
    $configured = filter_var(getenv('SSCASN_CACHE_SECONDS'), FILTER_VALIDATE_INT);
    if ($configured === false || $configured === null) {
        return DEFAULT_CACHE_SECONDS;
    }
    return max(60, min(86400, $configured));
}

function sendJson(array $payload, int $status = 200): never
{
    $encoded = json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($encoded === false) {
        $encoded = '{"error":true,"message":"Gagal menyusun respons JSON.","data":[]}';
        $status = 500;
    }
    emitJson($encoded, $status);
}

function emitJson(string $encoded, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('Vary: Accept-Encoding');
    if (strlen($encoded) > 1024 && str_contains($_SERVER['HTTP_ACCEPT_ENCODING'] ?? '', 'gzip')) {
        $compressed = gzencode($encoded, 6);
        if ($compressed !== false) {
            header('Content-Encoding: gzip');
            $encoded = $compressed;
        }
    }
    echo $encoded;
    exit;
}

function cachedSnapshot(): string
{
    return rtrim(sys_get_temp_dir(), DIRECTORY_SEPARATOR)
        . DIRECTORY_SEPARATOR . 'filter-formasi-cpns-2026.json';
}

function readSnapshot(string $cacheFile): ?array
{
    if (!is_file($cacheFile) || !is_readable($cacheFile)) {
        return null;
    }
    $contents = file_get_contents($cacheFile);
    if ($contents === false || $contents === '') {
        return null;
    }
    $snapshot = json_decode($contents, true);
    if (!is_array($snapshot) || !is_int($snapshot['saved_at'] ?? null)) {
        return null;
    }
    if (!is_array($snapshot['payload']['data'] ?? null)) {
        return null;
    }
    return $snapshot;
}

function saveSnapshot(string $cacheFile, array $payload): ?array
{
    $snapshot = ['saved_at' => time(), 'payload' => $payload];
    $json = json_encode($snapshot, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($json === false) {
        return null;
    }
    $temporaryFile = $cacheFile . '.' . bin2hex(random_bytes(6)) . '.tmp';
    if (file_put_contents($temporaryFile, $json, LOCK_EX) === false) {
        @unlink($temporaryFile);
        return null;
    }
    if (!@rename($temporaryFile, $cacheFile)) {
        @unlink($temporaryFile);
        return null;
    }
    @chmod($cacheFile, 0600);
    return $snapshot;
}

function fetchSnapshot(): ?array
{
    $source = sourceUrl();
    $context = stream_context_create([
        'http' => [
            'method' => 'GET',
            'timeout' => 22,
            'ignore_errors' => true,
            'header' => "Accept: application/json\r\nUser-Agent: FilterFormasiCPNS/1.0\r\n",
        ],
        'ssl' => ['verify_peer' => true, 'verify_peer_name' => true],
    ]);
    $body = @file_get_contents($source, false, $context);
    $statusLine = is_array($http_response_header ?? null) ? end($http_response_header) : '';
    if ($body === false || $body === '' || !preg_match('/\s2\d\d\s/', $statusLine)) {
        return null;
    }
    $decoded = json_decode($body, true);
    if (!is_array($decoded) || !isset($decoded['data']) || !is_array($decoded['data'])) {
        return null;
    }
    return $decoded['data'] === [] ? null : $decoded;
}

function serveFormations(): never
{
    $cacheFile = cachedSnapshot();
    $cached = readSnapshot($cacheFile);
    $force = ($_GET['refresh'] ?? '') === '1';
    $lifetime = cacheLifetime();
    $fresh = $force || $cached === null || (time() - $cached['saved_at']) >= $lifetime;
    $refreshed = false;

    if ($fresh) {
        $lockHandle = @fopen($cacheFile . '.lock', 'c');
        if ($lockHandle !== false) {
            if (flock($lockHandle, LOCK_EX)) {
                $cached = readSnapshot($cacheFile);
                $stillFresh = !$force && $cached !== null && (time() - $cached['saved_at']) < $lifetime;
                if (!$stillFresh) {
                    $latest = fetchSnapshot();
                    if ($latest !== null) {
                        $saved = saveSnapshot($cacheFile, $latest);
                        if ($saved !== null) {
                            $cached = $saved;
                            $refreshed = true;
                        }
                    }
                }
                flock($lockHandle, LOCK_UN);
            }
            fclose($lockHandle);
        }
    }

    if (!is_array($cached) || !isset($cached['payload']['data'])) {
        sendJson([
            'error' => true,
            'message' => 'Data SSCASN belum dapat dimuat. Coba perbarui beberapa saat lagi.',
            'data' => [],
        ], 503);
    }

    header('X-Data-Updated: ' . gmdate(DATE_RFC7231, (int) $cached['saved_at']));
    $response = [
        'error' => false,
        'data' => $cached['payload']['data'],
        'meta' => [
            'updated_at' => gmdate(DATE_ATOM, (int) $cached['saved_at']),
            'refreshed' => $refreshed,
            'stale' => $fresh && !$refreshed,
            'source' => sourceUrl(),
            'cache_seconds' => $lifetime,
            'expires_in' => max(0, $lifetime - (time() - (int) $cached['saved_at'])),
        ],
    ];
    $encoded = json_encode($response, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($encoded === false) {
        sendJson(['error' => true, 'message' => 'Data tidak dapat dikirim.', 'data' => []], 500);
    }
    header('X-Data-Updated: ' . gmdate(DATE_RFC7231, (int) $cached['saved_at']));
    header('X-Data-Stale: ' . ($fresh && !$refreshed ? 'true' : 'false'));
    emitJson($encoded);
}

$requestPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
if (($_GET['asset'] ?? '') === 'app.ts') {
    header('Content-Type: application/javascript; charset=utf-8');
    header('Cache-Control: public, max-age=300');
    readfile(__DIR__ . '/app.ts');
    exit;
}

if ($requestPath === '/api/formasi' || ($_GET['api'] ?? '') === 'formasi') {
    serveFormations();
}

if (($_GET['api'] ?? '') === 'status') {
    $snapshot = readSnapshot(cachedSnapshot());
    $lifetime = cacheLifetime();
    $age = $snapshot === null ? null : max(0, time() - $snapshot['saved_at']);
    sendJson([
        'service' => 'Filter Formasi CPNS 2026',
        'source' => sourceUrl(),
        'cache_seconds' => $lifetime,
        'cache_age' => $age,
        'expires_in' => $age === null ? null : max(0, $lifetime - $age),
        'records' => $snapshot === null ? 0 : count($snapshot['payload']['data']),
        'available' => $snapshot !== null,
    ]);
}

if ($requestPath === '/app.ts') {
    header('Content-Type: application/javascript; charset=utf-8');
    header('Cache-Control: public, max-age=300');
    readfile(__DIR__ . '/app.ts');
    exit;
}

if ($requestPath === '/app.js') {
    header('Content-Type: application/javascript; charset=utf-8');
    header('Cache-Control: public, max-age=300');
    readfile(__DIR__ . '/app.js');
    exit;
}

if ($requestPath === '/app.css') {
    header('Content-Type: text/css; charset=utf-8');
    header('Cache-Control: public, max-age=3600');
    readfile(__DIR__ . '/app.css');
    exit;
}

if ($requestPath !== '/' && $requestPath !== '/index.php') {
    http_response_code(404);
    echo 'Halaman tidak ditemukan.';
    exit;
}

require __DIR__ . '/dashboard.blade.php';
