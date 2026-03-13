'use client';
import dynamic from 'next/dynamic';
const ReleaseWorkflowViz = dynamic(() => import('@/components/visualizations/tags/ReleaseWorkflowViz'), { ssr: false });
export default function Page() { return <ReleaseWorkflowViz />; }
