'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { Observer } from 'gsap/Observer';
import { useGSAP } from '@gsap/react';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(
    ScrollTrigger,
    SplitText,
    Flip,
    Draggable,
    InertiaPlugin,
    MotionPathPlugin,
    Observer,
    useGSAP
  );
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export const GSAP_MM_CONDITIONS = {
  isMobile: '(max-width: 767px)',
  isTablet: '(min-width: 768px) and (max-width: 1023px)',
  isDesktop: '(min-width: 1024px)',
  reduce: '(prefers-reduced-motion: reduce)',
  canHover: '(hover: hover) and (pointer: fine)',
} as const;

export {
  gsap,
  ScrollTrigger,
  SplitText,
  Flip,
  Draggable,
  InertiaPlugin,
  MotionPathPlugin,
  Observer,
  useGSAP,
};
