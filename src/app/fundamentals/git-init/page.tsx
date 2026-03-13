'use client';
import dynamic from 'next/dynamic';
const GitInitViz = dynamic(() => import('@/components/visualizations/fundamentals/GitInitViz'), { ssr: false });
export default function Page() { return <GitInitViz />; }
