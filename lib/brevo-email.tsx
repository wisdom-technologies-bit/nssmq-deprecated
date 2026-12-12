interface BrevoEmailData {
  to: Array<{ email: string; name?: string }>
  subject: string
  htmlContent: string
  textContent?: string
  sender?: { email: string; name: string }
  replyTo?: { email: string; name: string }
  tags?: string[]
}

export async function sendBrevoEmail(data: BrevoEmailData) {
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "api-key": process.env.BREVO_API_KEY!,
    },
    body: JSON.stringify({
      sender: data.sender || {
        email: "care@wisdomdigitaltech.com",
        name: "WISDOM CARE FOUNDATION",
      },
      to: data.to,
      subject: data.subject,
      htmlContent: data.htmlContent,
      textContent: data.textContent,
      replyTo: data.replyTo || {
        email: "care@wisdomdigitaltech.com",
        name: "WISDOM CARE FOUNDATION",
      },
      tags: data.tags || ["scholarship-platform"],
    }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(`Brevo API error: ${error.message || "Unknown error"}`)
  }

  return response.json()
}

export function generateRegistrationConfirmationEmail(
  participantName: string,
  programName: string,
  registrationFee: number,
  paymentReference: string,
  participationId: string,
  displayName: string,
) {
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Registration Confirmation</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #1a365d; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f8f9fa; }
        .footer { padding: 20px; text-align: center; color: #666; font-size: 14px; }
        .button { display: inline-block; background: #3182ce; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin: 10px 0; }
        .highlight { background: #e6fffa; padding: 15px; border-left: 4px solid #38b2ac; margin: 15px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header" style="background: #1a365d; color: #fff; padding: 25px 20px; text-align: center; border-radius: 8px 8px 0 0;">
  <h1 style="margin: 0; font-size: 26px;">🎓 Registration Confirmed!</h1>
  <p style="margin: 5px 0 0; font-size: 16px; font-weight: 500;">Wisdom Care Foundation Scholarship</p>
</div>
        
        <div class="content">
          <div style="margin: 20px 0;">
  <h2 style="margin: 0 0 10px; font-size: 20px; color: #1a202c;">Dear ${participantName},</h2>
  <p style="margin: 0; font-size: 15px; color: #4a5568;">
    Congratulations! Your registration for the <strong>${programName}</strong> mathematics scholarship competition has been successfully confirmed.
  </p>
</div>

          <div style="background: #f0f4f8; padding: 20px; border-radius: 8px; border-left: 5px solid #3182ce; margin: 15px 0;">
  <h3 style="margin-top: 0; color: #1a202c;">Registration Details</h3>
  <ul style="list-style: none; padding-left: 0; margin: 0; font-size: 14px; color: #2d3748;">
    <li style="margin-bottom: 8px;"><strong>Program:</strong> ${displayName}</li>
    <li style="margin-bottom: 8px;"><strong>Registration Fee:</strong> ₦${registrationFee.toLocaleString()}</li>
    <li style="margin-bottom: 8px;"><strong>Payment Reference:</strong> ${paymentReference}</li>
    <li style="margin-bottom: 8px;"><strong>Status:</strong> Confirmed ✅</li>
  </ul>
</div>

          <!-- 🎟 Participation ID Box -->
<div style="background: #edf2f7; padding: 20px; text-align: center; border-radius: 10px; margin: 25px 0; border: 2px dashed #3182ce;">
  <h2 style="margin: 0; color: #2b6cb0;">🎟 Your Participation ID</h2>
  <p style="font-size: 20px; font-weight: bold; letter-spacing: 2px; margin-top: 10px; color: #1a202c;">
    ${participationId}
  </p>
  <p style="margin-top: 5px; font-size: 14px; color: #4a5568;">
    Keep this ID safe. You'll use it during the quiz.
  </p>
</div>
          
          <div style="margin: 20px 0;">
  <h3 style="color: #1a202c; margin-bottom: 10px;">What's Next?</h3>
  <ol style="margin: 0; padding-left: 20px; color: #4a5568; font-size: 14px;">
    <li style="margin-bottom: 6px;">Wait for the quiz period to begin</li>
    <li style="margin-bottom: 6px;">You'll receive an email notification when the quiz opens</li>
    <li style="margin-bottom: 6px;">Complete the 30-question mathematics quiz within 35 minutes</li>
    <li style="margin-bottom: 6px;">Check the leaderboard for your results</li>
  </ol>
</div>
          
         <div style="margin: 20px 0; background: #fff5f5; padding: 15px; border-left: 5px solid #e53e3e; border-radius: 5px;">
  <h3 style="margin-top: 0; color: #c53030;">Important Reminders</h3>
  <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #742a2a;">
    <li style="margin-bottom: 6px;">The quiz has anti-cheat protection - avoid switching tabs</li>
    <li style="margin-bottom: 6px;">You have only ONE attempt at the quiz</li>
    <li style="margin-bottom: 6px;">Ensure stable internet connection during the quiz</li>
    <li style="margin-bottom: 6px;">Top 4 participants win prizes totaling ₦400,000</li>
  </ul>
</div>

          <div style="margin: 20px 0; font-size: 14px; color: #4a5568;">
  <p>Good luck with your preparation! We believe in your potential to excel.</p>
  <p>Best regards,<br>
  <strong>Wisdom Care Foundation Team</strong></p>
</div>
        </div>
        
        <div class="footer">
          <p>© 2025 Wisdom Care Foundation. All rights reserved.</p>
          <p>For support, contact: care@wisdomdigitaltech.com</p>
        </div>
      </div>
    </body>
    </html>
  `

  const textContent = `
    Registration Confirmed - Wisdom Care Foundation Scholarship
    
    Dear ${participantName},
    
    Congratulations! Your registration for the ${programName} mathematics scholarship competition has been confirmed.
    
    Registration Details:
    - Program: ${programName}
    - Registration Fee: ₦${registrationFee.toLocaleString()}
    - Payment Reference: ${paymentReference}
    - Status: Confirmed
    
    What's Next?
    1. Wait for the quiz period to begin
    2. You'll receive an email notification when the quiz opens
    3. Complete the 30-question mathematics quiz within 35 minutes
    4. Check the leaderboard for your results
    
    Important Reminders:
    - The quiz has anti-cheat protection - avoid switching tabs
    - You have only ONE attempt at the quiz
    - Ensure stable internet connection during the quiz
    - Top 4 participants win prizes totaling ₦400,000
    
    Good luck with your preparation!
    
    Best regards,
    Wisdom Care Foundation Team
    
    For support, contact: care@wisdomdigitaltech.com
  `

  return { htmlContent, textContent }
}

export function generateQuizStartNotificationEmail(
  participantName: string,
  programName: string,
  quizStartDate: Date,
  quizEndDate: Date,
  schoolName: string,
) {
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Quiz Now Available</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #38b2ac; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f8f9fa; }
        .footer { padding: 20px; text-align: center; color: #666; font-size: 14px; }
        .button { display: inline-block; background: #3182ce; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin: 10px 0; }
        .urgent { background: #fed7d7; padding: 15px; border-left: 4px solid #e53e3e; margin: 15px 0; }
        .countdown { background: #e6fffa; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🚀 Quiz is Now Live!</h1>
          <p>Mathematics Scholarship Competition</p>
        </div>
        
        <div class="content">
          <h2>Dear ${participantName},</h2>
          
          <div class="countdown">
            <h3>⏰ The Quiz is Now Available!</h3>
            <p><strong>Available Until:</strong> ${quizEndDate.toLocaleString()}</p>
          </div>
          
          <p>The mathematics scholarship quiz for <strong>${programName}</strong> is now live and ready for you to take!</p>
          
          <div class="urgent">
            <h3>⚠️ Important Instructions:</h3>
            <ul>
              <li><strong>Duration:</strong> 35 minutes once you start</li>
              <li><strong>Questions:</strong> 30 mathematics questions</li>
              <li><strong>Attempts:</strong> You get only ONE attempt</li>
              <li><strong>Anti-cheat:</strong> Do not switch tabs or leave the page</li>
              <li><strong>Scoring:</strong> Precise scoring with 3-decimal accuracy</li>
            </ul>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.NEXT_PUBLIC_BASE_URL}/quiz/${schoolName}/start" class="button" style="color: white; text-decoration: none;">
              🎯 Start Quiz Now
            </a>
          </div>
          
          <h3>Before You Begin:</h3>
          <ol>
            <li>Ensure you have a stable internet connection</li>
            <li>Find a quiet environment free from distractions</li>
            <li>Have scratch paper and pen ready for calculations</li>
            <li>Close all unnecessary browser tabs and applications</li>
            <li>Make sure your device is fully charged or plugged in</li>
          </ol>
          
          <p><strong>Remember:</strong> Top 4 participants will win prizes totaling ₦400,000!</p>
          
          <p>Best of luck! We're rooting for your success.</p>
          
          <p>Best regards,<br>
          <strong>Wisdom Care Foundation Team</strong></p>
        </div>
        
        <div class="footer">
          <p>© 2025 Wisdom Care Foundation. All rights reserved.</p>
          <p>For technical support during the quiz, contact: care@wisdomdigitaltech.com</p>
        </div>
      </div>
    </body>
    </html>
  `

  const textContent = `
    Quiz is Now Live! - Mathematics Scholarship Competition
    
    Dear ${participantName},
    
    The mathematics scholarship quiz for ${programName} is now live and ready for you to take!
    
    Available Until: ${quizEndDate.toLocaleString()}
    
    Important Instructions:
    - Duration: 35 minutes once you start
    - Questions: 30 mathematics questions
    - Attempts: You get only ONE attempt
    - Anti-cheat: Do not switch tabs or leave the page
    - Scoring: Precise scoring with 3-decimal accuracy
    
    Start Quiz: ${process.env.NEXT_PUBLIC_BASE_URL}/quiz/${schoolName}/start
    
    Before You Begin:
    1. Ensure you have a stable internet connection
    2. Find a quiet environment free from distractions
    3. Have scratch paper and pen ready for calculations
    4. Close all unnecessary browser tabs and applications
    5. Make sure your device is fully charged or plugged in
    
    Remember: Top 4 participants will win prizes totaling ₦400,000!
    
    Best of luck!
    
    Wisdom Care Foundation Team
    For technical support: care@wisdomdigitaltech.com
  `

  return { htmlContent, textContent }
}

export function generateResultsNotificationEmail(
  participantName: string,
  programName: string,
  finalScore: number,
  rank: number,
  totalParticipants: number,
  schoolName: string,
  userId: string,
) {
  const isWinner = rank <= 4
  const prizeAmounts = { 1: 250000, 2: 75000, 3: 50000, 4: 25000 }
  const prizeAmount = isWinner ? prizeAmounts[rank as keyof typeof prizeAmounts] : 0

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Quiz Results</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: ${isWinner ? "#38b2ac" : "#4a5568"}; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f8f9fa; }
        .footer { padding: 20px; text-align: center; color: #666; font-size: 14px; }
        .button { display: inline-block; background: #3182ce; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin: 10px 0; }
        .results { background: ${isWinner ? "#e6fffa" : "#edf2f7"}; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center; }
        .prize { background: #fed7d7; padding: 15px; border-left: 4px solid #38b2ac; margin: 15px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>${isWinner ? "🏆 Congratulations!" : "📊 Quiz Results"}</h1>
          <p>Mathematics Scholarship Competition</p>
        </div>
        
        <div class="content">
          <h2>Dear ${participantName},</h2>
          
          <p>Your results for the <strong>${programName}</strong> mathematics scholarship competition are now available!</p>
          
          <div class="results">
            <h3>Your Performance</h3>
            <p><strong>Final Score:</strong> ${finalScore.toFixed(3)} points</p>
            <p><strong>Your Rank:</strong> ${rank} out of ${totalParticipants} participants</p>
            ${isWinner ? `<p><strong>🎉 You're a Winner!</strong></p>` : ""}
          </div>
          
          ${
            isWinner
              ? `
            <div class="prize">
              <h3>🏆 Prize Information</h3>
              <p><strong>Position:</strong> ${rank === 1 ? "1st Place" : rank === 2 ? "2nd Place" : rank === 3 ? "3rd Place" : "4th Place"}</p>
              <p><strong>Prize Amount:</strong> ₦${prizeAmount.toLocaleString()}</p>
              <p>Click the button below to claim your prize by providing your bank details.</p>
              
              <div style="text-align: center; margin: 20px 0;">
                <a href="${process.env.NEXT_PUBLIC_BASE_URL}/quiz/${schoolName}/claim-prize?user_id=${userId}" class="button" style="color: white; text-decoration: none;">
                  💰 Claim Your Prize
                </a>
              </div>
            </div>
          `
              : `
            <p>While you didn't place in the top 4 this time, your participation in this competition demonstrates your commitment to academic excellence. Keep studying and preparing for future opportunities!</p>
          `
          }
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.NEXT_PUBLIC_BASE_URL}/quiz/${schoolName}/results/${userId}" class="button" style="color: white; text-decoration: none;">
              📋 View Detailed Results
            </a>
          </div>
          
          <div style="text-align: center; margin: 20px 0;">
            <a href="${process.env.NEXT_PUBLIC_BASE_URL}/quiz/${schoolName}/leaderboard" class="button" style="color: white; text-decoration: none; background: #4a5568;">
              🏅 View Full Leaderboard
            </a>
          </div>
          
          <p>Thank you for participating in the Wisdom Care Foundation Mathematics Scholarship Competition. Your dedication to academic excellence is commendable!</p>
          
          <p>Best regards,<br>
          <strong>Wisdom Care Foundation Team</strong></p>
        </div>
        
        <div class="footer">
          <p>© 2025 Wisdom Care Foundation. All rights reserved.</p>
          <p>For support, contact: care@wisdomdigitaltech.com</p>
        </div>
      </div>
    </body>
    </html>
  `

  const textContent = `
    Quiz Results - Mathematics Scholarship Competition
    
    Dear ${participantName},
    
    Your results for the ${programName} mathematics scholarship competition are now available!
    
    Your Performance:
    - Final Score: ${finalScore.toFixed(3)} points
    - Your Rank: ${rank} out of ${totalParticipants} participants
    ${isWinner ? `- You're a Winner! 🎉` : ""}
    
    ${
      isWinner
        ? `
    Prize Information:
    - Position: ${rank === 1 ? "1st Place" : rank === 2 ? "2nd Place" : rank === 3 ? "3rd Place" : "4th Place"}
    - Prize Amount: ₦${prizeAmount.toLocaleString()}
    
    Claim your prize: ${process.env.NEXT_PUBLIC_BASE_URL}/quiz/${schoolName}/claim-prize?user_id=${userId}
    `
        : `
    While you didn't place in the top 4 this time, your participation demonstrates your commitment to academic excellence. Keep preparing for future opportunities!
    `
    }
    
    View detailed results: ${process.env.NEXT_PUBLIC_BASE_URL}/quiz/${schoolName}/results/${userId}
    View leaderboard: ${process.env.NEXT_PUBLIC_BASE_URL}/quiz/${schoolName}/leaderboard
    
    Thank you for participating!
    
    Best regards,
    Wisdom Care Foundation Team
    
    For support: care@wisdomdigitaltech.com
  `

  return { htmlContent, textContent }
}
