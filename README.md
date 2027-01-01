# ND ICT HUB • Advanced

## පරිගණකයේ විවෘත කරන හැටි

1. ZIP එක extract කර `ndicthub-main` folder එක විවෘත කරන්න. Python 3.10 හෝ ඊට අලුත් version එකක් භාවිත කරන්න.
2. Windows සඳහා `start-server.bat` double-click කරන්න. macOS හෝ Linux සඳහා එම folder එකේ terminal එකක `python3 server.py` ක්‍රියාත්මක කරන්න. Server window එක විවෘතව තබන්න.
3. [ND ICT HUB](http://localhost:8080/) විවෘත කරන්න. [Teacher Admin](http://localhost:8080/admin) සඳහා මුල් project එකේ admin code එකම local server එකේ වැඩ කරයි. වෙනත් password එකක් යෙදීමට server එක ආරම්භ කිරීමට පෙර `ND_ADMIN_PASSWORD` environment variable එක සකසන්න.
4. අවසන් වූ පසු server window එකේ Ctrl+C ඔබන්න. Port එක දැනටමත් භාවිත වෙනවා නම් `python server.py 8081` ක්‍රියාත්මක කර URL එකේ 8080 වෙනුවට 8081 යොදන්න.

`index.html` පමණක් විවෘත කළ විට API, browser workers සහ 3D ක්‍රියා නොකරයි. Site එක ධාවනයට Node.js හෝ pip packages අවශ්‍ය නැහැ. Fonts, code editors හා 3D models ඇතුළත් කර ඇත. YouTube, Zoom හා වෙනත් බාහිර links සඳහා Internet අවශ්‍යයි.

## Teacher Admin

**Category** එකෙන් අදාළ අංශය තෝරන්න. **Submit** කළ පසු අලුතින් පිටුව විවෘත කරන හෝ refresh කරන සිසුන්ට වෙනස පෙනේ. පරිගණකය බෙදාගෙන භාවිත කරනවා නම් අවසානයේ **Sign out** කරන්න.

- **Question** තෝරා Grade, Topic, ප්‍රශ්නය හා විවිධ පිළිතුරු හතර ඇතුළත් කරන්න. නිවැරදි පිළිතුර ළඟ රවුම තෝරන්න. අවශ්‍ය නම් පැහැදිලි කිරීමක් ලියන්න. True / False ප්‍රශ්න ද එකතු කළ හැක.
- **Published** ලැයිස්තුවේ ප්‍රශ්න 138ක් ඇත. මුල් ගුරු ප්‍රශ්න 2, සත්‍ය / අසත්‍ය 4, 3D ප්‍රශ්න 6 සහ කලින් code එකෙන් නිර්මාණය කළ අභ්‍යාසවල වෙනස්කම් 126 එයට ඇතුළත් වේ. Search හෝ source filter භාවිත කර **Edit** හෝ **Delete** තෝරන්න. Delete කළ පසුව ඊළඟ quiz එකට එය තෝරාගන්නේ නැහැ.
- **Import / Export questions** හි **Export JSON** මඟින් පිටපතක් ගන්න. පරණ version එකේ browser එකට පමණක් සුරැකුණු අමතර ප්‍රශ්න ඇත්නම් එකම browser profile එකෙන් එකම domain හා port එකට පිවිස **Import previous local questions** තෝරන්න. වෙනත් domain එකකින් මාරු වන විට පරණ admin panel එකෙන් JSON export කර අලුත් එකේ **Merge JSON** තෝරන්න. එකම ප්‍රශ්න පාඨය ඇති පේළි නැවත එකතු නොවේ.
- **YouTube video** හි සම්පූර්ණ video link එක paste කර title, channel සහ thumbnail පරීක්ෂා කරන්න. YouTube වෙතින් විස්තර නොලැබුණොත් title එක අතින් ඇතුළත් කළ හැක. මුල් project එකේ YouTube මුල් පිටුවට පමණක් යන links සඳහා අදාළ video links ඔබේ පන්තිය අනුව යොදන්න.
- **Image post** මඟින් JPEG, PNG හෝ WebP එකක් සහ caption එකක් දෙන්න. Upload කිරීමට පෙර දිගු පැත්ත උපරිම pixels 1200 දක්වා අඩු කර JPEG ලෙස සුරකියි. පරිවර්තනය කළ පසු විශාල වැඩි පින්තූර සඳහා කුඩා ගොනුවක් තෝරන්න.
- **Lesson**, **Paper**, **Announcement** අංශවලට වෙන වෙනම forms ඇත. පාඩම්, PDF හා Zoom links සඳහා HTTPS භාවිත කරන්න.
- **Class code & Zoom** මඟින් Zoom link එක සහ ලියාපදිංචියට අවශ්‍ය code එක සකසන්න. මුලදී class code එක අක්‍රියයි. Code එක සක්‍රිය කළ පසු නව ලියාපදිංචියට එය අවශ්‍ය වන අතර Demo බොත්තම සැඟවේ.

### දත්ත හා ප්‍රවේශය

Local admin වෙනස්කම් හා images `nd-hub.sqlite3` ගොනුවේ සුරැකේ. Backup එකක් ගැනීමට server එක නවත්වා එම ගොනුව වෙනම තබන්න. එය හෝ රහස් අගයන් GitHub වෙත upload කරන්න එපා. ශිෂ්‍ය profile, ලකුණු, theme හා editor drafts එම browser එකේ පමණක් රැඳේ.

Admin අවසරය හා සියලුම ලිවීම් server එකෙන් පරීක්ෂා කරයි. Login session එක පැයකි. Browser Inspect කිරීම සම්පූර්ණයෙන් අවහිර කළ නොහැක. ඇතැම් shortcuts හා right-click සීමා කර තිබේ. පුහුණු ප්‍රශ්න, පිළිතුරු හා පන්තියට පළ කරන අන්තර්ගතය public වේ. Class code එකෙන් පාලනය වන්නේ ලියාපදිංචියයි. රහස් විභාග ප්‍රශ්න හෝ පුද්ගලික විස්තර පළ කිරීමෙන් වළකින්න.

## Vercel හරහා පළ කිරීම

1. `vercel.json`, `api/` සහ `public/` ඇති `ndicthub-main` folder එක project root ලෙස තෝරන්න. Framework එක **Other** ලෙස තබන්න. Build කළ assets දැනටමත් ඇතුළත්ය.
2. Upstash Redis database එකක් සකසා Vercel project එකේ **Settings → Environment Variables** යටතේ පහත අගයන් සකසන්න.

| නම | අගය |
| --- | --- |
| `ND_ADMIN_PASSWORD` | අවම වශයෙන් අක්ෂර 12ක අලුත්, වෙනත් තැනක භාවිත නොකරන password එකක් |
| `UPSTASH_REDIS_REST_URL` | Upstash database එකෙන් ලැබෙන HTTPS REST URL එක |
| `UPSTASH_REDIS_REST_TOKEN` | එම database එකට කියවීම සහ ලිවීම කළ හැකි REST token එක |

3. Deploy හෝ Redeploy කර site එකේ `/admin` වෙත යන්න. Test ප්‍රශ්නයක් එකතු කර වෙනත් browser එකකින් එය පෙනෙන දැයි බලන්න. පසුව එය මකා දමන්න. සිසුන්ට site එකේ මුල් URL එක දෙන්න.

Local database එක සහ online database එක වෙන වෙනම ක්‍රියා කරයි. අලුත් online database එක ආරම්භ වන්නේ `public/data/` හි ඇති අන්තර්ගතයෙනි. Preview deployments සඳහා වෙනම database එකක් හෝ වෙනස් `ND_NAMESPACE` අගයක් භාවිත කරන්න. API එක නැති static hosting වල ඇත්තේ මුල් දත්තවල preview එකකි. Admin changes සුරැකීමට API එක අවශ්‍ය වේ.

## පාඩම් හා පෙනුම

- **Coding Lab → Python** තුළ උදාහරණ 13ක් ඇත. `average.py` තෝරා **Run** කර 73, 84 හා 95 එකින් එක ඇතුළත් කළ විට `Mean = 84.00` ලැබේ. **Check**, **Run**, **Stop**, **Go to line**, **Open .py** සහ **Save .py** භාවිත කළ හැක. F9 හෝ Ctrl+Enter මඟින් ධාවනය කරන්න. Ctrl+S මඟින් ගොනුව download කරගන්න.
- Python ක්‍රියාත්මක වන්නේ browser එක තුළ MicroPython WebAssembly හරහාය. පාසල් console අභ්‍යාස සඳහා සකසා ඇත. සම්පූර්ණ desktop CPython, pip packages හා GUI පහසුකම් ඇතුළත් නැහැ. වැඩසටහනක් දිගටම ක්‍රියාත්මක වීම හෝ අධික output එකක් නිසා browser එක හිරවීම අඩු කිරීමට කාල හා ප්‍රතිදාන සීමා ඇත.
- **Quiz** එකේ පිළිතුරු හතරක පිළිවෙළවල් 24ම එක් වටයකදී එක බැගින් භාවිත වේ. Browser storage හි ඉතිරි පිළිවෙළවල් සුරැකේ. නිවැරදි පිළිතුරේ අලුත් ස්ථානයට ලකුණු ලැබේ.
- **3D PC Lab** හි සිංහල සහ English නම් අතර මාරු විය හැක. අඩු මතකයක් හඳුනාගත් විට කොටස්වල විස්තර මුලින් පෙන්වයි. **3D ආකෘතිය විවෘත කරන්න** මඟින් අවශ්‍ය විට model එක load කරන්න. WebGL හා device එකේ හැකියාව අනුව ප්‍රතිඵල වෙනස් වේ.
- ඉහළ හිරු හෝ සඳ බොත්තමෙන් Light / Dark මාරු කරන්න. ශ්‍රී ලංකා වේලාවෙන් දෙසැම්බර් 15–26 නත්තලටත්, දෙසැම්බර් 27 සිට ජනවාරි 7 දක්වා නව වසරටත්, අප්‍රේල් 10–16 සිංහල හා දෙමළ අලුත් අවුරුද්දටත් සුබපැතුම් හා සැරසිලි ස්වයංක්‍රීයව පෙන්වයි. දින වෙනස් කිරීමට `public/js/preferences.js` හි `seasonAt` බලන්න.


## Charm Pascal

**Coding Lab → Charm Pascal** තෝරන්න. ඔබේ Charm Pascal IDE එකේ ලියූ පාසල් මට්ටමේ Pascal console code එක paste කරන්න හෝ **Open .pas** මඟින් ගොනුව විවෘත කරන්න.

1. **Check** මඟින් කේතයේ වාක්‍ය රටාව පරීක්ෂා කරන්න. **Run Program**, **F9** හෝ **Ctrl+Enter** මඟින් ධාවනය කරන්න.
2. **Add two numbers** උදාහරණයට 15 සහ 25 එකින් එක ඇතුළත් කර Enter ඔබන්න. ප්‍රතිඵලය `Total = 40` වේ.
3. **Average · array input** සඳහා 73, 84 සහ 95 එකින් එක දෙන්න. ප්‍රතිඵලය `Mean = 84.00` වේ. එකම විධානයක අගයන් දෙකක් ඉල්ලන විට, උදාහරණයක් ලෙස `ReadLn(a,b)` සඳහා, `15 25` ලෙසද දිය හැක.
4. **Go to line** මඟින් වැරැද්ද ඇති පේළියට යන්න. **Stop** මඟින් ක්‍රියාත්මක වන වැඩසටහන හෝ input ඉල්ලීම නවත්වන්න.
5. **Save .pas** හෝ **Ctrl+S** මඟින් UTF-8 ගොනුවක් ලබාගන්න. ලියන code එක browser එකේ සුරැකේ. හවුලේ භාවිත කරන computer එකක ඔබේ code එක ඊළඟට එය භාවිත කරන කෙනාට පෙනෙන්න පුළුවන්.

### Compatibility

ND ICT HUB uses a classroom interpreter adapted from its Android 1.3.0 Pascal lab. Pascal source and input are processed in a local Web Worker. Modern browsers must permit workers from Blob URLs. The examples menu includes 12 programs, also available under `examples/pascal/`.

- Use `program`, `uses Crt`, `const`, `type`, `var`, `begin ... end.`, `Read`, `ReadLn`, `Write`, `WriteLn` and formats such as `value:0:2`.
- Try `if ... then ... else`, `case` with ranges, `for`, `downto`, `while`, `repeat ... until`, arrays, procedures, functions, `var` parameters, strings, integer division and common math functions.
- `ClrScr`, `GotoXY`, `ClrEol`, `TextColor`, `TextBackground` and `NormVideo` work in the text console. Colours apply to a whole line. `ReadKey` in an expression asks for a character. Standalone `ReadLn` and `ReadKey` pauses are skipped so the output stays on screen.
- This interpreter covers a subset of Pascal. It does not include the Windows IDE, a native compiler, graphics, files, arbitrary units or full compiler diagnostics. Check validates syntax only. Numeric range, floating-point formatting, strings and terminal behaviour can differ from a desktop compiler. Large programs are limited by steps, time, memory, recursion and output.

## Development and credits

To change the 3D renderer, edit `src/pclab.js`. The Sinhala labels and component guide are in `public/js/pc-data-si.js` and `public/data/components.json`. When changing the renderer or Tailwind classes, use Node.js and run `npm install` followed by `npm run build`. The compiled assets are included for normal use. Run `npm test` from the project root with Node.js and Python 3 available as `python3`. Tests use temporary storage.

The simulator retains the original PC Anatomy models and educational material. See `public/licenses/pc-anatomy-LICENSE.txt`. The system unit uses [Dream Computer Setup by Daniel Cardona](https://skfb.ly/6QW96) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Keep the attribution when redistributing. The local renderer, labels and explanatory material were adapted for this site. The CPU model is one mesh, so its internal concepts are explained with five expandable notes.

Sinhala terminology was checked against the Ministry of Education's e-thaksalawa [Grade 10 ICT chapter 2](https://e-thaksalawa.moe.gov.lk/lcms/pluginfile.php/98931/mod_folder/content/0/Chapter%202_V1.pdf?forcedownload=1) and [Grade 7 ICT chapter 3](https://e-thaksalawa.moe.gov.lk/lcms/pluginfile.php/25479/mod_resource/content/4/sg7_ict_chap3.pdf). Specialised parts also use descriptive Sinhala and the corresponding technical name or abbreviation.

See `public/licenses/` for third-party notices covering MicroPython, Three.js, Draco, Tailwind and the fonts.

