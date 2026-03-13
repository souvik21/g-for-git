'use client';
import dynamic from 'next/dynamic';
const CherryPickViz = dynamic(() => import('@/components/visualizations/rebase/CherryPickViz'), { ssr: false });
export default function Page() { return <CherryPickViz />; }
