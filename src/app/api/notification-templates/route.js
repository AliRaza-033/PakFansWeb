import { NextResponse } from 'next/server';

const templates = {
  order_created: {
    name: 'Order Created',
    notificationId: 'order_created',
    email: {
      subject: '🎉 New Order Created - #{{orderNumber}}',
      html: `<div data-uid="019b8490-123c-7c3b-967f-2c251716565f" style="text-align: center;">
    <img src="https://assets.notificationapi.com/placeholder-logo.png" width="150" height="115" style="width: 150px; height: 115px;">
</div>
<h2 style="letter-spacing: 0px; text-transform: none; text-align: center; color: #2d5459;">
    🎉 New Order Created
</h2>
<p style="font-size: 16px; line-height: 1.6; color: #333;">
    A new order has been placed in the system:
</p>
<div style="background: #f8f9fa; border-left: 4px solid #39686d; padding: 20px; margin: 20px 0; border-radius: 4px;">
    <p style="margin: 8px 0; font-size: 15px;"><strong>Order Number:</strong> #{{orderNumber}}</p>
    <p style="margin: 8px 0; font-size: 15px;"><strong>Customer:</strong> {{customerName}}</p>
    <p style="margin: 8px 0; font-size: 15px;"><strong>Consumer No:</strong> {{consumerNo}}</p>
    <p style="margin: 8px 0; font-size: 15px;"><strong>Quantity:</strong> {{quantity}} fans</p>
    <p style="margin: 8px 0; font-size: 15px;"><strong>Total Amount:</strong> ₨{{totalAmount}}</p>
</div>
<p style="margin-bottom: 44px; text-align: center;">
    <a href="{{url}}" style="background: linear-gradient(135deg, #39686d 0%, #2d5459 100%); padding: 16px 32px; font-weight: 600; letter-spacing: 0.025em; box-shadow: rgba(79, 70, 229, 0.3) 0px 4px 14px 0px; color: white; text-decoration: none; display: inline-block; border-radius: 6px;">
    View Order Details →
  </a>
</p>
<hr style="background: linear-gradient(90deg, transparent 0%, #e2e8f0 20%, #e2e8f0 80%, transparent 100%); border: none; height: 2px;">
<p style="margin-bottom: 16px; font-size: 14px; line-height: 1.5; color: #868e96; text-align: center;">
    You are receiving this because you're part of Pak Fan management system.
</p>
<p style="text-align: center; font-size: 14px; line-height: 1.5;">
    <a href="{{notificationapi:unsubscribe_url}}" style="color:#868e96; text-decoration:none;">Unsubscribe</a>
</p>`
    },
    inApp: {
      title: '🎉 New Order #{{orderNumber}}',
      redirectUrl: '{{url}}'
    },
    webPush: {
      title: '🎉 New Order Created',
      message: 'Order #{{orderNumber}} for {{customerName}} - {{quantity}} fans (₨{{totalAmount}})',
      iconUrl: 'https://app.notificationapi.com/mstile-150x150.png',
      launchUrl: '{{url}}'
    },
    parameters: ['orderNumber', 'customerName', 'consumerNo', 'quantity', 'totalAmount', 'url']
  },

  order_dispatched: {
    name: 'Order Dispatched',
    notificationId: 'order_dispatched',
    email: {
      subject: '🚚 Order Dispatched - #{{orderNumber}}',
      html: `<div style="text-align: center;">
    <img src="https://assets.notificationapi.com/placeholder-logo.png" width="150" height="115" style="width: 150px; height: 115px;">
</div>
<h2 style="letter-spacing: 0px; text-transform: none; text-align: center; color: #2d5459;">
    🚚 Order Dispatched
</h2>
<p style="font-size: 16px; line-height: 1.6; color: #333;">
    An order has been dispatched:
</p>
<div style="background: #f8f9fa; border-left: 4px solid #39686d; padding: 20px; margin: 20px 0; border-radius: 4px;">
    <p style="margin: 8px 0; font-size: 15px;"><strong>Order Number:</strong> #{{orderNumber}}</p>
    <p style="margin: 8px 0; font-size: 15px;"><strong>Customer:</strong> {{customerName}}</p>
    <p style="margin: 8px 0; font-size: 15px;"><strong>Consumer No:</strong> {{consumerNo}}</p>
    <p style="margin: 8px 0; font-size: 15px;"><strong>Dispatch To:</strong> {{address}}</p>
</div>
<p style="margin-bottom: 44px; text-align: center;">
    <a href="{{url}}" style="background: linear-gradient(135deg, #39686d 0%, #2d5459 100%); padding: 16px 32px; font-weight: 600; letter-spacing: 0.025em; box-shadow: rgba(79, 70, 229, 0.3) 0px 4px 14px 0px; color: white; text-decoration: none; display: inline-block; border-radius: 6px;">
    Track Order →
  </a>
</p>
<hr style="background: linear-gradient(90deg, transparent 0%, #e2e8f0 20%, #e2e8f0 80%, transparent 100%); border: none; height: 2px;">
<p style="margin-bottom: 16px; font-size: 14px; line-height: 1.5; color: #868e96; text-align: center;">
    You are receiving this because you're part of Pak Fan management system.
</p>
<p style="text-align: center; font-size: 14px; line-height: 1.5;">
    <a href="{{notificationapi:unsubscribe_url}}" style="color:#868e96; text-decoration:none;">Unsubscribe</a>
</p>`
    },
    inApp: {
      title: '🚚 Order #{{orderNumber}} Dispatched',
      redirectUrl: '{{url}}'
    },
    webPush: {
      title: '🚚 Order Dispatched',
      message: 'Order #{{orderNumber}} for {{customerName}} dispatched to {{address}}',
      iconUrl: 'https://app.notificationapi.com/mstile-150x150.png',
      launchUrl: '{{url}}'
    },
    parameters: ['orderNumber', 'customerName', 'consumerNo', 'address', 'url']
  },

  order_installed: {
    name: 'Installation Complete',
    notificationId: 'order_installed',
    email: {
      subject: '✅ Installation Complete - Order #{{orderNumber}}',
      html: `<div style="text-align: center;">
    <img src="https://assets.notificationapi.com/placeholder-logo.png" width="150" height="115" style="width: 150px; height: 115px;">
</div>
<h2 style="letter-spacing: 0px; text-transform: none; text-align: center; color: #2d5459;">
    ✅ Installation Complete
</h2>
<p style="font-size: 16px; line-height: 1.6; color: #333;">
    Fan installation has been completed:
</p>
<div style="background: #f8f9fa; border-left: 4px solid #39686d; padding: 20px; margin: 20px 0; border-radius: 4px;">
    <p style="margin: 8px 0; font-size: 15px;"><strong>Order Number:</strong> #{{orderNumber}}</p>
    <p style="margin: 8px 0; font-size: 15px;"><strong>Customer:</strong> {{customerName}}</p>
    <p style="margin: 8px 0; font-size: 15px;"><strong>Consumer No:</strong> {{consumerNo}}</p>
    <p style="margin: 8px 0; font-size: 15px;"><strong>Quantity:</strong> {{quantity}} fans</p>
</div>
<p style="margin-bottom: 44px; text-align: center;">
    <a href="{{url}}" style="background: linear-gradient(135deg, #39686d 0%, #2d5459 100%); padding: 16px 32px; font-weight: 600; letter-spacing: 0.025em; box-shadow: rgba(79, 70, 229, 0.3) 0px 4px 14px 0px; color: white; text-decoration: none; display: inline-block; border-radius: 6px;">
    View Details →
  </a>
</p>
<hr style="background: linear-gradient(90deg, transparent 0%, #e2e8f0 20%, #e2e8f0 80%, transparent 100%); border: none; height: 2px;">
<p style="margin-bottom: 16px; font-size: 14px; line-height: 1.5; color: #868e96; text-align: center;">
    You are receiving this because you're part of Pak Fan management system.
</p>
<p style="text-align: center; font-size: 14px; line-height: 1.5;">
    <a href="{{notificationapi:unsubscribe_url}}" style="color:#868e96; text-decoration:none;">Unsubscribe</a>
</p>`
    },
    inApp: {
      title: '✅ Order #{{orderNumber}} Installed',
      redirectUrl: '{{url}}'
    },
    webPush: {
      title: '✅ Installation Complete',
      message: 'Order #{{orderNumber}} for {{customerName}} - {{quantity}} fans installed successfully',
      iconUrl: 'https://app.notificationapi.com/mstile-150x150.png',
      launchUrl: '{{url}}'
    },
    parameters: ['orderNumber', 'customerName', 'consumerNo', 'quantity', 'url']
  },

  scrap_recorded: {
    name: 'Scrap Recorded',
    notificationId: 'scrap_recorded',
    email: {
      subject: '♻️ Scrap Recorded - Order #{{orderNumber}}',
      html: `<div style="text-align: center;">
    <img src="https://assets.notificationapi.com/placeholder-logo.png" width="150" height="115" style="width: 150px; height: 115px;">
</div>
<h2 style="letter-spacing: 0px; text-transform: none; text-align: center; color: #2d5459;">
    ♻️ Scrap Recorded
</h2>
<p style="font-size: 16px; line-height: 1.6; color: #333;">
    Scrap amount has been recorded:
</p>
<div style="background: #f8f9fa; border-left: 4px solid #39686d; padding: 20px; margin: 20px 0; border-radius: 4px;">
    <p style="margin: 8px 0; font-size: 15px;"><strong>Order Number:</strong> #{{orderNumber}}</p>
    <p style="margin: 8px 0; font-size: 15px;"><strong>Customer:</strong> {{customerName}}</p>
    <p style="margin: 8px 0; font-size: 15px;"><strong>Consumer No:</strong> {{consumerNo}}</p>
    <p style="margin: 8px 0; font-size: 15px;"><strong>Scrap Amount:</strong> ₨{{scrapAmount}}</p>
</div>
<p style="margin-bottom: 44px; text-align: center;">
    <a href="{{url}}" style="background: linear-gradient(135deg, #39686d 0%, #2d5459 100%); padding: 16px 32px; font-weight: 600; letter-spacing: 0.025em; box-shadow: rgba(79, 70, 229, 0.3) 0px 4px 14px 0px; color: white; text-decoration: none; display: inline-block; border-radius: 6px;">
    View Details →
  </a>
</p>
<hr style="background: linear-gradient(90deg, transparent 0%, #e2e8f0 20%, #e2e8f0 80%, transparent 100%); border: none; height: 2px;">
<p style="margin-bottom: 16px; font-size: 14px; line-height: 1.5; color: #868e96; text-align: center;">
    You are receiving this because you're part of Pak Fan management system.
</p>
<p style="text-align: center; font-size: 14px; line-height: 1.5;">
    <a href="{{notificationapi:unsubscribe_url}}" style="color:#868e96; text-decoration:none;">Unsubscribe</a>
</p>`
    },
    inApp: {
      title: '♻️ Scrap Recorded - Order #{{orderNumber}}',
      redirectUrl: '{{url}}'
    },
    webPush: {
      title: '♻️ Scrap Recorded',
      message: 'Order #{{orderNumber}} - Scrap amount ₨{{scrapAmount}} recorded for {{customerName}}',
      iconUrl: 'https://app.notificationapi.com/mstile-150x150.png',
      launchUrl: '{{url}}'
    },
    parameters: ['orderNumber', 'customerName', 'consumerNo', 'scrapAmount', 'url']
  },

  payment_received: {
    name: 'Payment Receipt Uploaded',
    notificationId: 'payment_received',
    email: {
      subject: '💰 Payment Receipt Uploaded - Order #{{orderNumber}}',
      html: `<div style="text-align: center;">
    <img src="https://assets.notificationapi.com/placeholder-logo.png" width="150" height="115" style="width: 150px; height: 115px;">
</div>
<h2 style="letter-spacing: 0px; text-transform: none; text-align: center; color: #2d5459;">
    💰 Payment Receipt Uploaded
</h2>
<p style="font-size: 16px; line-height: 1.6; color: #333;">
    A payment receipt has been uploaded:
</p>
<div style="background: #f8f9fa; border-left: 4px solid #39686d; padding: 20px; margin: 20px 0; border-radius: 4px;">
    <p style="margin: 8px 0; font-size: 15px;"><strong>Order Number:</strong> #{{orderNumber}}</p>
    <p style="margin: 8px 0; font-size: 15px;"><strong>Customer:</strong> {{customerName}}</p>
    <p style="margin: 8px 0; font-size: 15px;"><strong>Consumer No:</strong> {{consumerNo}}</p>
    <p style="margin: 8px 0; font-size: 15px;"><strong>Receipts:</strong> {{receiptCount}} file(s)</p>
</div>
<p style="margin-bottom: 44px; text-align: center;">
    <a href="{{url}}" style="background: linear-gradient(135deg, #39686d 0%, #2d5459 100%); padding: 16px 32px; font-weight: 600; letter-spacing: 0.025em; box-shadow: rgba(79, 70, 229, 0.3) 0px 4px 14px 0px; color: white; text-decoration: none; display: inline-block; border-radius: 6px;">
    Review Receipt →
  </a>
</p>
<hr style="background: linear-gradient(90deg, transparent 0%, #e2e8f0 20%, #e2e8f0 80%, transparent 100%); border: none; height: 2px;">
<p style="margin-bottom: 16px; font-size: 14px; line-height: 1.5; color: #868e96; text-align: center;">
    You are receiving this because you're part of Pak Fan management system.
</p>
<p style="text-align: center; font-size: 14px; line-height: 1.5;">
    <a href="{{notificationapi:unsubscribe_url}}" style="color:#868e96; text-decoration:none;">Unsubscribe</a>
</p>`
    },
    inApp: {
      title: '💰 Payment Receipt - Order #{{orderNumber}}',
      redirectUrl: '{{url}}'
    },
    webPush: {
      title: '💰 Payment Receipt Uploaded',
      message: 'Order #{{orderNumber}} - {{receiptCount}} payment receipt(s) uploaded for {{customerName}}',
      iconUrl: 'https://app.notificationapi.com/mstile-150x150.png',
      launchUrl: '{{url}}'
    },
    parameters: ['orderNumber', 'customerName', 'consumerNo', 'receiptCount', 'url']
  }
};

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const format = searchParams.get('format') || 'html';
  const templateId = searchParams.get('template');

  // If specific template requested
  if (templateId && templates[templateId]) {
    return NextResponse.json({
      success: true,
      template: templates[templateId]
    });
  }

  // If JSON format requested
  if (format === 'json') {
    return NextResponse.json({
      success: true,
      templates,
      count: Object.keys(templates).length
    });
  }

  // Return HTML view
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Notification Templates - Pak Fan</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 20px;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            border-radius: 12px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            overflow: hidden;
        }
        .header {
            background: linear-gradient(135deg, #39686d 0%, #2d5459 100%);
            color: white;
            padding: 30px;
            text-align: center;
        }
        .header h1 { margin-bottom: 10px; font-size: 2em; }
        .header p { opacity: 0.9; }
        .content { padding: 30px; }
        .template-card {
            background: #f8f9fa;
            border-radius: 8px;
            padding: 25px;
            margin-bottom: 30px;
            border-left: 4px solid #39686d;
        }
        .template-card h2 {
            color: #2d5459;
            margin-bottom: 15px;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .template-id {
            background: #39686d;
            color: white;
            padding: 4px 12px;
            border-radius: 4px;
            font-size: 0.8em;
            font-weight: normal;
            font-family: 'Courier New', monospace;
        }
        .channel-section {
            background: white;
            padding: 20px;
            margin: 15px 0;
            border-radius: 6px;
            border: 1px solid #e2e8f0;
        }
        .channel-title {
            font-weight: bold;
            color: #39686d;
            margin-bottom: 12px;
            font-size: 1.1em;
        }
        .field {
            margin-bottom: 15px;
        }
        .field-label {
            font-weight: 600;
            color: #555;
            margin-bottom: 5px;
            font-size: 0.9em;
        }
        .field-value {
            background: #f1f5f9;
            padding: 12px;
            border-radius: 4px;
            font-family: 'Courier New', monospace;
            font-size: 0.9em;
            white-space: pre-wrap;
            word-break: break-word;
            border: 1px solid #e2e8f0;
            cursor: text;
            user-select: text;
            -webkit-user-select: text;
            -moz-user-select: text;
            -ms-user-select: text;
        }
        .copy-btn {
            background: #39686d;
            color: white;
            border: none;
            padding: 8px 16px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 0.85em;
            margin-top: 8px;
            transition: background 0.2s;
        }
        .copy-btn:hover { background: #2d5459; }
        .copy-btn:active { transform: scale(0.98); }
        .parameters {
            background: #fff3cd;
            padding: 15px;
            border-radius: 4px;
            margin-top: 15px;
            border: 1px solid #ffc107;
        }
        .parameters strong { color: #856404; }
        .param-tag {
            background: #ffc107;
            color: #000;
            padding: 2px 8px;
            border-radius: 3px;
            font-family: 'Courier New', monospace;
            font-size: 0.85em;
            margin: 2px;
            display: inline-block;
        }
        .instructions {
            background: #d1ecf1;
            border: 1px solid #bee5eb;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 30px;
        }
        .instructions h3 { color: #0c5460; margin-bottom: 10px; }
        .instructions ol { margin-left: 20px; }
        .instructions li { margin: 8px 0; }
        .footer {
            background: #f8f9fa;
            padding: 20px;
            text-align: center;
            color: #666;
            border-top: 1px solid #e2e8f0;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>📬 Notification Templates</h1>
            <p>Copy & paste these templates into NotificationAPI dashboard</p>
        </div>
        
        <div class="content">
            <div class="instructions">
                <h3>🚀 Setup Instructions</h3>
                <ol>
                    <li>Go to <strong>https://app.notificationapi.com/</strong></li>
                    <li>Navigate to <strong>Notifications → Templates</strong></li>
                    <li>For each template below, create a new notification with the Notification ID shown</li>
                    <li>Enable <strong>Email</strong>, <strong>In-App</strong>, and <strong>Web Push</strong> channels</li>
                    <li><strong>Option 1:</strong> Click the 📋 Copy button next to each field</li>
                    <li><strong>Option 2:</strong> Select text manually (triple-click or drag) and press Ctrl+C</li>
                    <li>Paste into NotificationAPI dashboard and save each template</li>
                </ol>
            </div>

            ${Object.entries(templates).map(([id, template]) => `
                <div class="template-card">
                    <h2>
                        ${template.name}
                        <span class="template-id">${template.notificationId}</span>
                    </h2>

                    <div class="channel-section">
                        <div class="channel-title">📧 EMAIL</div>
                        <div class="field">
                            <div class="field-label">Subject:</div>
                            <div class="field-value" id="email-subject-${id}">${template.email.subject}</div>
                            <button class="copy-btn" onclick="copyToClipboard('email-subject-${id}')">📋 Copy Subject</button>
                        </div>
                        <div class="field">
                            <div class="field-label">HTML Body:</div>
                            <div class="field-value" id="email-html-${id}">${template.email.html.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
                            <button class="copy-btn" onclick="copyToClipboard('email-html-${id}')">📋 Copy HTML</button>
                        </div>
                    </div>

                    <div class="channel-section">
                        <div class="channel-title">📱 IN-APP</div>
                        <div class="field">
                            <div class="field-label">Title:</div>
                            <div class="field-value" id="inapp-title-${id}">${template.inApp.title}</div>
                            <button class="copy-btn" onclick="copyToClipboard('inapp-title-${id}')">📋 Copy Title</button>
                        </div>
                        <div class="field">
                            <div class="field-label">Redirect URL:</div>
                            <div class="field-value" id="inapp-url-${id}">${template.inApp.redirectUrl}</div>
                            <button class="copy-btn" onclick="copyToClipboard('inapp-url-${id}')">📋 Copy URL</button>
                        </div>
                    </div>

                    <div class="channel-section">
                        <div class="channel-title">🔔 WEB PUSH</div>
                        <div class="field">
                            <div class="field-label">Title:</div>
                            <div class="field-value" id="push-title-${id}">${template.webPush.title}</div>
                            <button class="copy-btn" onclick="copyToClipboard('push-title-${id}')">📋 Copy Title</button>
                        </div>
                        <div class="field">
                            <div class="field-label">Message:</div>
                            <div class="field-value" id="push-message-${id}">${template.webPush.message}</div>
                            <button class="copy-btn" onclick="copyToClipboard('push-message-${id}')">📋 Copy Message</button>
                        </div>
                        <div class="field">
                            <div class="field-label">Icon URL:</div>
                            <div class="field-value" id="push-icon-${id}">${template.webPush.iconUrl}</div>
                            <button class="copy-btn" onclick="copyToClipboard('push-icon-${id}')">📋 Copy Icon URL</button>
                        </div>
                        <div class="field">
                            <div class="field-label">Launch URL:</div>
                            <div class="field-value" id="push-launch-${id}">${template.webPush.launchUrl}</div>
                            <button class="copy-btn" onclick="copyToClipboard('push-launch-${id}')">📋 Copy Launch URL</button>
                        </div>
                    </div>

                    <div class="parameters">
                        <strong>Parameters (automatically filled by backend):</strong><br>
                        ${template.parameters.map(param => `<span class="param-tag">{{${param}}}</span>`).join('')}
                    </div>
                </div>
            `).join('')}
        </div>

        <div class="footer">
            <p>💡 <strong>Tip:</strong> Access as JSON: <code>?format=json</code> | Get specific template: <code>?template=order_created</code></p>
        </div>
    </div>

    <script>
        function copyToClipboard(elementId) {
            const element = document.getElementById(elementId);
            const text = element.textContent;
            const btn = event.target;
            
            // Create temporary textarea for reliable copying
            const textarea = document.createElement('textarea');
            textarea.value = text;
            textarea.style.position = 'fixed';
            textarea.style.opacity = '0';
            document.body.appendChild(textarea);
            textarea.select();
            
            try {
                document.execCommand('copy');
                const originalText = btn.textContent;
                btn.textContent = '✅ Copied!';
                btn.style.background = '#28a745';
                
                setTimeout(() => {
                    btn.textContent = originalText;
                    btn.style.background = '#39686d';
                }, 2000);
            } catch (err) {
                alert('Copy failed. Please select and copy manually (Ctrl+C)');
            } finally {
                document.body.removeChild(textarea);
            }
        }
        
        // Enable manual selection on field-value divs
        document.addEventListener('DOMContentLoaded', () => {
            const fields = document.querySelectorAll('.field-value');
            fields.forEach(field => {
                field.style.cursor = 'text';
                field.style.userSelect = 'text';
                field.title = 'Click copy button or select text manually (Ctrl+C)';
            });
        });
    </script>
</body>
</html>
  `;

  return new NextResponse(html, {
    headers: {
      'Content-Type': 'text/html',
    },
  });
}
