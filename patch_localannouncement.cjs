const fs = require('fs');
let app = fs.readFileSync('src/App.tsx', 'utf8');

const target = `  const [localAnnouncement, setLocalAnnouncement] = useState(announcement || "");`;

const replacement = `  const [localAnnouncement, setLocalAnnouncement] = useState(announcement || "");
  useEffect(() => {
    if (announcement !== null && announcement !== undefined) {
      setLocalAnnouncement(announcement);
    }
  }, [announcement]);`;

if (app.includes(target)) {
  app = app.replace(target, replacement);
  fs.writeFileSync('src/App.tsx', app);
  console.log("Patched localAnnouncement");
} else {
  console.log("Target not found");
}
