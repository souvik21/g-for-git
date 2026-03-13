'use client';
import dynamic from 'next/dynamic';
const PushAndForceViz = dynamic(() => import('@/components/visualizations/remotes/PushAndForceViz'), { ssr: false });
export default function Page() { return <PushAndForceViz />; }
