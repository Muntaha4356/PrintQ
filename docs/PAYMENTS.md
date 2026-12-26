# PrintQ – Payments Context

## Prototype (now)

- Payment is **mocked** in the prototype: after reviewing the order, the student taps "Pay", sees a short processing state with fake EasyPaisa / JazzCash / Card options, a




nd the order is created as `paid`.
- No real network calls, no credentials, no fees. This keeps the demo free and offline.

## Future integration (planned, not required now)

- EasyPaisa / JazzCash integration is listed in the technical requirements.
- For the academic demo, use their **sandbox/test credentials** only — free; no real merchant fees.
- A real merchant account involves transaction/merchant fees (see cost review), so it is explicitly out of scope for this stage.
- Payment gateway logic must live entirely in the backend (`apps/api`); the frontend only starts the payment and shows status.
- Webhook/confirmation should mark the order `paid` only after trusted verification (mock always succeeds in prototype).

## Constraints

- No paid APIs or subscriptions.
- Never store card/wallet credentials.
- Order history records a mock payment reference id.
