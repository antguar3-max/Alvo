import { prepareZXingModule, readBarcodes, type ReaderOptions } from 'zxing-wasm/reader';
import wasmUrl from 'zxing-wasm/reader/zxing_reader.wasm?url';
import { parseBarcode } from '@/domain/barcode';

// iPhones have no dependable barcode reader for web apps, so the app brings its own.
// By default the library downloads this file from another site. Use our copy, which works offline.
prepareZXingModule({ overrides: { locateFile: () => wasmUrl } });

const OPTIONS: ReaderOptions = {
  formats: ['EAN13', 'EAN8', 'UPCA', 'UPCE'],
  tryHarder: true,
  maxNumberOfSymbols: 1,
};

/** The product barcode in a picture, if there is one. */
export async function readCode(image: ImageData | Blob): Promise<string | null> {
  const [result] = await readBarcodes(image, OPTIONS);
  return result?.isValid ? parseBarcode(result.text) : null;
}
