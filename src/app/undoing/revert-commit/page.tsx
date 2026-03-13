'use client';
import dynamic from 'next/dynamic';
const RevertCommitViz = dynamic(() => import('@/components/visualizations/undoing/RevertCommitViz'), { ssr: false });
export default function Page() { return <RevertCommitViz />; }
