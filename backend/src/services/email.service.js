import transporter from '../config/email.js';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Send RFP to selected vendors via email
 * @param {Object} rfp - RFP details
 * @param {Array} vendors - Array of vendor objects
 * @returns {Promise<Object>} Send results
 */
export async function sendRFPToVendors(rfp, vendors) {
    try {
        const emailPromises = vendors.map(async (vendor) => {
            const emailHtml = generateRFPEmailTemplate(rfp, vendor);

            const mailOptions = {
                from: process.env.EMAIL_FROM,
                to: vendor.email,
                subject: `RFP: ${rfp.title}`,
                html: emailHtml,
            };

            try {
                const info = await transporter.sendMail(mailOptions);
                return {
                    vendorId: vendor.id,
                    vendorName: vendor.name,
                    email: vendor.email,
                    success: true,
                    messageId: info.messageId,
                };
            } catch (error) {
                return {
                    vendorId: vendor.id,
                    vendorName: vendor.name,
                    email: vendor.email,
                    success: false,
                    error: error.message,
                };
            }
        });

        const results = await Promise.all(emailPromises);

        return {
            totalSent: results.filter(r => r.success).length,
            totalFailed: results.filter(r => !r.success).length,
            details: results,
        };
    } catch (error) {
        console.error('Error sending RFP emails:', error);
        throw new Error('Failed to send RFP emails');
    }
}

/**
 * Generate professional HTML email template for RFP
 * @param {Object} rfp - RFP details
 * @param {Object} vendor - Vendor details
 * @returns {string} HTML email content
 */
function generateRFPEmailTemplate(rfp, vendor) {
    const requirements = rfp.requirements || {};
    const items = requirements.items || [];

    return `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 8px 8px 0 0; }
    .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
    .section { margin-bottom: 25px; }
    .section-title { color: #667eea; font-weight: bold; margin-bottom: 10px; font-size: 16px; }
    .item-table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    .item-table th { background: #667eea; color: white; padding: 10px; text-align: left; }
    .item-table td { padding: 10px; border-bottom: 1px solid #e5e7eb; }
    .highlight { background: #fef3c7; padding: 15px; border-left: 4px solid #f59e0b; margin: 15px 0; }
    .footer { text-align: center; margin-top: 20px; color: #6b7280; font-size: 14px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1 style="margin: 0;">Request for Proposal</h1>
      <p style="margin: 10px 0 0 0; opacity: 0.9;">${rfp.title}</p>
    </div>
    
    <div class="content">
      <p>Dear ${vendor.contactPerson || vendor.name},</p>
      
      <p>We are inviting you to submit a proposal for the following procurement requirement:</p>
      
      <div class="section">
        <div class="section-title">📋 Project Description</div>
        <p>${rfp.description}</p>
      </div>
      
      ${items.length > 0 ? `
      <div class="section">
        <div class="section-title">📦 Required Items</div>
        <table class="item-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Quantity</th>
              <th>Specifications</th>
            </tr>
          </thead>
          <tbody>
            ${items.map(item => `
              <tr>
                <td><strong>${item.name}</strong></td>
                <td>${item.quantity}</td>
                <td>${item.specifications || 'As specified'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      ` : ''}
      
      ${rfp.budget ? `
      <div class="section">
        <div class="section-title">💰 Budget</div>
        <p><strong>$${rfp.budget.toLocaleString()}</strong></p>
      </div>
      ` : ''}
      
      ${requirements.deadline ? `
      <div class="section">
        <div class="section-title">⏰ Delivery Deadline</div>
        <p>${requirements.deadline}</p>
      </div>
      ` : ''}
      
      ${requirements.paymentTerms ? `
      <div class="section">
        <div class="section-title">💳 Payment Terms</div>
        <p>${requirements.paymentTerms}</p>
      </div>
      ` : ''}
      
      ${requirements.warrantyRequirements ? `
      <div class="section">
        <div class="section-title">🛡️ Warranty Requirements</div>
        <p>${requirements.warrantyRequirements}</p>
      </div>
      ` : ''}
      
      ${requirements.specialRequirements ? `
      <div class="section">
        <div class="section-title">⚡ Special Requirements</div>
        <p>${requirements.specialRequirements}</p>
      </div>
      ` : ''}
      
      <div class="highlight">
        <strong>📧 How to Respond:</strong><br>
        Please reply to this email with your proposal including:
        <ul style="margin: 10px 0;">
          <li>Detailed pricing breakdown</li>
          <li>Delivery timeline</li>
          <li>Payment terms</li>
          <li>Warranty information</li>
          <li>Any additional terms or conditions</li>
        </ul>
      </div>
      
      <p>We look forward to receiving your proposal.</p>
      
      <p>Best regards,<br>
      <strong>Procurement Team</strong></p>
      
      <div class="footer">
        <p>This is an automated email from the RFP Management System</p>
      </div>
    </div>
  </div>
</body>
</html>
  `;
}

export default { sendRFPToVendors };
