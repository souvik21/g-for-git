'use client';
import dynamic from 'next/dynamic';
const RebaseOntoViz = dynamic(() => import('@/components/visualizations/rebase/RebaseOntoViz'), { ssr: false });
export default function Page() { return <RebaseOntoViz />; }
