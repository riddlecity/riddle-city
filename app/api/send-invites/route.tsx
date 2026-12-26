// app/api/send-invites/route.ts
import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string);

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

// Email templates
function getPaymentConfirmationEmail(teamLeaderName: string, teamName: string, location: string, mode: string, players: number, sessionId: string) {
  const startLink = `${process.env.NEXT_PUBLIC_BASE_URL}/${location}/${mode}/start/${sessionId}?session_id=${sessionId}&success=true`;
  const adventureType = mode === 'date' ? 'Date Day Adventure' : mode === 'pub' ? 'Pub Crawl Adventure' : 'Adventure';
  
  return {
    subject: `Payment confirmed - Your Riddle City adventure awaits!`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #dc2626; margin-bottom: 10px;">🎉 Payment Confirmed!</h1>
          <p style="font-size: 18px; color: #666;">Your Riddle City adventure is ready to begin!</p>
        </div>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 25px;">
          <ul style="list-style: none; padding: 0;">
            <li style="margin-bottom: 8px;"><strong>🎮 Adventure:</strong> ${adventureType}</li>
            <li style="margin-bottom: 8px;"><strong>👥 Team:</strong> ${escapeHtml(teamName)}</li>
            <li style="margin-bottom: 8px;"><strong>📍 Location:</strong> ${location.charAt(0).toUpperCase() + location.slice(1)}</li>
            <li style="margin-bottom: 8px;"><strong>🎟️ Players:</strong> ${players} people</li>
          </ul>
        </div>
        
        <div style="text-align: center; margin-bottom: 25px;">
          <a href="${startLink}" 
             style="display: inline-block; background: #dc2626; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold;">
            🎮 Start Your Adventure
          </a>
        </div>
        
        <p style="color: #666;">Ready to unlock ${location.charAt(0).toUpperCase() + location.slice(1)}'s mysteries?</p>
        
        <div style="border-top: 1px solid #e5e7eb; padding-top: 20px; margin-top: 30px; color: #666; font-size: 14px;">
          <p>Best regards,<br>
          <strong>Cyril @ Riddle City</strong></p>
          <p>🕵️‍♀️ Puzzle-based adventures through your city<br>
          📍 riddlecity.co.uk</p>
        </div>
      </div>
    `,
    text: `
Payment Confirmed - Your Riddle City Adventure Awaits!

Hi ${teamLeaderName}! 🎉

Your payment has been confirmed and your Riddle City adventure is ready to begin!

🎮 Adventure: ${adventureType}
👥 Team: ${teamName}
📍 Location: ${location.charAt(0).toUpperCase() + location.slice(1)}
🎟️ Players: ${players} people

Start your adventure: ${startLink}

Ready to unlock ${location.charAt(0).toUpperCase() + location.slice(1)}'s mysteries?

Best regards,
Cyril @ Riddle City
🕵️‍♀️ Puzzle-based adventures through your city
📍 riddlecity.co.uk
    `
  };
}

function getTeamInviteEmail(teamLeaderName: string, teamName: string, location: string, mode: string, groupId: string) {
  const adventureType = mode === 'date' ? 'Date Day Adventure' : mode === 'pub' ? 'Pub Crawl Adventure' : 'Adventure';
  const joinLink = `${process.env.NEXT_PUBLIC_BASE_URL}/join/${groupId}`;
  
  return {
    subject: `You're invited to a Riddle City adventure in ${location.charAt(0).toUpperCase() + location.slice(1)}!`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #dc2626; margin-bottom: 10px;">🕵️‍♀️ You're Invited!</h1>
          <p style="font-size: 18px; color: #666;">Join an exciting puzzle adventure through ${location.charAt(0).toUpperCase() + location.slice(1)}!</p>
        </div>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 25px;">
          <p style="margin-top: 0;"><strong>${escapeHtml(teamLeaderName)}</strong> has invited you to join their team for a Riddle City adventure!</p>
          <ul style="list-style: none; padding: 0;">
            <li style="margin-bottom: 8px;"><strong>🎮 Adventure:</strong> ${adventureType}</li>
            <li style="margin-bottom: 8px;"><strong>👥 Team:</strong> ${escapeHtml(teamName)}</li>
            <li style="margin-bottom: 8px;"><strong>📍 Location:</strong> ${location.charAt(0).toUpperCase() + location.slice(1)}</li>
          </ul>
        </div>
        
        <div style="text-align: center; margin-bottom: 25px;">
          <a href="${joinLink}" 
             style="display: inline-block; background: #dc2626; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px;">
            🚀 Join the Adventure
          </a>
        </div>
        
        <div style="background: #dbeafe; padding: 15px; border-radius: 8px; margin-bottom: 25px;">
          <p style="margin: 0; color: #1e40af;"><strong>🧩 What is Riddle City?</strong> A puzzle-based adventure where you solve riddles, scan QR codes, and explore your city in a completely new way!</p>
        </div>
        
        <p style="color: #666;">Ready to solve mysteries together?</p>
        
        <div style="border-top: 1px solid #e5e7eb; padding-top: 20px; margin-top: 30px; color: #666; font-size: 14px;">
          <p>Best regards,<br>
          <strong>Cyril @ Riddle City</strong></p>
          <p>🕵️‍♀️ Puzzle-based adventures through your city<br>
          📍 riddlecity.co.uk</p>
        </div>
      </div>
    `,
    text: `
You're invited to a Riddle City adventure in ${location.charAt(0).toUpperCase() + location.slice(1)}!

Hi there! 👋

${teamLeaderName} has invited you to join their team for an exciting puzzle adventure through ${location.charAt(0).toUpperCase() + location.slice(1)}!

🎮 Adventure: ${adventureType}
👥 Team: ${teamName}
🕵️‍♀️ Ready to solve mysteries together?

Join the adventure: ${joinLink}

What is Riddle City? A puzzle-based adventure where you solve riddles, scan QR codes, and explore your city in a completely new way!

See you on the streets of ${location.charAt(0).toUpperCase() + location.slice(1)}!

Best regards,
Cyril @ Riddle City
🕵️‍♀️ Puzzle-based adventures through your city
📍 riddlecity.co.uk
    `
  };
}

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
    const teamName = md.team_name || 'Adventure Team';
    const players = parseInt(md.player_count || '2', 10);
    const memberEmails = Object.entries(md)
      .filter(([key]) => key.startsWith('email_'))
      .map(([, email]) => email);
    const teamLeaderEmail = session.customer_details?.email || memberEmails[0];

    if (!groupId || !location || !mode || !teamLeaderEmail) {
      return NextResponse.json({ error: 'Missing required metadata' }, { status: 400 });
    }

    // Create transporter
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '465'),
      secure: true, // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const emailsSent = [];
    const emailsFailsed = [];

    // Send payment confirmation to team leader
    try {
      const confirmationEmail = getPaymentConfirmationEmail(
        'Team Leader',
        teamName,
        location,
        mode,
        players,
        sessionId
      );

      await transporter.sendMail({
        from: `"Cyril @ Riddle City" <${process.env.SMTP_USER}>`,
        to: teamLeaderEmail,
        bcc: 'hello@riddlecity.co.uk',
        subject: confirmationEmail.subject,
        text: confirmationEmail.text,
        html: confirmationEmail.html,
      });

      emailsSent.push({ email: teamLeaderEmail, type: 'confirmation' });
    } catch (error) {
      console.error('Failed to send confirmation email:', error);
      emailsFailsed.push({ 
        email: teamLeaderEmail, 
        type: 'confirmation', 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
    }

    // Send invites to team members
    for (const email of memberEmails) {
      if (email && email.trim() && email !== teamLeaderEmail) {
        try {
          const inviteEmail = getTeamInviteEmail(
            'Your friend',
            teamName,
            location,
            mode,
            groupId
          );

          await transporter.sendMail({
            from: `"Cyril @ Riddle City" <${process.env.SMTP_USER}>`,
            to: email.trim(),
            subject: inviteEmail.subject,
            text: inviteEmail.text,
            html: inviteEmail.html,
          });

          emailsSent.push({ email: email.trim(), type: 'invite' });
        } catch (error) {
          console.error(`Failed to send invite to ${email}:`, error);
          emailsFailsed.push({ 
            email: email.trim(), 
            type: 'invite', 
            error: error instanceof Error ? error.message : 'Unknown error' 
          });
        }
      }
    }

    return NextResponse.json({
      success: true,
      emailsSent: emailsSent.length,
      emailsFailed: emailsFailsed.length
    });

  } catch (error) {
    console.error('Send invites API error:', error);
    return NextResponse.json({ 
      error: 'Failed to send emails' 
    }, { status: 500 });
  }
}