const { createHash } = require('node:crypto');

const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const hex = (value, length) => typeof value === 'string' && new RegExp('^[a-f0-9]{' + length + '}$').test(value);

function validateManifest(manifest, reportedBuild, baseURL) {
  if (!manifest || manifest.schemaVersion !== 1 || typeof reportedBuild !== 'string' ||
      !reportedBuild.trim() || manifest.releaseId !== reportedBuild ||
      !hex(manifest.sourceCommit, 40) || !hex(manifest.packageSha256, 64)) {
    throw new Error('Invalid release manifest or reported build mismatch');
  }
  const target = new URL(baseURL);
  if (!['http:', 'https:'].includes(target.protocol) || target.username || target.password ||
      target.pathname !== '/' || target.search || target.hash || manifest.origin !== target.origin) {
    throw new Error('Release origin mismatch or invalid target');
  }
  if (!Array.isArray(manifest.assets) || !manifest.assets.length || manifest.assets.length > 20) {
    throw new Error('Manifest must contain 1–20 assets');
  }
  const seen = new Set();
  return manifest.assets.map(asset => {
    if (!asset || typeof asset.path !== 'string' || !/^\/[A-Za-z0-9_./-]+\.(css|js)$/.test(asset.path) ||
        asset.path.includes('//') || asset.path.split('/').some(p => p === '.' || p === '..') ||
        !hex(asset.sha256, 64) || seen.has(asset.path)) {
      throw new Error('Invalid or duplicate asset');
    }
    seen.add(asset.path);
    return { url: new URL(asset.path, target.origin).href, sha256: asset.sha256 };
  });
}

// Caller must authorise the target. No implicit URL, redirects or retries.
async function verifyRelease({ manifest, reportedBuild, baseURL, fetchAsset }) {
  const assets = validateManifest(manifest, reportedBuild, baseURL);
  if (typeof fetchAsset !== 'function') throw new Error('Explicit asset reader required');
  const verified = [];
  for (const asset of assets) {
    const bytes = await fetchAsset(asset.url);
    if (!Buffer.isBuffer(bytes) || sha256(bytes) !== asset.sha256) {
      throw new Error('Asset checksum mismatch: ' + asset.url);
    }
    verified.push({ url: asset.url, sha256: asset.sha256 });
  }
  return { releaseId: manifest.releaseId, sourceCommit: manifest.sourceCommit,
    packageSha256: manifest.packageSha256, verifiedAssets: verified,
    scope: 'Selected public asset bytes only; package and source identifiers are manifest claims' };
}
module.exports = { sha256, validateManifest, verifyRelease };
