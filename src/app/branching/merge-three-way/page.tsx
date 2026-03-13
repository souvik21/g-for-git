'use client';
import dynamic from 'next/dynamic';
const MergeThreeWayViz = dynamic(() => import('@/components/visualizations/branching/MergeThreeWayViz'), { ssr: false });
export default function Page() { return <MergeThreeWayViz />; }
