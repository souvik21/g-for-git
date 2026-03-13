'use client';
import dynamic from 'next/dynamic';
const RefsAndHeadViz = dynamic(() => import('@/components/visualizations/internals/RefsAndHeadViz'), { ssr: false });
export default function Page() { return <RefsAndHeadViz />; }
