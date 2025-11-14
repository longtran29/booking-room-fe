'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { cn } from '@/lib/utils';

interface Category {
  id: number;
  name: string;
  slug: string;
}

interface CategoryNavProps {
  categories: Category[];
}

export function CategoryNav({ categories }: CategoryNavProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get('category');

  return (
    <nav className="border-b border-gray-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center space-x-8 overflow-x-auto py-4 scrollbar-hide">
          <Link
            href="/"
            className={cn(
              'whitespace-nowrap text-sm font-medium transition-colors hover:text-gray-900',
              !activeCategory
                ? 'text-gray-900 border-b-2 border-gray-900 pb-1'
                : 'text-gray-600'
            )}
          >
            All Products
          </Link>

          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/?category=${category.slug}`}
              className={cn(
                'whitespace-nowrap text-sm font-medium transition-colors hover:text-gray-900',
                activeCategory === category.slug
                  ? 'text-gray-900 border-b-2 border-gray-900 pb-1'
                  : 'text-gray-600'
              )}
            >
              {category.name}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
