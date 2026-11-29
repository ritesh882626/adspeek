'use client';

import React, { useRef } from 'react';
import { gsap, useGSAP } from '@/lib/motion/gsap';

export const WhatsAppConversationPhone: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const typingRef = useRef<HTMLDivElement>(null);
  const msg1Ref = useRef<HTMLDivElement>(null);
  const confirmBtnRef = useRef<HTMLSpanElement>(null);
  const msg2Ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: 'top 80%',
          once: true,
        },
      });

      // Conversation replay:
      // 1. Typing dots (0.7s)
      // 2. Message 1 pops (scale .92, y:8)
      // 3. Confirm order gets a tap ripple / highlight
      // 4. Message 2 reply pops
      tl.set([msg1Ref.current, msg2Ref.current], { opacity: 0, scale: 0.92, y: 8 })
        .set(typingRef.current, { opacity: 1, display: 'flex' })
        .to(typingRef.current, { opacity: 0, duration: 0.2, delay: 0.7, onComplete: () => {
          if (typingRef.current) typingRef.current.style.display = 'none';
        }})
        .to(msg1Ref.current, { opacity: 1, scale: 1, y: 0, duration: 0.4, ease: 'back.out(1.7)' })
        .to(confirmBtnRef.current, {
          scale: 0.96,
          backgroundColor: '#CCFF00',
          duration: 0.15,
          delay: 0.4,
          yoyo: true,
          repeat: 1,
          ease: 'power2.inOut',
        })
        .to(msg2Ref.current, {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.4,
          delay: 0.2,
          ease: 'back.out(1.7)',
        });
    },
    { scope: containerRef }
  );

  return (
    <div
      ref={containerRef}
      className="w-full max-w-[300px] sm:max-w-[340px] mx-auto bg-night rounded-[40px] p-3 shadow-2xl border border-line"
    >
      <div className="bg-[#ECE5DD] rounded-[30px] overflow-hidden text-ink text-[13px]">
        {/* Header */}
        <div className="bg-forest text-white p-3.5 flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-accent flex-shrink-0" />
          <div>
            <b className="block text-[13px] leading-tight">Your Store</b>
            <small className="block text-[10px] text-[#A8C2B6] leading-tight">Official Account</small>
          </div>
        </div>

        {/* Chat Area */}
        <div className="p-3.5 flex flex-col gap-2 min-h-[300px] sm:min-h-[320px]">
          {/* Typing dots */}
          <div
            ref={typingRef}
            className="bg-white rounded-full px-3 py-1.5 self-start shadow-sm flex items-center gap-1 w-fit"
            style={{ display: 'none' }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-muted animate-bounce" />
            <span className="w-1.5 h-1.5 rounded-full bg-muted animate-bounce [animation-delay:0.15s]" />
            <span className="w-1.5 h-1.5 rounded-full bg-muted animate-bounce [animation-delay:0.3s]" />
          </div>

          {/* First Store Message */}
          <div
            ref={msg1Ref}
            className="bg-white rounded-lg p-3 max-w-[88%] shadow-sm self-start origin-bottom-left"
          >
            <p className="m-0 leading-snug">
              Hi Ritesh! 👋 Thanks for your order #10842 for ₹3,499.
              <br />
              <br />
              Please confirm your COD order so we can dispatch it today:
            </p>
            <div className="mt-2.5 flex flex-col gap-1.5">
              <span
                ref={confirmBtnRef}
                className="bg-[#F4F4F0] rounded py-1.5 text-center text-[#0F7A5A] font-semibold text-[12px] block transition-transform select-none"
              >
                Confirm order ✅
              </span>
              <span className="bg-[#F4F4F0] rounded py-1.5 text-center text-[#9A9F96] font-medium text-[12px] block select-none">
                Cancel order
              </span>
            </div>
          </div>

          {/* User Reply */}
          <div
            ref={msg2Ref}
            className="bg-[#D9FDD3] rounded-lg p-2.5 max-w-[70%] shadow-sm self-end origin-bottom-right"
          >
            <p className="m-0 text-[12px]">Confirmed! Thank you 😊</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WhatsAppConversationPhone;
