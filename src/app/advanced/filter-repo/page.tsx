'use client';
import dynamic from 'next/dynamic';
const FilterRepoViz = dynamic(() => import('@/components/visualizations/advanced/FilterRepoViz'), { ssr: false });
export default function Page() { return <FilterRepoViz />; }
