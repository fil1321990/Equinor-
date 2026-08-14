const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

const cacheScript = `    <!-- Cache Buster -->
    <script>
      (function() {
        var version = "v4_cache_clear";
        if (localStorage.getItem("app_cache_version") !== version) {
          var keepPrefix = "sb-";
          var keysToKeep = [];
          for (var i = 0; i < localStorage.length; i++) {
            var key = localStorage.key(i);
            if (key && key.indexOf(keepPrefix) === 0) {
              keysToKeep.push({ key: key, value: localStorage.getItem(key) });
            }
          }
          localStorage.clear();
          for (var j = 0; j < keysToKeep.length; j++) {
            localStorage.setItem(keysToKeep[j].key, keysToKeep[j].value);
          }
          sessionStorage.clear();
          localStorage.setItem("app_cache_version", version);
          window.location.reload(true);
        }
      })();
    </script>
`;

html = html.replace('<!-- Early inline polyfill for legacy mobile browsers before module load -->', cacheScript + '    <!-- Early inline polyfill for legacy mobile browsers before module load -->');
fs.writeFileSync('index.html', html);
