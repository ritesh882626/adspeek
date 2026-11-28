import type { Metadata } from 'next';
import MotionTestClient from './MotionTestClient';

export const metadata: Metadata = {
  title: 'Motion Test — AdsPeek v2',
  robots: {
    index: false,
    follow: false,
  },
};

export default function MotionTestPage() {
  return <MotionTestClient />;
}
