'use client';
import dynamic from 'next/dynamic';
const MakingCommitsViz = dynamic(() => import('@/components/visualizations/fundamentals/MakingCommitsViz'), { ssr: false });
export default function Page() { return <MakingCommitsViz />; }
