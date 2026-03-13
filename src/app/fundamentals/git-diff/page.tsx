'use client';
import dynamic from 'next/dynamic';
const GitDiffViz = dynamic(() => import('@/components/visualizations/fundamentals/GitDiffViz'), { ssr: false });
export default function Page() { return <GitDiffViz />; }
