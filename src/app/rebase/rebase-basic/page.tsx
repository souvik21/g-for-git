'use client';
import dynamic from 'next/dynamic';
const RebaseBasicViz = dynamic(() => import('@/components/visualizations/rebase/RebaseBasicViz'), { ssr: false });
export default function Page() { return <RebaseBasicViz />; }
