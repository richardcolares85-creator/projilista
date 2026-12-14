#!/usr/bin/env node
/*
 Restaura no Firestore um arquivo gerado por backup.html (Projilista).

 Uso:
   npm install firebase-admin
   export GOOGLE_APPLICATION_CREDENTIALS=/caminho/conta-de-servico.json
   node restaurar_backup_firestore.js projilista_backup_firestore_AAAAMMDD_HHMM.json --projeto ID_DO_PROJETO           (simulação: só mostra o que faria)
   node restaurar_backup_firestore.js projilista_backup_firestore_AAAAMMDD_HHMM.json --projeto ID_DO_PROJETO --aplicar (grava)

 Grava cada documento no mesmo caminho do backup, substituindo o documento inteiro se já existir.
 Não apaga documentos que existam no banco e não estejam no backup.
*/
const fs = require('fs');
const args = process.argv.slice(2);
const arq = args.find(a => !a.startsWith('--'));
const iP = args.indexOf('--projeto'), projeto = iP >= 0 ? args[iP + 1] : null;
const aplicar = args.includes('--aplicar');
if (!arq || !projeto) { console.error('Uso: node restaurar_backup_firestore.js <backup.json> --projeto <id> [--aplicar]'); process.exit(1); }

const { meta, dados } = JSON.parse(fs.readFileSync(arq, 'utf8'));
if (!dados || typeof dados !== 'object') { console.error('Arquivo sem a seção "dados".'); process.exit(1); }

let admin, db;
if (aplicar) {
  admin = require('firebase-admin');
  admin.initializeApp({ projectId: projeto });
  db = admin.firestore();
}
function des(v) {
  if (v === null || typeof v !== 'object') return v;
  if (Array.isArray(v)) return v.map(des);
  if (v.__tipo === 'timestamp') return new admin.firestore.Timestamp(v.s, v.ns);
  if (v.__tipo === 'geopoint') return new admin.firestore.GeoPoint(v.lat, v.lng);
  if (v.__tipo === 'ref') return db.doc(v.path);
  if (v.__tipo === 'bytes') return Buffer.from(v.b64, 'base64');
  const o = {}; for (const k in v) o[k] = des(v[k]); return o;
}

(async () => {
  const caminhos = Object.keys(dados);
  console.log(`Backup de ${meta && meta.gerado_em} (projeto de origem: ${meta && meta.projeto_firebase})`);
  console.log(`${caminhos.length} documentos → projeto ${projeto}${aplicar ? '' : ' (SIMULAÇÃO, nada será gravado)'}`);
  const porColecao = {};
  caminhos.forEach(c => { const col = c.split('/').slice(0, -1).join('/'); porColecao[col] = (porColecao[col] || 0) + 1; });
  Object.entries(porColecao).sort().forEach(([c, n]) => console.log(`  ${c}: ${n}`));
  if (!aplicar) { console.log('Para gravar, repita o comando com --aplicar.'); return; }
  let lote = db.batch(), n = 0, total = 0;
  for (const c of caminhos) {
    lote.set(db.doc(c), des(dados[c]));
    if (++n === 400) { await lote.commit(); total += n; console.log(`  ${total} gravados…`); lote = db.batch(); n = 0; }
  }
  if (n) { await lote.commit(); total += n; }
  console.log(`Concluído: ${total} documentos gravados.`);
})().catch(e => { console.error('Erro:', e.message || e); process.exit(1); });
