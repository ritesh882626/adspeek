'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  ShoppingBag,
  MessageCircle,
  MousePointerClick,
  Sheet,
  Truck,
  ShoppingCart,
  Clock,
  Mail,
  BadgeCheck,
  Package,
  Bell,
  ClipboardCheck,
  Inbox,
  Gauge,
  Route,
  FileText,
  Send,
  Check,
} from 'lucide-react';
import { gsap, useGSAP } from '@/lib/motion/gsap';

export interface WorkflowNode {
  id: string;
  label: string;
  icon: React.ElementType;
}

export interface WorkflowFlow {
  id: string;
  tabTitle: string;
  tabSubtitle: string;
  tabIcon: React.ElementType;
  result: string;
  tickerSteps: string[];
  nodes: WorkflowNode[];
}

export const WORKFLOW_FLOWS: WorkflowFlow[] = [
  {
    id: 'orders',
    tabTitle: 'Orders',
    tabSubtitle: 'COD confirmation',
    tabIcon: ShoppingBag,
    result: 'Fake orders held, RTO cut by 28%',
    tickerSteps: [
      'Order #1042 placed via COD',
      'Interactive WhatsApp confirmation dispatched',
      'Customer tapped "Confirm Order"',
      'Order tagged [COD-CONFIRMED] & inventory allocated',
      'AWB generated · Shipped with tracking link',
    ],
    nodes: [
      { id: 'o1', label: 'Order placed', icon: ShoppingBag },
      { id: 'o2', label: 'WhatsApp confirmation sent', icon: MessageCircle },
      { id: 'o3', label: 'Customer taps Confirm', icon: MousePointerClick },
      { id: 'o4', label: 'Order tagged + sheet updated', icon: Sheet },
      { id: 'o5', label: 'Shipped with tracking', icon: Truck },
    ],
  },
  {
    id: 'carts',
    tabTitle: 'Carts',
    tabSubtitle: 'Abandoned checkout',
    tabIcon: ShoppingCart,
    result: '18% checkouts recovered automatically',
    tickerSteps: [
      'Customer cart idle for 30 minutes',
      'Cart timer elapsed · Event triggered',
      'WhatsApp reminder with pre-filled cart link',
      'Fallback email sent with social proof',
      'Checkout completed · 18% recovery rate',
    ],
    nodes: [
      { id: 'c1', label: 'Cart abandoned', icon: ShoppingCart },
      { id: 'c2', label: 'Wait 30 min', icon: Clock },
      { id: 'c3', label: 'WhatsApp reminder', icon: MessageCircle },
      { id: 'c4', label: 'Email follow-up', icon: Mail },
      { id: 'c5', label: 'Checkout recovered', icon: BadgeCheck },
    ],
  },
  {
    id: 'stock',
    tabTitle: 'Stock',
    tabSubtitle: 'Low-stock reorder',
    tabIcon: Package,
    result: 'Zero stockouts on bestselling SKUs',
    tickerSteps: [
      'SKU #402 inventory dropped below 15 units',
      'Warehouse alert sent to WhatsApp team channel',
      'Inventory forecasting sheet updated',
      'Supplier Purchase Order PDF drafted automatically',
      'Restock confirmed · Inventory synced across channels',
    ],
    nodes: [
      { id: 's1', label: 'Stock below limit', icon: Package },
      { id: 's2', label: 'Team alert on WhatsApp', icon: Bell },
      { id: 's3', label: 'Reorder sheet updated', icon: Sheet },
      { id: 's4', label: 'Supplier PO drafted', icon: ClipboardCheck },
      { id: 's5', label: 'Restocked', icon: BadgeCheck },
    ],
  },
  {
    id: 'leads',
    tabTitle: 'Leads',
    tabSubtitle: 'Lead to quote',
    tabIcon: Inbox,
    result: 'First reply & scope breakdown in minutes',
    tickerSteps: [
      'New brief submitted via website inquiry',
      'Lead auto-scored by project type and budget',
      'Lead assigned to specialist in Gurugram',
      'Proposal & itemized scope drafted from Sheets',
      'Itemized quote dispatched to WhatsApp & email',
    ],
    nodes: [
      { id: 'l1', label: 'Lead submitted', icon: Inbox },
      { id: 'l2', label: 'Scored', icon: Gauge },
      { id: 'l3', label: 'Routed to sales', icon: Route },
      { id: 'l4', label: 'Quote drafted from Sheets', icon: FileText },
      { id: 'l5', label: 'Quote sent', icon: Send },
    ],
  },
];

interface WorkflowCanvasProps {
  mode?: 'autoplay' | 'scroll-pin';
  className?: string;
}

