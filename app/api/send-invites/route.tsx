// app/api/send-invites/route.ts
import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { sendInviteEmails } from '@/lib/inviteEmails';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string);

export async function POST(request: NextRequest) {
  try {
    const { sessionId } = await request.json();
    if (typeof sessionId !== 'string' || !sessionId) {
      return NextResponse.json({ error: 'Missing sessionId' }, { status: 400 });
    }

    // Recipients and content come only from a paid Stripe session, never from the caller
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status !== 'paid') {
      return NextResponse.json({ error: 'Payment not completed' }, { status: 403 });
    }

    const md = session.metadata || {};
    const { group_id: groupId, location, mode } = md;
    const memberEmails = Object.entries(md)
      .filter(([key]) => key.startsWith('email_'))
      .map(([, email]) => email);
    const leaderEmail = session.customer_details?.email || memberEmails[0];

    if (!groupId || !location || !mode || !leaderEmail) {
      return NextResponse.json({ error: 'Missing required metadata' }, { status: 400 });
    }

    const result = await sendInviteEmails({
      groupId,
      location,
      mode,
      leaderEmail,
      memberEmails,
      teamName: md.team_name || 'Adventure Team',
      players: parseInt(md.player_count || '2', 10),
      startLink: `${process.env.NEXT_PUBLIC_BASE_URL}/${location}/${mode}/start/${sessionId}?session_id=${sessionId}&success=true`,
    });

    return NextResponse.json({ success: true, emailsSent: result.sent, emailsFailed: result.failed });
  } catch (error) {
    console.error('Send invites API error:', error);
    return NextResponse.json({ error: 'Failed to send emails' }, { status: 500 });
  }
}
