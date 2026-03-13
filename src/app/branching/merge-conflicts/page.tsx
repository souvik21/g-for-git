'use client';
import dynamic from 'next/dynamic';
const MergeConflictsViz = dynamic(() => import('@/components/visualizations/branching/MergeConflictsViz'), { ssr: false });
export default function Page() { return <MergeConflictsViz />; }
