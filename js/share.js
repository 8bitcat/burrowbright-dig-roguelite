// Delning: inbjudan med kompiskoden i texten och appens RIKTIGA App Store-länk (flerspel8.dela, aldrig en egen webbsida).
import { L } from './i18n.js';
import { APP_STORE_ID } from './config.js';

export async function shareInvite(code) {
  const msg = L(['Come and visit my workshop in Burrowbright! My friend code: {0}', 'Kom och hälsa på i min verkstad i Burrowbright! Min kompiskod: {0}'], code);
  try { const r = await window.flerspel8.dela({ id: APP_STORE_ID, text: msg, titel: 'Burrowbright' }); return r !== 'avbruten'; } catch { return false; }
}
