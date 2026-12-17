#!/usr/bin/env node
/**
 * Sync public/data/corpus-20-issues.json against the verified 20-issue audit CSV.
 * Preserves full paragraphs, curated #195 photos, PDF/Calaméo links, pageRef, and slugs,
 * while reconciling geographic scope, communes, delegations, coordinates, dates, and titles.
 */

import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const ROOT = path.resolve(import.meta.dirname, '..');
const DEFAULT_CSV = '/Users/ayymer/.t3/briefs/carte-v3/audit-20-numeros-communes.csv';
const CSV_PATH = process.argv[2] || DEFAULT_CSV;
const CORPUS_PATH = path.join(ROOT, 'public/data/corpus-20-issues.json');
const COMMUNES_GEO_PATH = path.join(ROOT, 'src/data/communes44Geo.ts');

const DELEGATION_LABEL_TO_ID = {
  Nantes: 'nantes',
  Châteaubriant: 'chateaubriant',
  'Pays de Châteaubriant': 'chateaubriant',
  'Saint-Nazaire': 'saint-nazaire',
  "Pays d'Ancenis": 'ancenis',
  'Pays d’Ancenis': 'ancenis',
  Ancenis: 'ancenis',
  'Pays de Retz': 'pays-de-retz',
  Vignoble: 'vignoble',
};

const SCOPE_LABEL_TO_ID = {
  'Commune unique': 'commune-unique',
  'Multi-communes': 'multi-communes',
  'Délégation / Territoire': 'delegation',
  'Départemental (Tout le 44)': 'departemental',
};

function parseCsv(text) {
  const clean = text.replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"' && clean[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      // ignore CR
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  const headers = rows[0];
  return rows
    .slice(1)
    .filter((r) => r.length === headers.length)
    .map((r) => Object.fromEntries(headers.map((h, idx) => [h, r[idx]])));
}

function loadCommunes44() {
  const source = fs.readFileSync(COMMUNES_GEO_PATH, 'utf8');
  const match = source.match(/export const COMMUNES_44: CommuneGeo\[\] = (\[[\s\S]*\]);/);
  assert.ok(match, 'Could not parse COMMUNES_44 from src/data/communes44Geo.ts');
  return JSON.parse(match[1]);
}

