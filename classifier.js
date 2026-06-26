function extractNormalizedText(message) {
  return (message || '').trim().toLowerCase();
}

function classifyTicket(message) {
  const text = extractNormalizedText(message);

  const phishingPatterns = [
    /otp/, /pin/, /password/, /passcode/, /verification code/, /secret code/, /scam/, /social engineering/, /someone called/i,
    /someone asked/i, /called asking/i, /asking for my/i, /share .*otp/i, /share .*pin/i
  ];

  const wrongTransferPatterns = [
    /wrong number/, /wrong account/, /wrong recipient/, /wrong person/, /sent .*wrong/, /transfer .*wrong/, /paid .*wrong/, /to a wrong/i
  ];

  const paymentFailedPatterns = [
    /payment failed/, /payment didn't/, /payment did not/, /transaction failed/, /failed transaction/, /could not pay/, /not go through/, /balance .*deducted/, /deducted .*balance/, /charged .*failed/, /paid .*but/, /failed .*payment/
  ];

  const refundPatterns = [
    /refund/, /money back/, /return .*money/, /reimburse/, /charge back/, /reverse .*payment/, /cancel.*payment/, /changed my mind/, /please refund/, /want .*refund/
  ];

  const isPhishing = phishingPatterns.some((pattern) => pattern.test(text));
  if (isPhishing) {
    return {
      case_type: 'phishing_or_social_engineering',
      severity: 'critical',
      department: 'fraud_risk',
      confidence: 0.95,
      summary: 'Customer reports a suspicious request for OTP/PIN or describes possible phishing activity.'
    };
  }

  const isWrongTransfer = wrongTransferPatterns.some((pattern) => pattern.test(text));
  const isPaymentFailed = paymentFailedPatterns.some((pattern) => pattern.test(text));
  const isRefundRequest = refundPatterns.some((pattern) => pattern.test(text));

  let case_type = 'other';
  let severity = 'low';
  let department = 'customer_support';
  let confidence = 0.75;
  let summary = 'Customer reports an issue that needs support attention.';

  if (isWrongTransfer) {
    case_type = 'wrong_transfer';
    severity = /small|minor|light/.test(text) ? 'medium' : 'high';
    department = 'dispute_resolution';
    confidence = 0.9;
    summary = 'Customer reports money was sent to the wrong recipient and requests help recovering it.';
  } else if (isPaymentFailed) {
    case_type = 'payment_failed';
    severity = /deducted|charged|lost|money .*deducted|balance .*deducted/.test(text) ? 'high' : 'medium';
    department = 'payments_ops';
    confidence = 0.88;
    summary = 'Customer reports a failed payment or transaction issue and needs resolution.';
  } else if (isRefundRequest) {
    case_type = 'refund_request';
    severity = /urgent|asap|immediately|wrong|unauthorized|fraud/.test(text) ? 'medium' : 'low';
    department = severity === 'low' ? 'customer_support' : 'dispute_resolution';
    confidence = 0.85;
    summary = 'Customer is requesting a refund for a recent transaction.';
  } else {
    case_type = 'other';
    severity = /urgent|problem|issue|crash|error/.test(text) ? 'medium' : 'low';
    department = 'customer_support';
    confidence = 0.76;
    if (/crash|not working|failed to open|error/.test(text)) {
      summary = 'Customer reports a technical issue with the app or service.';
    } else {
      summary = 'Customer message does not match a specific payment or fraud category and needs support review.';
    }
  }

  return {
    case_type,
    severity,
    department,
    confidence,
    summary
  };
}

module.exports = {
  classifyTicket
};
