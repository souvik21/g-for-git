'use client';
import dynamic from 'next/dynamic';
const MergeStrategiesViz = dynamic(() => import('@/components/visualizations/branching/MergeStrategiesViz'), { ssr: false });
export default function Page() { return <MergeStrategiesViz />; }
