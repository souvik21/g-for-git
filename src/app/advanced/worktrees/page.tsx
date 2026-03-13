'use client';
import dynamic from 'next/dynamic';
const WorktreesViz = dynamic(() => import('@/components/visualizations/advanced/WorktreesViz'), { ssr: false });
export default function Page() { return <WorktreesViz />; }
