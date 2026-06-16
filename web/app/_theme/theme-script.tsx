export function ThemeScript() {
  const script = `
    (function() {
      var storageKey = 'saas-forge-theme';
      var root = document.documentElement;
      var stored = localStorage.getItem(storageKey);
      var mode = (
        stored === 'dark-pro' ||
        stored === 'light-pro' ||
        stored === 'system'
      ) ? stored : 'system';
      var resolved = mode === 'system'
        ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark-pro' : 'light-pro')
        : mode;
      root.dataset.theme = resolved;
      root.dataset.themeMode = mode;
    })();
  `;

  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
