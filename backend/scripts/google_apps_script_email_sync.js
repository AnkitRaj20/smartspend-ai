/**
 * Google Apps Script — Automated Gmail-to-Finoryx Transaction Sync
 *
 * Setup (2 minutes):
 * 1. Open https://script.google.com and create a new project.
 * 2. Paste this file into Code.gs.
 * 3. In Project Settings -> Script Properties, add:
 *    - WEBHOOK_URL: https://your-backend-domain.com/api/webhooks/email-expense
 *    - WEBHOOK_SECRET: <your EMAIL_WEBHOOK_SECRET>
 *    - USER_INBOUND_TOKEN: <your token from Finoryx Settings -> Auto Email Import>
 * 4. Run `syncTransactionEmails` once to grant Gmail permissions, then add a
 *    Time-driven trigger (every 5 minutes) calling `syncTransactionEmails`.
 */

const PROCESSED_LABEL_NAME = 'Finoryx-Synced';

function syncTransactionEmails() {
  const props = PropertiesService.getScriptProperties();
  const webhookUrl = props.getProperty('WEBHOOK_URL');
  const webhookSecret = props.getProperty('WEBHOOK_SECRET');
  const userToken = props.getProperty('USER_INBOUND_TOKEN');

  if (!webhookUrl || !userToken) {
    throw new Error('Missing WEBHOOK_URL or USER_INBOUND_TOKEN in Script Properties.');
  }

  let label = GmailApp.getUserLabelByName(PROCESSED_LABEL_NAME);
  if (!label) {
    label = GmailApp.createLabel(PROCESSED_LABEL_NAME);
  }

  // Bank-agnostic query for transaction alerts & receipts from the last 2 days
  const query = `newer_than:2d -label:${PROCESSED_LABEL_NAME} (debited OR credited OR "UPI" OR "spent" OR "amount received" OR "payment of" OR "order confirmation")`;
  const threads = GmailApp.search(query, 0, 25);

  for (const thread of threads) {
    const messages = thread.getMessages();
    let allSucceeded = true;

    for (const msg of messages) {
      const payload = {
        messageId: msg.getId(),
        from: msg.getFrom(),
        to: msg.getTo(),
        subject: msg.getSubject(),
        text: msg.getPlainBody(),
        html: msg.getBody(),
        receivedAt: msg.getDate().toISOString(),
        userToken: userToken,
      };

      const response = UrlFetchApp.fetch(webhookUrl, {
        method: 'post',
        contentType: 'application/json',
        headers: {
          'x-webhook-secret': webhookSecret || '',
          'x-user-token': userToken,
        },
        payload: JSON.stringify(payload),
        muteHttpExceptions: true,
      });

      const code = response.getResponseCode();
      if (code < 200 || code >= 300) {
        Logger.log('Webhook error (' + code + '): ' + response.getContentText());
        allSucceeded = false;
      }
    }

    if (allSucceeded) {
      thread.addLabel(label);
    }
  }
}