function main() {
  const csvRows = parseCsv(fs.readFileSync(CSV_PATH, 'utf8'));
  const corpus = JSON.parse(fs.readFileSync(CORPUS_PATH, 'utf8'));
  const communes44 = loadCommunes44();

  assert.equal(communes44.length, 207, 'Expected 207 communes in COMMUNES_44');
  assert.equal(csvRows.length, 1153, 'Expected 1,153 rows in audit CSV');
  assert.equal(corpus.length, 1153, 'Expected 1,153 articles in corpus JSON');

  const communeByName = new Map(communes44.map((c) => [c.name, c]));
  const communeByCode = new Map(communes44.map((c) => [c.code, c]));

  let changedScopeCount = 0;
  let updatedTitlesCount = 0;

  const synced = corpus.map((article, index) => {
    const row = csvRows[index];
    const csvIssue = Number.parseInt(row['Numéro'].replace('#', ''), 10);
    assert.equal(
      csvIssue,
      article.issueNumber,
      `Issue mismatch at row ${index}: CSV #${csvIssue} vs corpus #${article.issueNumber}`
    );

    const geoScopeLabel = row['Portée géographique'].trim();
    const geoScope = SCOPE_LABEL_TO_ID[geoScopeLabel];
    assert.ok(geoScope, `Unknown Portée géographique at row ${index}: "${geoScopeLabel}"`);

    if (article.geoScope !== geoScope) {
      changedScopeCount += 1;
    }

    const csvTitle = row['Titre'].trim();
    if (csvTitle && csvTitle !== article.title) {
      updatedTitlesCount += 1;
    }

    const rawDelegationLabels = (row['Délégation(s)'] || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const delegationIds = [];
    const delegationLabels = [];
    for (const label of rawDelegationLabels) {
      const id = DELEGATION_LABEL_TO_ID[label];
      assert.ok(id, `Unknown delegation label at row ${index}: "${label}"`);
      if (!delegationIds.includes(id)) {
        delegationIds.push(id);
        delegationLabels.push(label);
      }
    }

    let communes = [];
    let communeCodes = [];
    let primaryCommune = 'Tout le 44';
    let primaryCommuneCode = '';
    let isMultiCommune = false;
    let coordinates = null;

    if (geoScope === 'commune-unique' || geoScope === 'multi-communes') {
      const citedNames = (row['Communes citées'] || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const matched = citedNames.map((name) => {
        const found = communeByName.get(name);
        assert.ok(found, `Unknown commune "${name}" at row ${index} (#${csvIssue} ${csvTitle})`);
        return found;
      });

      const primaryCodeCsv = (row['Code INSEE'] || '').trim();
      const primaryNameCsv = (row['Commune principale'] || '').trim();
      const primaryObj =
        (primaryCodeCsv ? communeByCode.get(primaryCodeCsv) : null) ||
        (primaryNameCsv ? communeByName.get(primaryNameCsv) : null) ||
        matched[0];

      assert.ok(primaryObj, `Missing primary commune at row ${index} (#${csvIssue} ${csvTitle})`);

      // Ensure primary commune is included and deduplicate while preserving order
      const ordered = [primaryObj, ...matched.filter((c) => c.code !== primaryObj.code)];
      communes = ordered.map((c) => c.name);
      communeCodes = ordered.map((c) => c.code);
      primaryCommune = primaryObj.name;
      primaryCommuneCode = primaryObj.code;
      isMultiCommune = geoScope === 'multi-communes';
      coordinates = { lon: primaryObj.lon, lat: primaryObj.lat };

      if (delegationIds.length === 0) {
        delegationIds.push(primaryObj.delegationId);
      }
    } else if (geoScope === 'delegation') {
      primaryCommune = delegationLabels[0] || 'Délégation';
      primaryCommuneCode = '';
      isMultiCommune = false;
      coordinates = null;
    } else {
      primaryCommune = 'Tout le 44';
      primaryCommuneCode = '';
      isMultiCommune = false;
      coordinates = null;
    }

    return {
      ...article,
      publishedDate: row['Parution'].trim() || article.publishedDate,
      rubrique: row['Rubrique'].trim() || article.rubrique,
      title: csvTitle || article.title,
      geoScope,
      geoScopeLabel,
      communeCodes,
      communes,
      primaryCommuneCode,
      primaryCommune,
      isMultiCommune,
      delegationId: delegationIds[0] ?? null,
      delegationIds,
      delegationLabels,
      coordinates,
    };
  });

  // Assert exact verified counts
  const counts = {
    total: synced.length,
    'commune-unique': synced.filter((a) => a.geoScope === 'commune-unique').length,
    'multi-communes': synced.filter((a) => a.geoScope === 'multi-communes').length,
    delegation: synced.filter((a) => a.geoScope === 'delegation').length,
    departemental: synced.filter((a) => a.geoScope === 'departemental').length,
  };
  const localized = counts['commune-unique'] + counts['multi-communes'];

  const coveredCodes = new Set();
  for (const a of synced) {
    for (const code of a.communeCodes) {
      coveredCodes.add(code);
    }
    if (a.geoScope === 'commune-unique' || a.geoScope === 'multi-communes') {
      assert.ok(a.coordinates, `Missing coordinates for localized article ${a.id}`);
      assert.ok(a.communeCodes.includes(a.primaryCommuneCode), `Primary code missing in communeCodes for ${a.id}`);
    }
  }
  const uncovered = communes44.filter((c) => !coveredCodes.has(c.code));
  const uncoveredPop = uncovered.reduce((sum, c) => sum + c.population, 0);

  assert.equal(counts.total, 1153, 'Total articles must be 1,153');
  assert.equal(counts['commune-unique'], 472, 'commune-unique must be 472');
  assert.equal(counts['multi-communes'], 313, 'multi-communes must be 313');
  assert.equal(localized, 785, 'localized total must be 785');
  assert.equal(counts.delegation, 22, 'delegation must be 22');
  assert.equal(counts.departemental, 346, 'departemental must be 346');
  assert.equal(coveredCodes.size, 179, 'covered communes must be 179');
  assert.equal(uncovered.length, 28, 'uncovered communes must be 28');
  assert.equal(uncoveredPop, 68905, 'uncovered population must be 68,905');
  assert.ok(uncovered.some((c) => c.name === 'La Marne'), 'La Marne must be in uncovered communes');
  assert.ok(
    coveredCodes.has(communeByName.get('Sainte-Anne-sur-Brivet').code),
    'Sainte-Anne-sur-Brivet must be covered'
  );

  // Verify curated photos and slugs preserved
  const curatedCount = synced.filter((a) => a.isCuratedPhoto).length;
  assert.equal(curatedCount, 17, 'All 17 curated #195 photos must be preserved');
  const uniqueSlugs = new Set(synced.map((a) => a.slug));
  assert.equal(uniqueSlugs.size, 1153, 'All 1,153 article slugs must remain unique');

  fs.writeFileSync(CORPUS_PATH, `${JSON.stringify(synced, null, 2)}\n`, 'utf8');

  console.log('✅ Corpus synced & verified against audit CSV:');
  console.log(`   Total articles      : ${counts.total}`);
  console.log(`   commune-unique      : ${counts['commune-unique']}`);
  console.log(`   multi-communes      : ${counts['multi-communes']} (localized = ${localized}, ${((localized / counts.total) * 100).toFixed(1)}%)`);
  console.log(`   delegation          : ${counts.delegation} (${((counts.delegation / counts.total) * 100).toFixed(1)}%)`);
  console.log(`   departemental       : ${counts.departemental} (${((counts.departemental / counts.total) * 100).toFixed(1)}%)`);
  console.log(`   Communes covered    : ${coveredCodes.size} / ${communes44.length} (${((coveredCodes.size / communes44.length) * 100).toFixed(1)}%)`);
  console.log(`   Communes uncovered  : ${uncovered.length} (${uncoveredPop.toLocaleString('fr-FR')} hab.)`);
  console.log(`   Scope updates       : ${changedScopeCount}, Title cleanups: ${updatedTitlesCount}, Curated photos: ${curatedCount}`);
}

main();
