// The rules only (R1-R7). No DOM, no localStorage.

function isWholeNumberAboveZero(value) {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

function createKhata(savedData) {
  const customers = [];
  const saved = savedData && Array.isArray(savedData.customers) ? savedData.customers : [];

  saved.forEach(function (customer) {
    if (!customer || typeof customer.phone !== "string") return;
    if (typeof customer.name !== "string" || !customer.name.trim()) return;
    if (!isWholeNumberAboveZero(customer.limit)) return;

    const phone = customer.phone.trim();
    if (!phone) return;
    if (customers.some(function (known) { return known.phone === phone; })) return;

    customers.push({
      name: customer.name.trim(),
      phone: phone,
      limit: customer.limit,
      entries: Array.isArray(customer.entries) ? customer.entries : []
    });
  });

  function find(phone) {
    if (typeof phone !== "string") return null;
    const wanted = phone.trim();
    return customers.filter(function (customer) { return customer.phone === wanted; })[0] || null;
  }

  function balanceOf(customer) {
    return customer.entries.reduce(function (sum, entry) {
      return entry.kind === "udhaar" ? sum + entry.amount : sum - entry.amount;
    }, 0);
  }

  return {
    addCustomer: function (details) {
      const name = details && typeof details.name === "string" ? details.name.trim() : "";
      const phone = details && typeof details.phone === "string" ? details.phone.trim() : "";
      const limit = details ? details.limit : undefined;

      if (!name) return { ok: false, error: "Enter a name." };
      if (!phone) return { ok: false, error: "Enter a phone number." };
      if (find(phone)) return { ok: false, error: "This phone number already belongs to another customer." };
      if (!isWholeNumberAboveZero(limit)) return { ok: false, error: "Limit must be a whole number above 0." };

      customers.push({ name: name, phone: phone, limit: limit, entries: [] });
      return { ok: true };
    },

    addUdhaar: function (phone, amount, date) {
      const customer = find(phone);
      if (!customer) return { ok: false, error: "Customer not found." };
      if (!isWholeNumberAboveZero(amount)) return { ok: false, error: "Amount must be a whole number above 0." };

      const balance = balanceOf(customer);
      if (balance + amount > customer.limit) {
        return {
          ok: false,
          error: "Limit would be crossed: balance Rs " + balance + ", limit Rs " + customer.limit + ", udhaar Rs " + amount + "."
        };
      }

      customer.entries.push({ kind: "udhaar", amount: amount, date: date });
      return { ok: true };
    },

    addPayment: function (phone, amount, date) {
      const customer = find(phone);
      if (!customer) return { ok: false, error: "Customer not found." };
      if (!isWholeNumberAboveZero(amount)) return { ok: false, error: "Amount must be a whole number above 0." };

      const balance = balanceOf(customer);
      if (amount > balance) {
        return { ok: false, error: "Payment is more than the balance (Rs " + balance + ")." };
      }

      customer.entries.push({ kind: "payment", amount: amount, date: date });
      return { ok: true };
    },

    getBalance: function (phone) {
      const customer = find(phone);
      return customer ? balanceOf(customer) : 0;
    },

    deleteLastEntry: function (phone) {
      const customer = find(phone);
      if (!customer) return { ok: false, error: "Customer not found." };

      const last = customer.entries[customer.entries.length - 1];
      if (!last) return { ok: false, error: "Nothing to undo for " + customer.name + "." };

      if (last.kind === "payment" && balanceOf(customer) + last.amount > customer.limit) {
        return { ok: false, error: "Cannot undo: balance would cross the limit (Rs " + customer.limit + ")." };
      }

      customer.entries.pop();
      return { ok: true };
    },

    getData: function () {
      return {
        version: 1,
        customers: customers.map(function (customer) {
          return {
            name: customer.name,
            phone: customer.phone,
            limit: customer.limit,
            entries: customer.entries.map(function (entry) {
              return { kind: entry.kind, amount: entry.amount, date: entry.date };
            })
          };
        })
      };
    }
  };
}
