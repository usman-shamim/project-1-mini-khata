# tasks.md: small steps in order

Write 5 to 8 tasks. Each one needs its rule numbers and a check.

- [x] Task 1 (R1, R3, R7): In `logic.js`, write `createKhata(savedData)` loading the data shape from plan.md (empty when bad or missing), plus `addCustomer({ name, phone, limit })` with all R1 checks and `getData()`. Check: open `tests.html`, T3 passes and every other test still runs; adding a customer with a blank name or limit 0 is refused with a message.
- [x] Task 2 (R2, R3, R4, R6): Add `addUdhaar(phone, amount, date)` and the balance sum behind `getBalance(phone)`. Check: T1, T4, T5, T6 pass in `tests.html`.
- [x] Task 3 (R2, R3, R5, R6): Add `addPayment(phone, amount, date)`. Check: T2 and T7 pass in `tests.html`.
- [x] Task 4 (R3, R6): Handle unknown phones and the exact-limit / zero-balance cases in the three add functions; make every refusal leave the data untouched. Check: T8 passes, plus a payment equal to the balance is accepted and a payment on a 0 balance is refused.
- [x] Task 5 (R1): Build the "Add customer" form and the message bar in `index.html` + `ui.js`, wire the button, render each customer card (name, phone, balance, limit), and keep the phone field to digits only as it is typed. Check: in the browser a new customer appears straight away; a duplicate phone shows the error text and adds nothing; typing "03a0-1" leaves "0301".
- [x] Task 6 (R2, R4, R5, R6): Add "Add udhaar" and "Receive payment" on each card, with an amount field and a date field pre-filled with today; show the refusal messages from `logic.js`. Check: a udhaar over the limit and a payment over the balance both show a clear message and leave the balance as it was.
- [x] Task 7 (R7): Save to `localStorage` after every accepted change and load it on page start; handle missing or corrupted saved data without an error. Check: add a customer and an udhaar, refresh the page, and the same balances are still there; clear `localStorage`, reload, and the page starts empty.
- [x] Task 8 (R1, R2, R6, R7): Add my own tests T9 onward at the bottom of `tests.js` (blank name, decimal amount, payment equal to balance, unknown phone, `createKhata(getData())` round trip) and finish the page styling in `index.html`. Check: `tests.html` says all tests passed and the page is usable on a phone-width window.

## Change 1: total owed, search, undo last (R8, R9, R10)

- [x] Task 9 (R8): Add the "You are owed Rs X" line in `index.html` + `ui.js`, summed with `getBalance` over every customer and refreshed after each change. Check: two customers with balances make the line equal their sum, and it does not change when the search box is used.
- [x] Task 10 (R9): Add the search box above the list; filter by name or phone, case-insensitive, trimmed; empty search shows all. Check: "ahm" shows only Ahmed; "000" matches phones containing 000; a search with no match says "No customer matches ..." while the total stays.
- [x] Task 11 (R10, R6): Add `deleteLastEntry(phone)` in `logic.js` and an "Undo last" button in `ui.js` that confirms the entry first; refuse when there is nothing to undo or when removing a payment crosses the limit. Check: T16, T17 and T18 pass in `tests.html`, and a refused undo leaves the balance and saved data unchanged.
