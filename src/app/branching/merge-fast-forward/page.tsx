'use client';
import dynamic from 'next/dynamic';
const MergeFastForwardViz = dynamic(() => import('@/components/visualizations/branching/MergeFastForwardViz'), { ssr: false });
export default function Page() { return <MergeFastForwardViz />; }
