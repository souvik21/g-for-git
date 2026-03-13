'use client';
import dynamic from 'next/dynamic';
const CommitAmendViz = dynamic(() => import('@/components/visualizations/undoing/CommitAmendViz'), { ssr: false });
export default function Page() { return <CommitAmendViz />; }
