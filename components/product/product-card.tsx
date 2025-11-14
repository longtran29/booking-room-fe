import Image from 'next/image';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';

interface ProductCardProps {
  id: number;
  title: string;
  slug: string;
  shortDescription?: string | null;
  price: string;
  compareAtPrice?: string | null;
  images: string[];
  tags?: string[];
  featured?: boolean;
  inStock?: boolean;
}

export function ProductCard({
  title,
  slug,
  shortDescription,
  price,
  compareAtPrice,
  images,
  tags,
  featured,
  inStock,
}: ProductCardProps) {
  const discount = compareAtPrice
    ? Math.round(((Number(compareAtPrice) - Number(price)) / Number(compareAtPrice)) * 100)
    : 0;

  return (
    <Link href={`/products/${slug}`} className="group">
      <article className="relative bg-white rounded-lg overflow-hidden border border-gray-200 hover:border-gray-300 transition-all duration-300 hover:shadow-lg">
        {/* Image Container */}
        <div className="relative aspect-square bg-gray-50 overflow-hidden">
          {images && images.length > 0 ? (
            <Image
              src={images[0]}
              alt={title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-100">
              <span className="text-gray-400 text-sm">No image</span>
            </div>
          )}

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            {featured && (
              <Badge className="bg-yellow-500 hover:bg-yellow-600 text-white font-medium">
                Featured
              </Badge>
            )}
            {discount > 0 && (
              <Badge className="bg-red-500 hover:bg-red-600 text-white font-medium">
                -{discount}%
              </Badge>
            )}
            {!inStock && (
              <Badge variant="secondary" className="bg-gray-500 hover:bg-gray-600 text-white">
                Out of Stock
              </Badge>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-2">
          <h3 className="font-semibold text-gray-900 line-clamp-2 group-hover:text-blue-600 transition-colors">
            {title}
          </h3>

          {shortDescription && (
            <p className="text-sm text-gray-600 line-clamp-2">
              {shortDescription}
            </p>
          )}

          {/* Price */}
          <div className="flex items-center gap-2 pt-1">
            <span className="text-xl font-bold text-gray-900">
              {Number(price).toLocaleString('vi-VN')}đ
            </span>
            {compareAtPrice && (
              <span className="text-sm text-gray-400 line-through">
                {Number(compareAtPrice).toLocaleString('vi-VN')}đ
              </span>
            )}
          </div>

          {/* Tags */}
          {tags && tags.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-2">
              {tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </article>
    </Link>
  );
}
