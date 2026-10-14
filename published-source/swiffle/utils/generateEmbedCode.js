export default function generateEmbedCode(path, datak, cacheVersion, mode = 'full') {
  if (!path || typeof path !== 'string') return '';
  const jsDirUrl = path.replace('/css/', '/js/');
  const scriptBaseUrl = typeof window !== 'undefined' && window.SWIFFLE_EMBED_SCRIPT_URL && typeof window.bxd === 'function' ? window.bxd(window.SWIFFLE_EMBED_SCRIPT_URL) : jsDirUrl + 'swifflegrid.js';
  const scriptUrl = scriptBaseUrl + '?v=' + cacheVersion;
  const loaderUrl = jsDirUrl + 'swiffle_embed_loader.js?v=' + cacheVersion;
  const loaderTag = `<script src="${loaderUrl}" data-src="${scriptUrl}" data-cache-version="${cacheVersion}"></script>`;
  if (mode === 'block') {
    return `${loaderTag}
<!-- This <swiffle-grid> tag can be repeated as many times as needed on the same page; the script above only runs once no matter how many times this snippet is pasted. -->
<swiffle-grid datak="${datak}"></swiffle-grid>`;
  }
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Swiffle demo</title>
<style>
body {
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji";
}
</style>
${loaderTag}
</head>
<body>
<!-- There can be more than one <swiffle-grid> bloc here but above script must be present only once -->
<swiffle-grid datak="${datak}"></swiffle-grid>
</body>
</html>`;
}