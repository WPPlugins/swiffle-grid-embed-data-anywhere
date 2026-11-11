export function setupBarTags(jsDirUrl, cacheVersion) {
  let urls = [jsDirUrl + 'swiffle_setup_bar.js'];
  if (typeof window !== 'undefined' && window.SWIFFLE_SETUP_BAR_SCRIPTS && typeof window.bxd === 'function') {
    try {
      const list = JSON.parse(window.bxd(window.SWIFFLE_SETUP_BAR_SCRIPTS));
      if (Array.isArray(list) && list.length) urls = list;
    } catch (e) {}
  }
  return urls.map(u => `<script src="${u}${u.indexOf('?') === -1 ? '?v=' : '&v='}${cacheVersion}" data-swiffle-setup-bar></script>`).join('\n');
}
export default function generateEmbedCode(path, datak, cacheVersion, mode = 'full', withSetupBar = false, gridAttrs = {}) {
  if (!path || typeof path !== 'string') return '';
  const jsDirUrl = path.replace('/css/', '/js/');
  const scriptBaseUrl = typeof window !== 'undefined' && window.SWIFFLE_EMBED_SCRIPT_URL && typeof window.bxd === 'function' ? window.bxd(window.SWIFFLE_EMBED_SCRIPT_URL) : jsDirUrl + 'swifflegrid.js';
  const scriptUrl = scriptBaseUrl + '?v=' + cacheVersion;
  const loaderUrl = jsDirUrl + 'swiffle_embed_loader.js?v=' + cacheVersion;
  const loaderTag = `<script src="${loaderUrl}" data-src="${scriptUrl}" data-cache-version="${cacheVersion}"></script>`;
  const esc = v => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const back = Object.keys(gridAttrs || {}).filter(k => /^data-[a-z0-9-]+$/.test(k) && String(gridAttrs[k] || '').trim() !== '').map(k => ` ${k}="${esc(String(gridAttrs[k]).trim())}"`).join('');
  const gridTag = withSetupBar ? `<swiffle-grid data-setup-bar${back} datak="${datak}"></swiffle-grid>` : `<swiffle-grid${back} datak="${datak}"></swiffle-grid>`;
  const barTags = withSetupBar ? '\n' + setupBarTags(jsDirUrl, cacheVersion) : '';
  if (mode === 'block') {
    return `${loaderTag}
<!-- This <swiffle-grid> tag can be repeated as many times as needed on the same page; the script above only runs once no matter how many times this snippet is pasted. -->
${gridTag}${barTags}`;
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
${gridTag}${barTags}
</body>
</html>`;
}