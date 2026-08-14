const fs = require('fs');
let app = fs.readFileSync('src/App.tsx', 'utf8');

const target = `                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Enter announcement text... (leave empty to clear)"
                      className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#7B2FFF]"
                      value={localAnnouncement}
                      onChange={(e) => setLocalAnnouncement(e.target.value)}
                    />
                    <button 
                      onClick={() => { setAnnouncement(localAnnouncement || null); triggerVisualNotification("alert", "Notice", 'Announcement saved'); }}
                      className="bg-[#7B2FFF] text-white px-4 py-2 rounded-lg text-sm font-bold active:scale-95 transition-transform"
                    >
                      Save
                    </button>
                  </div>`;

const replacement = `                  <div className="flex flex-col gap-2">
                    <textarea 
                      placeholder="Enter announcement text... (leave empty to clear)"
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#7B2FFF] min-h-[100px]"
                      value={localAnnouncement}
                      onChange={(e) => setLocalAnnouncement(e.target.value)}
                    />
                    <button 
                      onClick={() => { setAnnouncement(localAnnouncement || null); triggerVisualNotification("alert", "Notice", 'Announcement saved'); }}
                      className="bg-[#7B2FFF] text-white px-4 py-3 rounded-lg text-sm font-bold active:scale-95 transition-transform w-full mt-2"
                    >
                      Save Announcement
                    </button>
                  </div>`;

if (app.includes(target)) {
  app = app.replace(target, replacement);
  fs.writeFileSync('src/App.tsx', app);
  console.log("Patched textarea");
} else {
  console.log("Target not found");
}
