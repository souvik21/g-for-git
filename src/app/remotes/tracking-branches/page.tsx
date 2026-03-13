'use client';
import dynamic from 'next/dynamic';
const TrackingBranchesViz = dynamic(() => import('@/components/visualizations/remotes/TrackingBranchesViz'), { ssr: false });
export default function Page() { return <TrackingBranchesViz />; }
