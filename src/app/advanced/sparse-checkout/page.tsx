'use client';
import dynamic from 'next/dynamic';
const SparseCheckoutViz = dynamic(() => import('@/components/visualizations/advanced/SparseCheckoutViz'), { ssr: false });
export default function Page() { return <SparseCheckoutViz />; }
