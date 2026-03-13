'use client';
import dynamic from 'next/dynamic';
const InteractiveRebaseViz = dynamic(() => import('@/components/visualizations/rebase/InteractiveRebaseViz'), { ssr: false });
export default function Page() { return <InteractiveRebaseViz />; }
