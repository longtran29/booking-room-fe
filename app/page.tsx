import { Suspense } from 'react';
import { Metadata } from 'next';
import { ProductCard } from '@/components/product/product-card';
import { CategoryNav } from '@/components/category/category-nav';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { getProducts, getCategories, getFeaturedProducts } from '@/lib/actions/product-actions';
import { Skeleton } from '@/components/ui/skeleton';

export const metadata: Metadata = {
  title: 'Premium Store - Your Destination for Quality Products',
  description: 'Discover our curated collection of premium products. Shop the latest trends with unbeatable quality and exceptional customer service.',
  keywords: 'premium products, online store, quality products, shopping, e-commerce',
  openGraph: {
    title: 'Premium Store - Your Destination for Quality Products',
    description: 'Discover our curated collection of premium products',
    type: 'website',
  },
};

interface HomePageProps {
  searchParams: Promise<{ category?: string; search?: string }>;
}

async function ProductGrid({ categorySlug, search }: { categorySlug?: string; search?: string }) {
  const products = await getProducts({ categorySlug, search });

  if (products.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500 text-lg">No products found</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          id={product.id}
          title={product.title}
          slug={product.slug}
          shortDescription={product.shortDescription}
          price={product.price || '0'}
          compareAtPrice={product.compareAtPrice}
          images={product.images as string[]}
          tags={product.tags as string[]}
          featured={product.featured || false}
          inStock={product.inStock || false}
        />
      ))}
    </div>
  );
}

function ProductGridSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {[...Array(8)].map((_, i) => (
        <div key={i} className="space-y-4">
          <Skeleton className="aspect-square rounded-lg" />
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ))}
    </div>
  );
}

export default async function Home({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const categories = await getCategories();
  const featuredProducts = await getFeaturedProducts(4);

  return (
    <>
      <Header />
      <CategoryNav categories={categories} />

      <main className="min-h-screen bg-gray-50">
        {/* Hero Section */}
        {!params.category && !params.search && (
          <section className="bg-gradient-to-r from-gray-900 to-gray-700 text-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
              <div className="max-w-3xl">
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
                  Discover Premium Quality
                </h1>
                <p className="text-xl md:text-2xl text-gray-300 mb-8">
                  Shop our curated collection of exceptional products designed for those who appreciate the finer things.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Featured Products */}
        {!params.category && !params.search && featuredProducts.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-gray-900">Featured Products</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  id={product.id}
                  title={product.title}
                  slug={product.slug}
                  shortDescription={product.shortDescription}
                  price={product.price || '0'}
                  compareAtPrice={product.compareAtPrice}
                  images={product.images as string[]}
                  tags={product.tags as string[]}
                  featured={product.featured || false}
                  inStock={product.inStock || false}
                />
              ))}
            </div>
          </section>
        )}

        {/* All Products */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-gray-900">
              {params.category ? 'Category Products' : params.search ? 'Search Results' : 'All Products'}
            </h2>
          </div>

          <Suspense fallback={<ProductGridSkeleton />}>
            <ProductGrid categorySlug={params.category} search={params.search} />
          </Suspense>
        </section>
      </main>

      <Footer />
    </>
  );
}
