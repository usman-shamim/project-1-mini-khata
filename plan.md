# plan.md: HOW we will build it

## Files
(What does each file do?)

- `index.html`: the page. Markup and CSS only, kept simple and phone-friendly. Three parts: the "Add customer" form, the customer cards, and one message bar for success/error text. Loads `logic.js` then `ui.js` with normal `<script>` tags.
- `logic.js`: the rules only (R1–R7). No DOM, no `localStorage`, no `document`. Returns `{ ok, error }` objects.
- `ui.js`: buttons, rendering and saving. Reads/writes `localStorage`. Keeps the phone field to digits only while it is typed, so the rules never see letters. Calls `logic.js`; never decides a rule itself (it only prints `error` from refused results).
- `tests.js`: T1–T8 stay exactly as given. My own tests go at the bottom, after the existing `// MY TESTS` comment, as T9, T10, ...
- `tests.html`, `test-tool.js`: not changed.

## Data
(What do we save, and what does it look like?)

Saved under `localStorage["mini-khata"]` as JSON, written on every accepted change and read once on page load:

```js
{
  version: 1,
  customers: [
    {
      name: "Ahmed",
      phone: "0300-1",
      limit: 5000,
      entries: [
        { kind: "udhaar",  amount: 1500, date: "2026-12-01" },
        { kind: "payment", amount: 500,  date: "2026-12-02" }
      ]
    }
  ]
}
```

- Balance is never stored; it is always computed from `entries` (sum of udhaar minus sum of payment).
- `version` exists so the shape can change later (e.g. R8) without guessing what old data is.
- `createKhata(savedData)` accepts the parsed object above, or nothing. Anything missing/corrupted means an empty khata; it must never throw.
- `getData()` returns exactly the shape above; `ui.js` passes `JSON.stringify` of it to `localStorage`.
- Phone is trimmed and is the unique key. Name is trimmed.

## Functions
(Which function follows which rule?)

- `createKhata(savedData)` (R7): loads or starts empty. Validates the shape defensively; drops what it cannot read.
- `addCustomer({ name, phone, limit })` (R1, R6): checks name, phone, duplicate phone, whole-number limit > 0. Nothing is added unless every check passes.
- `addUdhaar(phone, amount, date)` (R2, R3, R4, R6): checks customer exists, amount is a whole number > 0, and `balance + amount <= limit`. Pushes an entry only after all checks.
- `addPayment(phone, amount, date)` (R2, R3, R5, R6): checks customer exists, amount is a whole number > 0, and `amount <= balance`. Pushes an entry only after all checks.
- `getBalance(phone)` (R3): sums the entries; 0 for an unknown phone.
- `getData()` (R7): deep copy of the customers, so callers cannot mutate internal state.
- `deleteLastEntry(phone)` (R10, R6): removes the newest entry of that customer. Refuses when there is nothing to undo, or when removing a payment would take the balance above the limit. Removes only after all checks pass.
- `ui.js` (R7, R8, R9, R10): on load, `createKhata(JSON.parse(localStorage[...]))`; after each `ok: true`, save and re-render; after `ok: false`, show `error` and change nothing. Prints the total from `getBalance` over every customer, filters the list by name or phone, and asks for a confirm before calling `deleteLastEntry`.

## How we will test
- Open `tests.html` in the browser: it must say all tests passed (T1–T8 plus my own).
- My own tests (bottom of `tests.js`), one per risk not covered by T1–T8: empty name, duplicate phone after trimming, decimal amount, payment equal to the balance, payment on a 0 balance, unknown phone, and `createKhata(getData())` still giving the same balance (the refresh case, R7).
- Manual check in `index.html`: add a customer, add udhaar, receive a payment, refuse a payment over the balance, then refresh the page and confirm the same balance is shown.
- Backing up the refresh check: clear `localStorage` in DevTools, reload, and confirm the page starts empty without an error.
- Change 1 by hand: two customers with balances make the total line match their sum; typing part of a name or phone narrows the list and the total stays; "Undo last" removes only the newest entry and a refused undo leaves everything as it was.
