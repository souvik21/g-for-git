'use client';
import dynamic from 'next/dynamic';
const BisectAutoViz = dynamic(() => import('@/components/visualizations/search/BisectAutoViz'), { ssr: false });
export default function Page() { return <BisectAutoViz />; }
