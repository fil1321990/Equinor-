const CACHE_VERSION = 'v3';
const currentVersion = localStorage.getItem('app_cache_version');
if (currentVersion !== CACHE_VERSION) {
    for (const key in localStorage) {
        if (!key.startsWith('sb-')) {
            localStorage.removeItem(key);
        }
    }
    sessionStorage.clear();
    localStorage.setItem('app_cache_version', CACHE_VERSION);
    window.location.reload();
}
