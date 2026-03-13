'use client';
import dynamic from 'next/dynamic';
const GitBlameViz = dynamic(() => import('@/components/visualizations/search/GitBlameViz'), { ssr: false });
export default function Page() { return <GitBlameViz />; }
