# @saas-forge/sms-simulator

Development SMS webhook simulator for Better Auth phone OTP flows.

## Usage

```bash
pnpm --filter @saas-forge/sms-simulator dev
```

Open:

```text
http://localhost:3025
```

Configure the API to send SMS webhooks to:

```text
SMS_WEBHOOK_URL=http://localhost:3025/sms
```

## Endpoints

- `GET /health`: health check
- `GET /`: message inbox UI
- `GET /messages`: list captured SMS messages
- `DELETE /messages`: clear messages
- `POST /sms`: receive SMS webhook payload
- `POST /webhook/sms`: alias for `POST /sms`

Expected payload:

```json
{
  "phoneNumber": "+85291234567",
  "code": "123456",
  "template": "login",
  "signName": "SaaS Forge"
}
```

If `SMS_SIMULATOR_TOKEN` is set, requests must include:

```text
Authorization: Bearer <token>
```
