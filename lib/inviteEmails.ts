import nodemailer from 'nodemailer';

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

// Email templates
function getPaymentConfirmationEmail(teamLeaderName: string, teamName: string, location: string, mode: string, players: number, startLink: string) {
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

export async function sendInviteEmails(options: {
  groupId: string;
  teamName: string;
  location: string;
  mode: string;
  players: number;
  startLink: string;
  leaderEmail: string;
  memberEmails: string[];
}) {
  const { groupId, teamName, location, mode, players, startLink, leaderEmail, memberEmails } = options;

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '465'),
    secure: true,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  const from = `"Cyril @ Riddle City" <${process.env.SMTP_USER}>`;

  const messages = [
    {
      to: leaderEmail,
      bcc: 'hello@riddlecity.co.uk',
      ...getPaymentConfirmationEmail('Team Leader', teamName, location, mode, players, startLink),
    },
    ...memberEmails
      .map((email) => email.trim())
      .filter((email) => email && email !== leaderEmail)
      .map((email) => ({ to: email, ...getTeamInviteEmail('Your friend', teamName, location, mode, groupId) })),
  ];

  let sent = 0;
  for (const message of messages) {
    try {
      await transporter.sendMail({ from, ...message });
      sent++;
    } catch (error) {
      console.error('Failed to send email:', error);
    }
  }
  return { sent, failed: messages.length - sent };
}
