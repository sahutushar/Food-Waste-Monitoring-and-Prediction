import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

interface WasteAlertParams {
  userEmail: string;
  adminEmails: string[];
  foodItem: string;
  preparedQuantity: string;
  wasteQuantity: string;
  date: string;
}

export async function sendWasteAlertEmail({
  userEmail,
  adminEmails,
  foodItem,
  preparedQuantity,
  wasteQuantity,
  date,
}: WasteAlertParams) {
  if (!process.env.RESEND_API_KEY) {
    console.warn('RESEND_API_KEY is not set. Skipping email alert.');
    return;
  }

  const prep = parseFloat(preparedQuantity);
  const waste = parseFloat(wasteQuantity);
  const threshold = Number(process.env.WASTE_THRESHOLD ?? 50);
  if (waste < threshold) return; // respect env threshold
  const pct = prep > 0 ? ((waste / prep) * 100).toFixed(1) : '0';

  const htmlContent = `
    <div style="font-family: sans-serif; max-w-xl mx-auto p-4 border rounded-xl">
      <h2 style="color: #ef4444;">Food Waste Alert ⚠️</h2>
      <p>A high food waste entry has been logged into the FoodSense AI system.</p>
      
      <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
        <tr style="border-bottom: 1px solid #eee;">
          <td style="padding: 10px 0; color: #666;"><strong>Date:</strong></td>
          <td style="padding: 10px 0;">${date}</td>
        </tr>
        <tr style="border-bottom: 1px solid #eee;">
          <td style="padding: 10px 0; color: #666;"><strong>Food Item:</strong></td>
          <td style="padding: 10px 0; font-weight: bold;">${foodItem}</td>
        </tr>
        <tr style="border-bottom: 1px solid #eee;">
          <td style="padding: 10px 0; color: #666;"><strong>Prepared:</strong></td>
          <td style="padding: 10px 0;">${preparedQuantity} units</td>
        </tr>
        <tr style="border-bottom: 1px solid #eee;">
          <td style="padding: 10px 0; color: #666;"><strong>Wasted:</strong></td>
          <td style="padding: 10px 0; color: #ef4444; font-weight: bold;">${wasteQuantity} units (${pct}%)</td>
        </tr>
        <tr>
          <td style="padding: 10px 0; color: #666;"><strong>Logged By:</strong></td>
          <td style="padding: 10px 0;">${userEmail}</td>
        </tr>
      </table>
      
      <p style="margin-top: 30px; font-size: 12px; color: #999;">
        This is an automated alert from FoodSense AI.
      </p>
    </div>
  `;

  try {
    // In production, the 'from' email should be a verified domain.
    // onboarding@resend.dev is for testing.
    await resend.emails.send({
      from: 'FoodSense Alerts <onboarding@resend.dev>',
      to: [userEmail, ...adminEmails],
      subject: `🚨 Food Waste Alert: ${foodItem} (${pct}% wasted)`,
      html: htmlContent,
    });
    console.log('Waste alert email sent successfully.');
  } catch (error) {
    console.error('Failed to send waste alert email:', error);
  }
}
