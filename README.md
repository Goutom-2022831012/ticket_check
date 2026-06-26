# Ticket Sorter Service

A small Node.js web service that classifies finance support tickets into case type, severity, department, and summary for a fast human review.

## Endpoints

- `GET /health`
  - Response: `{ status: 'ok', uptime_seconds, timestamp }`
- `POST /sort-ticket`
  - Request body:
    ```json
    {
      "ticket_id": "T-001",
      "channel": "app",
      "locale": "en",
      "message": "I sent 5000 taka to a wrong number this morning, please help me get it back"
    }
    ```
  - Response body:
    ```json
    {
      "ticket_id": "T-001",
      "case_type": "wrong_transfer",
      "severity": "high",
      "department": "dispute_resolution",
      "agent_summary": "Customer reports money was sent to the wrong recipient and requests help recovering it.",
      "human_review_required": false,
      "confidence": 0.9
    }
    ```

## Installation

```bash
cd c:\Users\ASUS\OneDrive\Desktop\Ticket
npm install
```

## Run

```bash
npm start
```

The service listens on port `3000` by default, or a port set by `PORT`.

## Notes

- The classifier is rule-based and uses message text patterns.
- `human_review_required` is `true` for phishing cases or critical severity.
- The summary never asks the customer to share PIN, OTP, password, or full card numbers.
