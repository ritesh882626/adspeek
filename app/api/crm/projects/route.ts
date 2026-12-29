import { NextResponse } from 'next/server';
import { requireActor, verifySameOrigin } from '@/lib/crm/auth';
import { CrmChecklistItem, CrmProject, getCrmData } from '@/lib/crm/data';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: 'Invalid origin' }, { status: 403 });
  }
  const auth = await requireActor('Projects', 'do');
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  try {
    const body = (await req.json()) as {
      action: 'step' | 'override' | 'cancel' | 'checklist' | 'design' | 'change' | 'message';
      quoteNo: string;
      requestId?: string;
      step?: string;
      toStage?: CrmProject['stage'];
      reason?: string;
      refundRule?: 'client_cancel' | 'adspeek_fail' | 'dispute';
      refundAmount?: number;
      no?: string;
      status?: CrmChecklistItem['status'];
      link?: string;
      whatWasAsked?: string;
      changeType?: 'Bug' | 'Included round' | 'Small fix' | 'Paid extra';
      extraPrice?: number;
      from?: string;
      msgType?: string;
      text?: string;
    };

    const data = getCrmData();
    const ctx = { actor: auth.actor, requestId: body.requestId };

    if (body.action === 'override' || body.action === 'cancel') {
      if (auth.me.role !== 'Owner') {
        return NextResponse.json({ ok: false, error: 'Owner only' }, { status: 403 });
      }
      if (body.action === 'override') {
        await data.overrideProject(ctx, body.quoteNo, body.toStage || 'Build', body.reason || '');
      } else {
        await data.cancelProject(ctx, body.quoteNo, body.reason || '', body.refundRule || 'client_cancel', body.refundAmount);
      }
      return NextResponse.json({ ok: true });
    }

    if (body.action === 'checklist') {
      await data.setChecklistItem(ctx, body.quoteNo, body.no || '', body.status || 'Done');
      return NextResponse.json({ ok: true });
    }

    if (auth.me.role === 'Developer') {
      return NextResponse.json({ ok: false, error: 'Developers can only update checklist items' }, { status: 403 });
    }

    if (body.action === 'step') {
      const res = await data.stepProject(ctx, body.quoteNo, body.step || '');
      return NextResponse.json({ ok: true, ...res });
    }

    if (body.action === 'design') {
      await data.sendDesignVersion(ctx, body.quoteNo, body.link || '');
      return NextResponse.json({ ok: true });
    }

    if (body.action === 'change') {
      await data.addChangeRequest(ctx, body.quoteNo, {
        whatWasAsked: body.whatWasAsked || '',
        type: body.changeType || 'Included round',
        extraPrice: Number(body.extraPrice || 0),
      });
      return NextResponse.json({ ok: true });
    }

    if (body.action === 'message') {
      await data.addProjectMessage(ctx, body.quoteNo, {
        from: body.from || 'WhatsApp',
        type: body.msgType || 'Information',
        text: body.text || '',
      });
      return NextResponse.json({ ok: true });
    }

    if (body.action === 'replyRequest') {
      const b = body as unknown as { quoteNo: string; index?: number; reply?: string };
      await data.replyClientRequest(ctx, b.quoteNo, Number(b.index || 0), b.reply || '');
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ ok: false, error: 'Unknown project action' }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Project action failed' },
      { status: 400 }
    );
  }
}
