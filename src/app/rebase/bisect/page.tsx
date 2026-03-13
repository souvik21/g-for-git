'use client';
import dynamic from 'next/dynamic';
const BisectViz = dynamic(() => import('@/components/visualizations/rebase/BisectViz'), { ssr: false });
export default function Page() { return <BisectViz />; }
