# spec.md: WHAT we are building

## Goal
A small shop owner in Karachi keeps udhaar (credit) in a paper khata and makes mistakes. This page replaces the paper: it records every udhaar and payment per customer, enforces the shop's limits, and shows who owes how much. One page, one shop, no login.

## Features
- Add a customer (name, phone, udhaar limit)
- Add udhaar
- Receive a payment
- Show every customer with their balance
- Each customer is shown as a card: name, phone, balance and limit, with "Add udhaar" and "Receive payment" buttons on the card (no transaction history view, no photo)
- A total line: "You are owed Rs X", the sum of every customer's balance
- A search box that narrows the list by name or phone
- "Undo last" on a customer, to remove a mistyped udhaar or payment

## Rules
(Use the same numbers as client-brief.md.)

- R1: A customer needs a name, a phone number and an udhaar limit (whole rupees, above 0). Two customers cannot have the same phone number.
- R2: Udhaar and payment amounts are whole rupees, more than 0.
- R3: Balance = all udhaar minus all payments. Each customer has a separate balance.
- R4: New udhaar cannot take the balance above the limit. Exactly at the limit is allowed.
- R5: A payment cannot be more than the balance.
- R6: If something is refused, nothing changes and the page shows a clear message.
- R7: The data is still there after refreshing the page.
- R8: The page shows "You are owed Rs X", the total of all customer balances. It updates after every accepted change and is never narrowed by the search box.
- R9: The search box filters the visible customers by name or phone, ignoring case and spaces around the text. An empty search shows every customer. Searching never changes data.
- R10: The last udhaar or payment on a customer can be removed after a confirm, to fix a mistake. Removing a udhaar always lowers the balance. Removing a payment cannot take the balance above the limit; that undo is refused with a clear message and the entry stays.

## Edge cases
(What can go wrong? What should the app do then?)

- Empty or whitespace-only name: refused, "Enter a name."
- Empty or whitespace-only phone: refused, "Enter a phone number."
- Phone is digits only on the page: letters, spaces, dashes and symbols are stripped as they are typed, so a phone with text in it cannot be saved. The saved phone is digits only and a leading 0 is kept. `logic.js` still stores the exact string it is given, because the given tests call it directly with "0300-1".
- Phone already used by another customer (after trimming): refused, "This phone number already belongs to another customer."
- Limit is 0, negative, a decimal (e.g. 500.5) or not a number: refused, "Limit must be a whole number above 0."
- Amount is 0, negative, a decimal (e.g. 100.5) or not a number: refused, "Amount must be a whole number above 0."
- Udhaar or payment for a phone that has no customer: refused, "Customer not found."
- Udhaar that would take the balance above the limit: refused with both numbers in the message, e.g. "Limit would be crossed: balance Rs 4,800, limit Rs 5,000, udhaar Rs 300."
- Udhaar that brings the balance exactly to the limit: accepted.
- Payment after a payment: room under the limit is freed again, so new udhaar up to the limit is accepted.
- Payment equal to the balance: accepted, balance becomes 0.
- Payment on a balance of 0: refused, "Payment is more than the balance (Rs 0)."
- Two customers with the same name but different phones: allowed (phone is the identifier).
- The date is a text field pre-filled with today, editable by the shop owner; a missing date falls back to today.
- Saved data is missing, empty or corrupted (bad JSON): the page starts with an empty khata and does not crash.
- Long names or phones: allowed, must not break the card layout.
- After a refusal the balance, the customer list and saved data stay exactly as before (R6); a refusal is never saved.
- After every accepted change the data is saved immediately, so closing the tab right after a change keeps it (R7).
- Search with no match: the list is empty and says "No customer matches "xyz"."; the total line still shows the full amount owed.
- Search matches part of a name or phone, in any case: "ahm" finds "Ahmed", "000" finds "0300-1".
- Undo on a customer with no entries: refused, "Nothing to undo for Ahmed."
- Undo a payment that would take the balance above the limit: refused, "Cannot undo: balance would cross the limit (Rs 5,000)." The entry stays and nothing is saved.
- The undo confirm names the entry first: "Undo udhaar of Rs 500 on 2026-12-10?" Cancelling changes nothing.

## Not included
(What are we NOT building?)

- Login, online payment, SMS.
- Photo of the customer (dropped from the first draft of the feature list).
- Editing a customer, deleting a customer, or removing any entry other than the last one.
- Showing transaction history per customer (balance only).
- Export, print, multiple shops, sync across devices.
- Checking that a phone number is real, reachable or the right length; the page only insists it is digits.

## Change log
- Version 1: planned the app and wrote the spec, plan and tasks.
- Change 1 (R8–R10): total amount owed, search by name or phone, undo the last entry.

## Assumptions to confirm
- UI text is English, using the words already in the brief (Udhaar, Payment, Balance, Limit).
- The date on udhaar/payment is a visible field pre-filled with today, not hidden.
- Nothing beyond R1–R10 is reserved for now (tests.js has an unused T9 stub; it stays unused).
