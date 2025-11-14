'use server';

import { db } from '@/lib/db';
import { products, categories, productVariants } from '@/lib/db/schema';
import { eq, desc, and, sql } from 'drizzle-orm';

export async function getProducts(params?: {
  categorySlug?: string;
  featured?: boolean;
  search?: string;
  limit?: number;
  offset?: number;
}) {
  try {
    const conditions = [];

    if (params?.categorySlug) {
      conditions.push(
        sql`${products.categories}::jsonb @> ${JSON.stringify([params.categorySlug])}`
      );
    }

    if (params?.featured !== undefined) {
      conditions.push(eq(products.featured, params.featured));
    }

    if (params?.search) {
      conditions.push(
        sql`${products.title} ILIKE ${`%${params.search}%`} OR ${products.description} ILIKE ${`%${params.search}%`}`
      );
    }

    let query = db
      .select({
        id: products.id,
        title: products.title,
        slug: products.slug,
        description: products.description,
        shortDescription: products.shortDescription,
        price: products.price,
        compareAtPrice: products.compareAtPrice,
        images: products.images,
        tags: products.tags,
        categories: products.categories,
        featured: products.featured,
        inStock: products.inStock,
        stockQuantity: products.stockQuantity,
        soldCount: products.soldCount,
        metaTitle: products.metaTitle,
        metaDescription: products.metaDescription,
      })
      .from(products)
      .orderBy(desc(products.createdAt))
      .$dynamic();

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    if (params?.limit) {
      query = query.limit(params.limit);
    }

    if (params?.offset) {
      query = query.offset(params.offset);
    }

    const result = await query;
    return result;
  } catch (error) {
    console.error('Error fetching products:', error);
    return [];
  }
}

export async function getProductBySlug(slug: string) {
  try {
    const result = await db
      .select({
        id: products.id,
        title: products.title,
        slug: products.slug,
        url: products.url,
        sku: products.sku,
        description: products.description,
        shortDescription: products.shortDescription,
        price: products.price,
        compareAtPrice: products.compareAtPrice,
        priceRange: products.priceRange,
        images: products.images,
        thumbnails: products.thumbnails,
        tags: products.tags,
        categories: products.categories,
        featured: products.featured,
        inStock: products.inStock,
        stockQuantity: products.stockQuantity,
        soldCount: products.soldCount,
        metaTitle: products.metaTitle,
        metaDescription: products.metaDescription,
        metaKeywords: products.metaKeywords,
        createdAt: products.createdAt,
      })
      .from(products)
      .where(eq(products.slug, slug))
      .limit(1);

    if (!result[0]) return null;

    // Fetch variants for this product
    const variants = await db
      .select()
      .from(productVariants)
      .where(eq(productVariants.productId, result[0].id));

    return {
      ...result[0],
      variants,
    };
  } catch (error) {
    console.error('Error fetching product:', error);
    return null;
  }
}

export async function getProductVariants(productId: number) {
  try {
    const variants = await db
      .select()
      .from(productVariants)
      .where(eq(productVariants.productId, productId))
      .orderBy(productVariants.id);

    return variants;
  } catch (error) {
    console.error('Error fetching variants:', error);
    return [];
  }
}

export async function getCategories() {
  try {
    const result = await db
      .select({
        id: categories.id,
        name: categories.name,
        slug: categories.slug,
        description: categories.description,
        image: categories.image,
      })
      .from(categories)
      .orderBy(categories.name);

    return result;
  } catch (error) {
    console.error('Error fetching categories:', error);
    return [];
  }
}

export async function getFeaturedProducts(limit: number = 8) {
  return getProducts({ featured: true, limit });
}

export async function getRelatedProducts(categoryName: string, currentProductId: number, limit: number = 4) {
  try {
    const result = await db
      .select({
        id: products.id,
        title: products.title,
        slug: products.slug,
        shortDescription: products.shortDescription,
        price: products.price,
        compareAtPrice: products.compareAtPrice,
        images: products.images,
        tags: products.tags,
        categories: products.categories,
        featured: products.featured,
        inStock: products.inStock,
      })
      .from(products)
      .where(
        and(
          sql`${products.categories}::jsonb @> ${JSON.stringify([categoryName])}`,
          sql`${products.id} != ${currentProductId}`
        )
      )
      .limit(limit)
      .orderBy(desc(products.createdAt));

    return result;
  } catch (error) {
    console.error('Error fetching related products:', error);
    return [];
  }
}
