import { gsap } from './gsap';

/**
 * Standard GSAP horizontal loop helper function
 * Loops a collection of elements seamlessly horizontally.
 * Enables scroll velocity acceleration, direction reversal, and pause/resume.
 */
export function horizontalLoop(
  items: HTMLElement[] | Element[],
  config: {
    repeat?: number;
    paused?: boolean;
    speed?: number;
    snap?: number | boolean | ((value: number) => number);
    paddingRight?: number;
    reversed?: boolean;
  } = {}
) {
  const elements = gsap.utils.toArray(items) as HTMLElement[];
  if (!elements.length) return null;

  const tl = gsap.timeline({
    repeat: config.repeat ?? -1,
    paused: config.paused,
    defaults: { ease: 'none' },
    onReverseComplete: () => {
      tl.totalTime(tl.rawTime() + tl.duration() * 100);
    },
  });

  const length = elements.length;
  const startX = elements[0].offsetLeft;
  const times: number[] = [];
  const widths: number[] = [];
  const xPercents: number[] = [];
  const pixelsPerSecond = (config.speed || 1) * 100;
  const snap = config.snap === false ? (v: number) => v : gsap.utils.snap(typeof config.snap === 'number' ? config.snap : 1);

  let curX = 0;
  let distanceToStart = 0;
  let distanceToLoop = 0;
  let item: HTMLElement;
  let i = 0;

  gsap.set(elements, {
    xPercent: (idx, el) => {
      const w = (widths[idx] = parseFloat(gsap.getProperty(el, 'width', 'px') as string));
      xPercents[idx] = snap(
        (parseFloat(gsap.getProperty(el, 'x', 'px') as string) / w) * 100 +
          (gsap.getProperty(el, 'xPercent') as number)
      );
      return xPercents[idx];
    },
  });

  gsap.set(elements, { x: 0 });

  const totalWidth =
    elements[length - 1].offsetLeft +
    (xPercents[length - 1] / 100) * widths[length - 1] -
    startX +
    elements[length - 1].offsetWidth * (gsap.getProperty(elements[length - 1], 'scaleX') as number) +
    (parseFloat(config.paddingRight as unknown as string) || 0);

  for (i = 0; i < length; i++) {
    item = elements[i];
    curX = (xPercents[i] / 100) * widths[i];
    distanceToStart = item.offsetLeft + curX - startX;
    distanceToLoop = distanceToStart + widths[i] * (gsap.getProperty(item, 'scaleX') as number);

    tl.to(
      item,
      {
        xPercent: snap(((curX - distanceToLoop) / widths[i]) * 100),
        duration: distanceToLoop / pixelsPerSecond,
      },
      0
    )
      .fromTo(
        item,
        {
          xPercent: snap(((curX - distanceToLoop + totalWidth) / widths[i]) * 100),
        },
        {
          xPercent: xPercents[i],
          duration: (curX - distanceToLoop + totalWidth - curX) / pixelsPerSecond,
          immediateRender: false,
        },
        distanceToLoop / pixelsPerSecond
      )
      .add('label' + i, distanceToStart / pixelsPerSecond);

    times[i] = distanceToStart / pixelsPerSecond;
  }

  function toIndex(index: number, vars: gsap.TweenVars = {}) {
    vars.ease = vars.ease || 'power3.out';
    if (Math.abs(index - curIndex) > length / 2) {
      index += index > curIndex ? -length : length;
    }
    const newIndex = gsap.utils.wrap(0, length, index);
    let time = times[newIndex];
    if (time > tl.time() !== index > curIndex) {
      vars.modifiers = { time: gsap.utils.wrap(0, tl.duration()) };
      time += tl.duration() * (index > curIndex ? 1 : -1);
    }
    curIndex = newIndex;
    vars.overwrite = true;
    return tl.tweenTo(time, vars);
  }

  let curIndex = 0;
  (tl as unknown as { toIndex: typeof toIndex }).toIndex = toIndex;

  return tl;
}
