// SD-14 follow-up: pure bulk voucher data and dependency-free ZIP primitives.
// This module does not know about rooms, redemption, storage or the server. The caller supplies the already RLS-filtered
// discovered states and the rendered PNG bytes. ZIP entries use the store method so the output needs no runtime dependency.
import { buildVoucherData } from './preview_data.js';

export const BULK_FORMATS = Object.freeze(['original', 'story', 'feed']);
const SAFE_FORMATS = new Set(BULK_FORMATS);
const ZIP_EPOCH = Object.freeze({ time: 0, date: 33 }); // 00:00, 1 January 1980 in DOS format.

export function normaliseBulkFormat(format) {
  return SAFE_FORMATS.has(format) ? format : 'original';
}

const safeFilePart = (value) => String(value).replace(/[^a-z0-9_-]/gi, '');
export const voucherPngName = (artifactId, format) => `elysium-${safeFilePart(artifactId)}-${normaliseBulkFormat(format)}.png`;
export const bulkZipName = (format) => `elysium-treasure-vouchers-${normaliseBulkFormat(format)}.zip`;

/**
 * Convert discovered collection states into the whitelisted data accepted by the existing voucher renderer.
 * Undiscovered slots and the partner's entitlement are deliberately excluded. The input is never mutated.
 */
export function buildBulkVoucherData(states = [], { now = null } = {}) {
  if (!Array.isArray(states)) return Object.freeze([]);
  return Object.freeze(states.filter((state) => state?.discovered && state.rewardId).map((state) => Object.freeze({
    artifactId: state.id,
    artifactName: state.name,
    rewardId: state.rewardId,
    status: state.mine?.status ?? 'available',
    discoveredAt: state.discoveredAt ?? null,
    now,
    data: buildVoucherData({
      artifactId: state.id,
      rewardId: state.rewardId,
      status: state.mine?.status ?? 'available',
      discoveredAt: state.discoveredAt ?? null,
      now,
    }),
  })));
}

function bytesOf(value) {
  if (value instanceof Uint8Array) return value;
  if (value instanceof ArrayBuffer) return new Uint8Array(value);
  if (ArrayBuffer.isView(value)) return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
  throw new TypeError('ZIP entry data must be bytes');
}
function u16(value) { return Uint8Array.from([value & 255, (value >>> 8) & 255]); }
function u32(value) { return Uint8Array.from([value & 255, (value >>> 8) & 255, (value >>> 16) & 255, (value >>> 24) & 255]); }
function join(parts) {
  const size = parts.reduce((n, part) => n + part.length, 0);
  const out = new Uint8Array(size);
  let at = 0;
  for (const part of parts) { out.set(part, at); at += part.length; }
  return out;
}
function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function localHeader(nameBytes, bytes) {
  return join([
    u32(0x04034b50), u16(20), u16(0x800), u16(0), u16(ZIP_EPOCH.time), u16(ZIP_EPOCH.date),
    u32(crc32(bytes)), u32(bytes.length), u32(bytes.length), u16(nameBytes.length), u16(0), nameBytes,
  ]);
}

/** Build a deterministic, uncompressed ZIP archive from { name, data } entries. */
export function zipBytes(entries = []) {
  if (!Array.isArray(entries)) throw new TypeError('ZIP entries must be an array');
  const encoder = new TextEncoder();
  const names = new Set();
  const local = [];
  const central = [];
  let offset = 0;
  for (const entry of entries) {
    const name = String(entry?.name ?? '');
    if (!name || name.includes('/') || name.includes('\\') || name === '.' || name === '..') throw new RangeError('unsafe ZIP entry name');
    if (names.has(name)) throw new RangeError(`duplicate ZIP entry: ${name}`);
    names.add(name);
    const nameBytes = encoder.encode(name);
    const data = bytesOf(entry.data);
    const localHeaderBytes = localHeader(nameBytes, data);
    local.push(localHeaderBytes, data);
    // Central directory headers have two extra version/attribute fields.
    const fixed = join([
      u32(0x02014b50), u16(20), u16(20), u16(0x800), u16(0), u16(ZIP_EPOCH.time), u16(ZIP_EPOCH.date),
      u32(crc32(data)), u32(data.length), u32(data.length), u16(nameBytes.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(offset),
    ]);
    central.push(fixed, nameBytes);
    offset += localHeaderBytes.length + data.length;
  }
  const body = join(local);
  const directory = join(central);
  const end = join([u32(0x06054b50), u16(0), u16(0), u16(entries.length), u16(entries.length), u32(directory.length), u32(body.length), u16(0)]);
  return join([body, directory, end]);
}

export function zipBlob(entries = []) {
  return new Blob([zipBytes(entries)], { type: 'application/zip' });
}
