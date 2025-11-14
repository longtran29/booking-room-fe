import { db } from './index';
import { categories, products, productVariants } from './schema';
import { eq } from 'drizzle-orm';

interface ProductVariant {
  name: string;
  regular_price: string;
  sale_price: string;
  discount: string;
}

interface ProductData {
  url: string;
  title: string;
  short_description: string;
  full_description: string;
  variants: ProductVariant[];
  price_range: string;
  sold_count: string;
  sku: string;
  categories: string[];
  tags: string[];
  images: string[];
  thumbnails: string[];
}

function cleanPrice(priceStr: string): string {
  // Remove currency symbols and convert Vietnamese formatting to decimal
  return priceStr.replace(/[₫,\s]/g, '').replace(/\./g, '');
}

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function importProducts(productsData: ProductData[]) {
  const results = {
    success: 0,
    failed: 0,
    errors: [] as string[],
  };

  for (const productData of productsData) {
    try {
      // Ensure categories exist in the categories table (optional - for navigation)
      if (productData.categories && productData.categories.length > 0) {
        for (const categoryName of productData.categories) {
          const categorySlug = generateSlug(categoryName);

          const existingCategory = await db
            .select()
            .from(categories)
            .where(eq(categories.slug, categorySlug))
            .limit(1);

          if (existingCategory.length === 0) {
            await db
              .insert(categories)
              .values({
                name: categoryName,
                slug: categorySlug,
                description: `Products in ${categoryName}`,
              })
              .catch(() => {}); // Ignore if already exists
          }
        }
      }

      // Generate product slug
      const productSlug = generateSlug(productData.title);

      // Determine price (use first variant or calculate from variants)
      let price = '0';
      let compareAtPrice: string | null = null;

      if (productData.variants && productData.variants.length > 0) {
        const firstVariant = productData.variants[0];
        price = cleanPrice(firstVariant.sale_price || firstVariant.regular_price);
        if (firstVariant.sale_price && firstVariant.regular_price) {
          compareAtPrice = cleanPrice(firstVariant.regular_price);
        }
      }

      // Insert product
      const [insertedProduct] = await db
        .insert(products)
        .values({
          title: productData.title,
          slug: productSlug,
          url: productData.url,
          sku: productData.sku,
          description: productData.full_description,
          shortDescription: productData.short_description === 'N/A' ? null : productData.short_description,
          price,
          compareAtPrice,
          priceRange: productData.price_range || null,
          images: productData.images || [],
          thumbnails: productData.thumbnails || [],
          tags: productData.tags || [],
          categories: productData.categories || [],
          soldCount: parseInt(productData.sold_count || '0'),
          inStock: true,
          featured: false,
        })
        .returning({ id: products.id });

      // Insert variants
      if (productData.variants && productData.variants.length > 0) {
        for (const variant of productData.variants) {
          await db.insert(productVariants).values({
            productId: insertedProduct.id,
            name: variant.name === 'N/A' ? `Variant ${productData.variants.indexOf(variant) + 1}` : variant.name,
            regularPrice: cleanPrice(variant.regular_price),
            salePrice: variant.sale_price ? cleanPrice(variant.sale_price) : null,
            discount: variant.discount || null,
            inStock: true,
          });
        }
      }

      results.success++;
      console.log(`✓ Imported: ${productData.title}`);
    } catch (error) {
      results.failed++;
      const errorMsg = `Failed to import "${productData.title}": ${error}`;
      results.errors.push(errorMsg);
      console.error(`✗ ${errorMsg}`);
    }
  }

  return results;
}

// Helper function to import from JSON file
export async function importFromJsonFile(filePath: string) {
  const fs = require('fs');
  const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  return await importProducts(data);
}
