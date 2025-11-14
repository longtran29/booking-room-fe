import { importFromJsonFile } from '../lib/db/import-products';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env' });

async function main() {
  const filePath = process.argv[2];

  if (!filePath) {
    console.error('Usage: npx tsx scripts/import-data.ts <path-to-json-file>');
    process.exit(1);
  }

  console.log(`Starting import from: ${filePath}\n`);

  const results = await importFromJsonFile(filePath);

  console.log('\n=== Import Results ===');
  console.log(`✓ Success: ${results.success}`);
  console.log(`✗ Failed: ${results.failed}`);

  if (results.errors.length > 0) {
    console.log('\nErrors:');
    results.errors.forEach((error) => console.log(`  - ${error}`));
  }

  process.exit(0);
}

main().catch((error) => {
  console.error('Import failed:', error);
  process.exit(1);
});
