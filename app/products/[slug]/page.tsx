import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { ProductCard } from '@/components/product/product-card';
import { getProductBySlug, getRelatedProducts } from '@/lib/actions/product-actions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ShoppingCart, Heart, Share2, CheckCircle2, XCircle } from 'lucide-react';
import { generateProductJsonLd, generateBreadcrumbJsonLd } from '@/lib/seo/generate-json-ld';

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: 'Product Not Found',
    };
  }

  return {
    title: product.metaTitle || `${product.title} - Premium Store`,
    description: product.metaDescription || product.shortDescription || product.description,
    keywords: product.metaKeywords || undefined,
    openGraph: {
      title: product.metaTitle || product.title,
      description: product.metaDescription || product.shortDescription || product.description,
      images: product.images && product.images.length > 0 ? [product.images[0]] : [],
      type: 'website',
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  // Get related products from the first category
  const firstCategory = product.categories && product.categories.length > 0 ? product.categories[0] : '';
  const relatedProducts = firstCategory ? await getRelatedProducts(firstCategory, product.id) : [];

  const discount = product.compareAtPrice
    ? Math.round(((Number(product.compareAtPrice) - Number(product.price)) / Number(product.compareAtPrice)) * 100)
    : 0;

  // Generate JSON-LD for SEO
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const productUrl = `${baseUrl}/products/${product.slug}`;

  const productJsonLd = generateProductJsonLd(
    {
      title: product.title,
      description: product.description,
      price: product.price || '0',
      compareAtPrice: product.compareAtPrice,
      images: product.images as string[],
      inStock: product.inStock || false,
      category: product.categories && product.categories.length > 0 ? { name: product.categories[0] } : undefined,
    },
    productUrl
  );

  const breadcrumbItems = [
    { name: 'Home', url: baseUrl },
    ...(product.categories && product.categories.length > 0 ? [{ name: product.categories[0], url: `${baseUrl}/?category=${product.categories[0]}` }] : []),
    { name: product.title, url: productUrl },
  ];

  const breadcrumbJsonLd = generateBreadcrumbJsonLd(breadcrumbItems);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Header />

      <main className="min-h-screen bg-white">
        {/* Breadcrumb */}
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <ol className="flex items-center space-x-2 text-sm text-gray-500">
            <li>
              <Link href="/" className="hover:text-gray-900">
                Home
              </Link>
            </li>
            <li>/</li>
            {product.categories && product.categories.length > 0 && (
              <>
                <li>
                  <Link href={`/?category=${product.categories[0]}`} className="hover:text-gray-900">
                    {product.categories[0]}
                  </Link>
                </li>
                <li>/</li>
              </>
            )}
            <li className="text-gray-900 font-medium">{product.title}</li>
          </ol>
        </nav>

        {/* Product Details */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Images */}
            <div className="space-y-4">
              {product.images && product.images.length > 0 ? (
                <>
                  <div className="relative aspect-square bg-gray-50 rounded-lg overflow-hidden">
                    <Image
                      src={product.images[0]}
                      alt={product.title}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-contain"
                    />
                  </div>
                  {product.images.length > 1 && (
                    <div className="grid grid-cols-4 gap-4">
                      {product.images.slice(1, 5).map((image, idx) => (
                        <div key={idx} className="relative aspect-square bg-gray-50 rounded-lg overflow-hidden">
                          <Image
                            src={image}
                            alt={`${product.title} - ${idx + 2}`}
                            fill
                            sizes="(max-width: 1024px) 25vw, 12.5vw"
                            className="object-contain"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
                  <span className="text-gray-400">No image available</span>
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="space-y-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  {product.featured && (
                    <Badge className="bg-yellow-500 hover:bg-yellow-600 text-white">Featured</Badge>
                  )}
                  {discount > 0 && (
                    <Badge className="bg-red-500 hover:bg-red-600 text-white">Save {discount}%</Badge>
                  )}
                </div>

                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
                  {product.title}
                </h1>

                {product.shortDescription && (
                  <p className="text-lg text-gray-600 mb-4">{product.shortDescription}</p>
                )}
              </div>

              {/* Price */}
              <div className="pb-6 border-b">
                {product.priceRange ? (
                  <div className="mb-2">
                    <span className="text-2xl font-bold text-gray-900">{product.priceRange}</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-4 mb-2">
                    <span className="text-4xl font-bold text-gray-900">
                      {Number(product.price).toLocaleString('vi-VN')}đ
                    </span>
                    {product.compareAtPrice && (
                      <span className="text-2xl text-gray-400 line-through">
                        {Number(product.compareAtPrice).toLocaleString('vi-VN')}đ
                      </span>
                    )}
                  </div>
                )}
                {product.sku && (
                  <p className="text-sm text-gray-500">SKU: {product.sku}</p>
                )}
                {product.soldCount && product.soldCount > 0 && (
                  <p className="text-sm text-gray-600 mt-1">
                    {product.soldCount} sold
                  </p>
                )}
              </div>

              {/* Variants */}
              {product.variants && product.variants.length > 0 && (
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900">Choose a plan:</h3>
                  <div className="space-y-3">
                    {product.variants.map((variant: any) => (
                      <div
                        key={variant.id}
                        className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-gray-300 cursor-pointer transition-colors"
                      >
                        <div>
                          <p className="font-medium text-gray-900">{variant.name}</p>
                          {variant.discount && (
                            <span className="inline-block mt-1 text-xs bg-red-100 text-red-600 px-2 py-1 rounded">
                              Save {variant.discount}
                            </span>
                          )}
                        </div>
                        <div className="text-right">
                          <div className="flex items-center gap-2">
                            {variant.salePrice && (
                              <span className="text-lg font-bold text-gray-900">
                                {Number(variant.salePrice).toLocaleString('vi-VN')}đ
                              </span>
                            )}
                            <span className={variant.salePrice ? 'text-sm text-gray-400 line-through' : 'text-lg font-bold text-gray-900'}>
                              {Number(variant.regularPrice).toLocaleString('vi-VN')}đ
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Stock Status */}
              <div className="flex items-center gap-2">
                {product.inStock ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                    <span className="text-green-600 font-medium">In Stock</span>
                    {product.stockQuantity && product.stockQuantity > 0 && (
                      <span className="text-gray-500">({product.stockQuantity} available)</span>
                    )}
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-red-600" />
                    <span className="text-red-600 font-medium">Out of Stock</span>
                  </>
                )}
              </div>

              {/* Actions */}
              <div className="space-y-4">
                <Button
                  size="lg"
                  className="w-full text-lg h-14"
                  disabled={!product.inStock}
                >
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  Add to Cart
                </Button>

                <div className="flex gap-3">
                  <Button variant="outline" size="lg" className="flex-1">
                    <Heart className="w-5 h-5 mr-2" />
                    Save
                  </Button>
                  <Button variant="outline" size="lg" className="flex-1">
                    <Share2 className="w-5 h-5 mr-2" />
                    Share
                  </Button>
                </div>
              </div>

              {/* Tags */}
              {product.tags && product.tags.length > 0 && (
                <div className="pt-6 border-t">
                  <h3 className="text-sm font-medium text-gray-900 mb-3">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {product.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-sm">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="mt-16 max-w-4xl">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Product Description</h2>
            <div
              className="prose prose-lg max-w-none text-gray-700"
              dangerouslySetInnerHTML={{ __html: product.description }}
            />
          </div>
        </section>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t">
            <h2 className="text-3xl font-bold text-gray-900 mb-8">You May Also Like</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((relatedProduct) => (
                <ProductCard
                  key={relatedProduct.id}
                  id={relatedProduct.id}
                  title={relatedProduct.title}
                  slug={relatedProduct.slug}
                  shortDescription={relatedProduct.shortDescription}
                  price={relatedProduct.price || '0'}
                  compareAtPrice={relatedProduct.compareAtPrice}
                  images={relatedProduct.images as string[]}
                  tags={relatedProduct.tags as string[]}
                  featured={relatedProduct.featured || false}
                  inStock={relatedProduct.inStock || false}
                />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </>
  );
}
