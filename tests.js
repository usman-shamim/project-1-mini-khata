// The 8 given tests. Do not change them. Add your own at the bottom.
function shop() { const k = createKhata(); accepted(k.addCustomer({ name: "Ahmed", phone: "0300-1", limit: 5000 }), "Add customer"); return k; }

test("T1 (R3) Udhaar of 1,500 makes the balance 1,500", () => {
  const k = shop(); accepted(k.addUdhaar("0300-1", 1500, "2026-12-01")); equal(k.getBalance("0300-1"), 1500, "Balance");
});
test("T2 (R3) Payment of 500 makes the balance 1,000", () => {
  const k = shop(); k.addUdhaar("0300-1", 1500, "2026-12-01"); accepted(k.addPayment("0300-1", 500, "2026-12-02")); equal(k.getBalance("0300-1"), 1000, "Balance");
});
test("T3 (R1) The same phone number twice is refused", () => {
  const k = shop(); refused(k.addCustomer({ name: "Sara", phone: "0300-1", limit: 3000 }), "Second customer");
});
test("T4 (R2) Amounts of 0 and -100 are refused", () => {
  const k = shop(); refused(k.addUdhaar("0300-1", 0, "2026-12-01"), "Amount 0"); refused(k.addUdhaar("0300-1", -100, "2026-12-01"), "Amount -100"); equal(k.getBalance("0300-1"), 0, "Balance");
});
test("T5 (R4) Udhaar exactly up to the limit is accepted", () => {
  const k = shop(); k.addUdhaar("0300-1", 4000, "2026-12-01"); accepted(k.addUdhaar("0300-1", 1000, "2026-12-02")); equal(k.getBalance("0300-1"), 5000, "Balance");
});
test("T6 (R4, R6) Rs 1 above the limit is refused and the balance stays the same", () => {
  const k = shop(); k.addUdhaar("0300-1", 5000, "2026-12-01"); refused(k.addUdhaar("0300-1", 1, "2026-12-02")); equal(k.getBalance("0300-1"), 5000, "Balance");
});
test("T7 (R5) A payment bigger than the balance is refused", () => {
  const k = shop(); k.addUdhaar("0300-1", 1000, "2026-12-01"); refused(k.addPayment("0300-1", 1001, "2026-12-02")); equal(k.getBalance("0300-1"), 1000, "Balance");
});
test("T8 (R3) Two customers have separate balances", () => {
  const k = shop(); accepted(k.addCustomer({ name: "Sara", phone: "0300-2", limit: 3000 })); k.addUdhaar("0300-1", 700, "2026-12-01"); k.addUdhaar("0300-2", 200, "2026-12-01");
  equal(k.getBalance("0300-1"), 700, "Ahmed"); equal(k.getBalance("0300-2"), 200, "Sara");
});

// MY TESTS (write these after the client change)
test("T9 (R1) A customer with a blank name is refused", () => {
  refused(createKhata().addCustomer({ name: "   ", phone: "0300-3", limit: 1000 }), "Blank name");
});
test("T10 (R1) A decimal limit is refused", () => {
  refused(createKhata().addCustomer({ name: "Ali", phone: "0300-3", limit: 500.5 }), "Decimal limit");
});
test("T11 (R2) A decimal amount is refused", () => {
  const k = shop(); refused(k.addUdhaar("0300-1", 100.5, "2026-12-01"), "Decimal amount"); equal(k.getBalance("0300-1"), 0, "Balance");
});
test("T12 (R5) A payment equal to the balance is accepted", () => {
  const k = shop(); k.addUdhaar("0300-1", 800, "2026-12-01"); accepted(k.addPayment("0300-1", 800, "2026-12-02")); equal(k.getBalance("0300-1"), 0, "Balance");
});
test("T13 (R5, R6) A payment on a zero balance is refused", () => {
  const k = shop(); refused(k.addPayment("0300-1", 1, "2026-12-02"), "Payment on zero"); equal(k.getBalance("0300-1"), 0, "Balance");
});
test("T14 (R3, R6) An unknown phone is refused and changes nothing", () => {
  const k = shop(); refused(k.addUdhaar("0999", 100, "2026-12-01"), "Unknown udhaar"); refused(k.addPayment("0999", 100, "2026-12-01"), "Unknown payment"); equal(k.getBalance("0999"), 0, "Unknown balance");
});
test("T15 (R7) The saved data rebuilds the same balance", () => {
  const k = shop(); k.addUdhaar("0300-1", 1200, "2026-12-01"); k.addPayment("0300-1", 200, "2026-12-02");
  const reopened = createKhata(k.getData()); equal(reopened.getBalance("0300-1"), 1000, "Balance after reload");
});
test("T16 (R10) Undo removes only the last entry", () => {
  const k = shop(); k.addUdhaar("0300-1", 1500, "2026-12-01"); k.addUdhaar("0300-1", 500, "2026-12-02");
  accepted(k.deleteLastEntry("0300-1"), "Undo last udhaar"); equal(k.getBalance("0300-1"), 1500, "Balance");
});
test("T17 (R10, R6) Undo that would cross the limit is refused", () => {
  const loaded = createKhata({ customers: [{ name: "Ahmed", phone: "0300-1", limit: 5000, entries: [
    { kind: "udhaar", amount: 5000, date: "2026-12-01" }, { kind: "payment", amount: 1000, date: "2026-12-02" },
    { kind: "udhaar", amount: 2000, date: "2026-12-03" }, { kind: "payment", amount: 500, date: "2026-12-04" }] }] });
  refused(loaded.deleteLastEntry("0300-1"), "Undo past the limit"); equal(loaded.getBalance("0300-1"), 5500, "Balance");
});
test("T18 (R10, R6) Undo with no entries is refused", () => {
  const k = shop(); refused(k.deleteLastEntry("0300-1"), "Nothing to undo"); equal(k.getBalance("0300-1"), 0, "Balance");
});
