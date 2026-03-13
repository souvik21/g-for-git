'use client';
import dynamic from 'next/dynamic';
const BranchBasicsViz = dynamic(() => import('@/components/visualizations/branching/BranchBasicsViz'), { ssr: false });
export default function Page() { return <BranchBasicsViz />; }