export const WorkflowCanvas: React.FC<WorkflowCanvasProps> = ({
  mode = 'autoplay',
  className = '',
}) => {
  const [activeTab, setActiveTab] = useState(0);
  const [replayKey, setReplayKey] = useState(0);
  const [activeNodeIndex, setActiveNodeIndex] = useState(4);
  const [progress, setProgress] = useState(100);
  const [tickerText, setTickerText] = useState(WORKFLOW_FLOWS[0].tickerSteps[4]);
  const [isCompleted, setIsCompleted] = useState(true);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const isHoveredRef = useRef(false);

  const currentFlow = WORKFLOW_FLOWS[activeTab];

  // Auto-play timeline loop across the 4 flows
  useEffect(() => {
    let step = 0;
    let tickerIdx = 0;
    let timer: NodeJS.Timeout;

    const playFlow = () => {
      if (isHoveredRef.current) {
        timer = setTimeout(playFlow, 1000);
        return;
      }

      setIsCompleted(false);
      setActiveNodeIndex(0);
      setProgress(20);
      setTickerText(currentFlow.tickerSteps[0]);

      let nodeCounter = 0;
      const interval = setInterval(() => {
        if (isHoveredRef.current) return;

        nodeCounter++;
        if (nodeCounter < 5) {
          setActiveNodeIndex(nodeCounter);
          setProgress((nodeCounter + 1) * 20);
          setTickerText(currentFlow.tickerSteps[nodeCounter]);
        } else {
          clearInterval(interval);
          setIsCompleted(true);
          setProgress(100);

          // Hold completed state, then advance to next tab (desktop only; mobile preserves battery)
          const isDesktop = typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches;
          if (isDesktop) {
            timer = setTimeout(() => {
              if (!isHoveredRef.current) {
                setActiveTab((prev) => (prev + 1) % WORKFLOW_FLOWS.length);
              }
            }, 2400);
          }
        }
      }, 950);

      return () => clearInterval(interval);
    };

    const cleanup = playFlow();
    return () => {
      if (cleanup) cleanup();
      clearTimeout(timer);
    };
  }, [activeTab, replayKey]);

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => {
        isHoveredRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveredRef.current = false;
      }}
      className={`bg-forest text-white rounded-[22px] sm:rounded-[28px] p-5 sm:p-8 lg:p-12 border border-white/10 ${className}`}
    >
      <div className="grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)] gap-8 lg:gap-12 items-start">
        {/* Left Column: 4 Flow Tabs */}
        <div className="flex flex-col gap-2.5">
          <span className="lbl text-[#A8C2B6] text-[13px] mb-2">
            Automated workflows ({WORKFLOW_FLOWS.length})
          </span>

          {/* Desktop & Tablet Vertical Tabs / Mobile Horizontal Scroll */}
          <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 no-scrollbar">
            {WORKFLOW_FLOWS.map((flow, idx) => {
              const TabIcon = flow.tabIcon;
              const isActive = activeTab === idx;

              return (
                <button
                  key={flow.id}
                  type="button"
                  onClick={() => setActiveTab(idx)}
                  className={`text-left rounded-[16px] p-3.5 sm:p-4 transition-all duration-300 border min-w-[200px] lg:min-w-0 flex items-start gap-3.5 cursor-pointer ${
                    isActive
                      ? 'bg-white/10 border-accent/40 shadow-sm'
                      : 'bg-white/[0.04] border-white/5 hover:bg-white/[0.08] hover:border-white/10'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-[10px] flex items-center justify-center flex-shrink-0 transition-colors ${
                      isActive ? 'bg-accent text-ink' : 'bg-white/10 text-[#A8C2B6]'
                    }`}
                  >
                    <TabIcon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <strong
                        className={`text-[15px] font-semibold truncate ${
                          isActive ? 'text-white' : 'text-[#DCE7E1]'
                        }`}
                      >
                        {flow.tabTitle}
                      </strong>
                      <span className="text-[11px] font-mono text-[#A8C2B6]">
                        0{idx + 1}
                      </span>
                    </div>
                    <span className="block text-[12px] text-[#A8C2B6] truncate mt-0.5">
                      {flow.tabSubtitle}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="hidden lg:block mt-6 p-4 rounded-[16px] bg-white/[0.04] border border-white/5">
            <span className="block text-[11px] font-mono uppercase tracking-wider text-[#A8C2B6] mb-1">
              Active verification
            </span>
            <p className="text-[13px] leading-relaxed text-[#DCE7E1] m-0">
              {currentFlow.result}
            </p>
          </div>
        </div>

        {/* Right Column: Workflow Canvas */}
        <div
          ref={canvasRef}
          onClick={() => isCompleted && setReplayKey((k) => k + 1)}
          className="flex flex-col justify-between bg-black/20 rounded-[22px] border border-white/10 p-5 sm:p-7 lg:p-9 min-h-[360px] lg:min-h-[460px] relative overflow-hidden cursor-pointer"
        >
          {/* Header of Canvas: Active flow title & result badge */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-6 border-b border-white/10">
            <div>
              <span className="text-[11px] font-mono text-[#A8C2B6] uppercase tracking-wider">
                Pipeline execution
              </span>
              <h4 className="text-[20px] sm:text-[24px] font-semibold text-white tracking-[-0.02em] m-0">
                {currentFlow.tabTitle} — {currentFlow.tabSubtitle}
              </h4>
            </div>

            <div
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium border transition-all duration-300 self-start sm:self-auto ${
                isCompleted
                  ? 'bg-accent/20 border-accent text-accent'
                  : 'bg-white/10 border-white/10 text-[#A8C2B6]'
              }`}
            >
              {isCompleted ? (
                <>
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Completed</span>
                </>
              ) : (
                <>
                  <span className="w-2 h-2 rounded-full bg-accent animate-ping" />
                  <span>Executing step {activeNodeIndex + 1} of 5</span>
                </>
              )}
            </div>
          </div>

          {/* Desktop Canvas: 5 Nodes with SVG Bezier Connectors */}
          <div className="hidden sm:flex relative items-center justify-between my-auto py-10 w-full px-2">
            {/* SVG Connecting Curves */}
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none z-0"
              preserveAspectRatio="none"
              viewBox="0 0 500 100"
            >
              <defs>
                <linearGradient id="activeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#C8F03C" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#C8F03C" stopOpacity="0.3" />
                </linearGradient>
              </defs>
              {/* Connector line behind nodes */}
              <path
                d="M 50 50 C 150 20, 200 80, 250 50 C 300 20, 350 80, 450 50"
                fill="none"
                stroke="rgba(255, 255, 255, 0.12)"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
              {/* Highlight active path */}
              <path
                d="M 50 50 C 150 20, 200 80, 250 50 C 300 20, 350 80, 450 50"
                fill="none"
                stroke="#C8F03C"
                strokeWidth="2"
                style={{
                  strokeDasharray: 500,
                  strokeDashoffset: 500 - (progress / 100) * 500,
                  transition: 'stroke-dashoffset 0.8s ease-out',
                }}
              />
            </svg>

            {/* 5 Nodes */}
            {currentFlow.nodes.map((node, i) => {
              const NodeIcon = node.icon;
              const isPassed = i <= activeNodeIndex;
              const isCurrent = i === activeNodeIndex;

              return (
                <div
                  key={node.id}
                  className="relative z-10 flex flex-col items-center max-w-[100px] text-center"
                >
                  {/* Node Icon Tile (64px rounded square) */}
                  <div
                    className={`w-14 h-14 sm:w-16 sm:h-16 rounded-[16px] flex items-center justify-center transition-all duration-300 relative ${
                      isCurrent
                        ? 'bg-accent text-ink scale-110 shadow-[0_0_24px_rgba(200,240,60,0.4)] border-2 border-accent'
                        : isPassed
                        ? 'bg-white/15 text-white border border-accent/60'
                        : 'bg-white/[0.08] text-[#A8C2B6] border border-white/12'
                    }`}
                  >
                    <NodeIcon className="w-6 h-6 stroke-[1.75]" />

                    {/* Status Dot */}
                    <span
                      className={`absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-forest flex items-center justify-center text-[8px] ${
                        isPassed ? 'bg-accent text-ink' : 'bg-white/20 text-transparent'
                      }`}
                    >
                      {isPassed && '✓'}
                    </span>
                  </div>

                  {/* Node Label Underneath */}
                  <span
                    className={`block mt-3 text-[12px] sm:text-[13px] leading-tight transition-colors ${
                      isPassed ? 'text-white font-medium' : 'text-[#A8C2B6]'
                    }`}
                  >
                    {node.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Mobile Vertical Stepper (<640px) */}
          <div className="flex sm:hidden flex-col gap-4 my-6 pl-2">
            {currentFlow.nodes.map((node, i) => {
              const NodeIcon = node.icon;
              const isPassed = i <= activeNodeIndex;
              const isCurrent = i === activeNodeIndex;

              return (
                <div key={node.id} className="flex items-center gap-4 relative">
                  {/* Vertical connector line */}
                  {i < 4 && (
                    <div
                      className={`absolute left-5 top-10 bottom-[-16px] w-[2px] transition-colors ${
                        i < activeNodeIndex ? 'bg-accent' : 'bg-white/10'
                      }`}
                    />
                  )}

                  <div
                    className={`w-10 h-10 rounded-[12px] flex items-center justify-center flex-shrink-0 z-10 transition-all ${
                      isCurrent
                        ? 'bg-accent text-ink scale-105 border border-accent'
                        : isPassed
                        ? 'bg-white/20 text-white'
                        : 'bg-white/[0.08] text-[#A8C2B6] border border-white/10'
                    }`}
                  >
                    <NodeIcon className="w-5 h-5" />
                  </div>

                  <span
                    className={`text-[13px] leading-tight ${
                      isPassed ? 'text-white font-medium' : 'text-[#A8C2B6]'
                    }`}
                  >
                    {node.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Footer of Canvas: Status Ticker + Progress Bar */}
          <div className="pt-5 border-t border-white/10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5 text-[12px] font-mono text-[#A8C2B6]">
              <div className="flex items-center gap-2 truncate">
                <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                <span className="text-white truncate">&gt; {tickerText}</span>
              </div>
              <span className="flex-shrink-0">{progress}% complete</span>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-accent transition-all duration-700 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkflowCanvas;
