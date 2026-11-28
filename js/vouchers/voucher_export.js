// SD-14 Phase 2: image export. Takes voucher DATA and returns an IMAGE (Blob). It never reads or writes entitlement state, rooms or
// storage, so saving or sharing a voucher can never change whether it is redeemed. Phase 3 sharing (Web Share) will wrap this.
import { renderVoucher } from './voucher_render.js';
export async function exportVoucherBlob(data, { format = 'original', scale = 2, doc = globalThis.document, ...rest } = {}) {
  const canvas = doc.createElement('canvas');
  const result = await renderVoucher(canvas, data, { format, scale, doc, ...rest });
  if (!result.ok) throw new Error(`voucher render failed: ${result.errors.join('; ')}`);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('could not create the PNG'))), 'image/png');
  });
}
