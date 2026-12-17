# ND ICT HUB – Glass UI + 3D PC Lab

## Run කරන හැටි
3D models (`models/*.glb`) browser එකට load වෙන්නේ web server එකක් හරහා පමණයි. `index.html` double-click (file://) කළොත් 3D load වෙන්නේ නැහැ.

- Windows: `start-server.bat` double-click
- Mac/Linux: `./start-server.sh`
- ඊට පස්සේ browser එකේ http://localhost:8080 open කරන්න.
- Online දාන්න: මුළු folder එකම Netlify / Cloudflare Pages / GitHub Pages වලට upload කරන්න.

Internet ඕනේ (Tailwind, Google Fonts, Three.js CDN).

## Files
- `index.html` – main site (patched)
- `css/theme.css` – glass theme, page transitions, 3D lab styles
- `js/pclab.js` – 3D System Unit Explorer / Data Flow / Assembly (Three.js)
- `js/pc-data.js` – component data (English, from PC Anatomy)
- `js/pc-data-si.js` – සිංහල පරිවර්තන (pc-data.js හි `id` වලට ගැළපෙන ලෙස). අලුත් දෙයක් වෙනස් කරන්න ඕන නම් මෙතන edit කරන්න.
- `models/` – GLB models

## Credits
3D models and component data come from the open-source PC Anatomy project (see `licenses/`).
System unit model: "Dream Computer Setup" by Daniel Cardona, CC BY 4.0 (https://skfb.ly/6QW96). Keep the credit lines shown in the lab.

## භාෂාව (Language)
3D Lab එකේ ඉහළ ඇති 🌐 **සිංහල / English** බොත්තම් වලින් භාෂාව මාරු කළ හැක. Parts විස්තර, specs, එකලස් කිරීමේ පියවර, Data Flow සහ Quiz සියල්ලම භාෂා දෙකෙන්ම පෙන්වයි. තේරූ භාෂාව browser එකේ save වේ (header එකේ `සිං / EN` බොත්තමත් එකම setting එක පාලනය කරයි).

## Error pages (404, 500 ...)
Root folder එකේ `400/401/403/404/408/429/500/502/503/504.html` සහ `offline.html` තියෙනවා. සියල්ලම self-contained (CSS/JS inline), සිංහල/English, animated.
- Netlify / Cloudflare Pages / GitHub Pages: `404.html` ස්වයංක්‍රීයව භාවිත වේ.
- Apache: `.htaccess` එකේ `ErrorDocument` දමා ඇත. Local: `server.py` (start-server scripts) හරහා.
- Nginx: `error_page 404 /404.html;` වගේ එකතු කරන්න. 5xx/429 pages වලට ඔබේ server config එකෙන් map කරන්න.
- වෙනස් කරන්න: `tools/build_errors.py` (texts, animations), `tools/error.css`, `tools/error.js` edit කර `python3 tools/build_errors.py` run කරන්න.
- Pages වල link/asset paths `/` (site root) මත රඳා පවතී. Domain root එකේ host කරන්න (sub-folder එකක නම් `href="/"` වෙනස් කරන්න).
- Offline page එක PWA/service worker එකකින් cache කළොත් පමණක් offline වේලාවේ පෙනේ.
