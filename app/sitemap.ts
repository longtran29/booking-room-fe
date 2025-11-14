import { MetadataRoute } from 'next';
import { db } from '@/lib/db';
import { products, categories } from '@/lib/db/schema';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  // Fetch all products
  const allProducts = await db.select({ slug: products.slug, updatedAt: products.updatedAt }).from(products);

  // Fetch all categories
  const allCategories = await db.select({ slug: categories.slug, updatedAt: categories.updatedAt }).from(categories);

  // Generate product URLs
  const productUrls = allProducts.map((product) => ({
    url: `${baseUrl}/products/${product.slug}`,
    lastModified: product.updatedAt,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  // Generate category URLs
  const categoryUrls = allCategories.map((category) => ({
    url: `${baseUrl}/?category=${category.slug}`,
    lastModified: category.updatedAt,
    changeFrequency: 'daily' as const,
    priority: 0.7,
  }));

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    ...categoryUrls,
    ...productUrls,
  ];
}
