'use client';
import dynamic from 'next/dynamic';
const ForkWorkflowViz = dynamic(() => import('@/components/visualizations/remotes/ForkWorkflowViz'), { ssr: false });
export default function Page() { return <ForkWorkflowViz />; }
