// Buttons, rendering and saving (R7). Rules live in logic.js.

var STORAGE_KEY = "mini-khata";
var khata = createKhata(readSaved());
var list = document.getElementById("customers");
var emptyNote = document.getElementById("empty");
var message = document.getElementById("message");
var addForm = document.getElementById("add-form");
var phoneInput = document.getElementById("phone");
var total = document.getElementById("total");
var search = document.getElementById("search");

phoneInput.addEventListener("input", function () {
  var digits = phoneInput.value.replace(/\D/g, "");
  if (digits !== phoneInput.value) phoneInput.value = digits;
});

function readSaved() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch (error) {
    return undefined;
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(khata.getData()));
  } catch (error) {
    showMessage("Data could not be saved in this browser. Keep the page open.", "error");
  }
}

function today() {
  var now = new Date();
  return now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
}

function rupees(value) {
  return "Rs " + value.toLocaleString("en-US");
}

function showMessage(text, kind) {
  message.textContent = text;
  message.className = "message" + (kind ? " " + kind : "");
}

function render() {
  var customers = khata.getData().customers;
  var query = search.value.trim().toLowerCase();
  var owed = customers.reduce(function (sum, customer) {
    return sum + khata.getBalance(customer.phone);
  }, 0);
  total.textContent = "You are owed " + rupees(owed);

  var visible = customers.slice().reverse().filter(function (customer) {
    return !query || customer.name.toLowerCase().indexOf(query) > -1 || customer.phone.toLowerCase().indexOf(query) > -1;
  });

  list.textContent = "";
  emptyNote.hidden = visible.length > 0;
  emptyNote.textContent = query
    ? "No customer matches \"" + query + "\"."
    : "No customers yet. Add the first one above.";

  visible.forEach(function (customer) {
    list.appendChild(customerRow(customer));
  });
}

function customerRow(customer) {
  var item = document.createElement("li");
  item.className = "customer";

  var who = document.createElement("div");
  who.className = "who";
  var name = document.createElement("p");
  name.className = "name";
  name.textContent = customer.name;
  var phone = document.createElement("p");
  phone.className = "phone";
  phone.textContent = customer.phone;
  who.append(name, phone);

  var money = document.createElement("div");
  money.className = "money";
  var balance = document.createElement("p");
  balance.className = "balance";
  balance.textContent = rupees(khata.getBalance(customer.phone));
  var limit = document.createElement("p");
  limit.className = "limit";
  limit.textContent = "limit " + rupees(customer.limit);
  money.append(balance, limit);

  item.append(who, money, actions(customer));
  if (customer.entries.length) item.appendChild(undoRow(customer));
  return item;
}

function undoRow(customer) {
  var wrap = document.createElement("div");
  wrap.className = "undo-row";

  var last = customer.entries[customer.entries.length - 1];
  var what = (last.kind === "udhaar" ? "udhaar" : "payment") + " of " + rupees(last.amount) + " on " + last.date;

  var button = document.createElement("button");
  button.type = "button";
  button.className = "undo";
  button.textContent = "Undo last";
  button.addEventListener("click", function () {
    if (!confirm("Undo " + what + "?")) return;

    var result = khata.deleteLastEntry(customer.phone);
    if (!result.ok) {
      showMessage(result.error, "error");
      return;
    }

    save();
    render();
    showMessage("Undid " + what + ".", "ok");
  });

  wrap.appendChild(button);
  return wrap;
}

function actions(customer) {
  var form = document.createElement("form");
  form.className = "action";

  var amountId = "amount-" + customer.phone.replace(/[^a-z0-9]/gi, "");
  var amountLabel = document.createElement("label");
  amountLabel.className = "visually-hidden";
  amountLabel.htmlFor = amountId;
  amountLabel.textContent = "Amount for " + customer.name;

  var amount = document.createElement("input");
  amount.id = amountId;
  amount.name = "amount";
  amount.type = "number";
  amount.min = "1";
  amount.step = "1";
  amount.inputMode = "numeric";
  amount.placeholder = "Amount";
  amount.required = true;

  var dateId = "date-" + customer.phone.replace(/[^a-z0-9]/gi, "");
  var dateLabel = document.createElement("label");
  dateLabel.className = "visually-hidden";
  dateLabel.htmlFor = dateId;
  dateLabel.textContent = "Date for " + customer.name;

  var date = document.createElement("input");
  date.id = dateId;
  date.name = "date";
  date.type = "date";
  date.value = today();

  var udhaar = document.createElement("button");
  udhaar.type = "submit";
  udhaar.value = "udhaar";
  udhaar.textContent = "Add udhaar";

  var payment = document.createElement("button");
  payment.type = "submit";
  payment.value = "payment";
  payment.className = "secondary";
  payment.textContent = "Receive payment";

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var isPayment = event.submitter && event.submitter.value === "payment";
    var value = Number(amount.value);
    var day = date.value || today();
    var result = isPayment
      ? khata.addPayment(customer.phone, value, day)
      : khata.addUdhaar(customer.phone, value, day);

    if (!result.ok) {
      showMessage(result.error, "error");
      amount.focus();
      return;
    }

    save();
    render();
    showMessage(isPayment
      ? "Payment of " + rupees(value) + " recorded for " + customer.name + "."
      : "Udhaar of " + rupees(value) + " added for " + customer.name + ".", "ok");
  });

  form.append(amountLabel, amount, dateLabel, date, udhaar, payment);
  return form;
}

search.addEventListener("input", render);

addForm.addEventListener("submit", function (event) {
  event.preventDefault();
  var result = khata.addCustomer({
    name: document.getElementById("name").value,
    phone: document.getElementById("phone").value,
    limit: Number(document.getElementById("limit").value)
  });

  if (!result.ok) {
    showMessage(result.error, "error");
    return;
  }

  save();
  render();
  showMessage("Customer added.", "ok");
  addForm.reset();
  document.getElementById("name").focus();
});

render();
