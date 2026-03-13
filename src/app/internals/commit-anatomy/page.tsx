'use client';
import dynamic from 'next/dynamic';
const CommitAnatomyViz = dynamic(() => import('@/components/visualizations/internals/CommitAnatomyViz'), { ssr: false });
export default function Page() { return <CommitAnatomyViz />; }
