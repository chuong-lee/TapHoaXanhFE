'use client';

import dynamic from 'next/dynamic';
import LoadingSkeleton from '../ui/LoadingSkeleton';
import { Suspense } from 'react';

// Lazy load ProductCard component với tối ưu hóa
const ProductCard = dynamic(() => import('../product/ProductCard'), {
  loading: () => <LoadingSkeleton />,
  ssr: false,
});

// Wrapper component với Suspense
const LazyProductCardWrapper = ({ product, ...props }: any) => {
  return (
    <Suspense fallback={<LoadingSkeleton />}>
      <ProductCard product={product} {...props} />
    </Suspense>
  );
};

export default LazyProductCardWrapper;
