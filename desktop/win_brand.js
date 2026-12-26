// Puts the game's icon and name inside the Windows .exe. Run by build_desktop.py.
import * as ResEdit from 'npm:resedit@3.1.1';
const [exe, ico, version] = Deno.args, v = version.split('.').map(Number);
const pe = ResEdit.NtExecutable.from(Deno.readFileSync(exe), { ignoreCert: true }), res = ResEdit.NtExecutableResource.from(pe);
const icons = ResEdit.Data.IconFile.from(Deno.readFileSync(ico)).icons.map(i => i.data);
for (const g of ResEdit.Resource.IconGroupEntry.fromEntries(res.entries)) ResEdit.Resource.IconGroupEntry.replaceIconsForResource(res.entries, g.id, g.lang, icons);
const info = ResEdit.Resource.VersionInfo.fromEntries(res.entries)[0], lang = info.getAllLanguagesForStringValues()[0];
info.setFileVersion(v[0], v[1], v[2], 0, lang.lang); info.setProductVersion(v[0], v[1], v[2], 0, lang.lang);
info.setStringValues(lang, { ProductName: 'Heist the Halls', FileDescription: 'Heist the Halls', InternalName: 'Heist the Halls', OriginalFilename: 'Heist the Halls.exe', CompanyName: 'Heist the Halls', LegalCopyright: 'Copyright 2026' });
info.outputToResourceEntries(res.entries); res.outputResource(pe);
Deno.writeFileSync(exe, new Uint8Array(pe.generate()));
