const CATEGORIES = [
  { name: "Food", color: "#e76f51" },
  { name: "Transport", color: "#2a9d8f" },
  { name: "Housing", color: "#457b9d" },
  { name: "Bills", color: "#e9c46a" },
  { name: "Health", color: "#8d5a97" },
  { name: "Shopping", color: "#f4a261" },
  { name: "Entertainment", color: "#7b6d8d" },
  { name: "Other", color: "#6b7280" }
];

const expenses = [];
const STORAGE_KEY = "expense-tracker-expenses";

function formatRupees(amountPaise) {
  const rupees = Math.floor(amountPaise / 100);
  const paise = String(amountPaise % 100).padStart(2, "0");
  return `${rupees}.${paise}`;
}

function isValidDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const parsedDate = new Date(`${date}T00:00:00.000Z`);
  return !Number.isNaN(parsedDate.getTime()) &&
    parsedDate.toISOString().slice(0, 10) === date;
}

function parseAmountToPaise(amountText) {
  const normalizedAmount = String(amountText).trim();
  if (!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(normalizedAmount)) {
    return null;
  }

  const [rupeesText, paiseText = ""] = normalizedAmount.split(".");
  const amountPaise =
    Number(rupeesText || "0") * 100 +
    Number((paiseText + "00").slice(0, 2));

  if (!Number.isSafeInteger(amountPaise) || amountPaise <= 0) {
    return null;
  }

  return amountPaise;
}

function isStoredExpense(expense) {
  return expense !== null &&
    typeof expense === "object" &&
    typeof expense.description === "string" &&
    Number.isSafeInteger(expense.amountPaise) &&
    expense.amountPaise > 0 &&
    CATEGORIES.some((category) => category.name === expense.category) &&
    isValidDate(expense.date) &&
    expense.currency === "INR";
}

function loadExpenses() {
  try {
    const storedExpenses = localStorage.getItem(STORAGE_KEY);
    if (storedExpenses === null) {
      return [];
    }

    const parsedExpenses = JSON.parse(storedExpenses);
    if (!Array.isArray(parsedExpenses) || !parsedExpenses.every(isStoredExpense)) {
      throw new Error("Saved expense data has an invalid format.");
    }
    return parsedExpenses;
  } catch (error) {
    console.error("Could not load saved expenses.", error);
    errorMessage.textContent = "Saved expenses could not be loaded.";
    return [];
  }
}

function saveExpenses() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
    return "";
  } catch (error) {
    console.error("Could not save expenses.", error);
    return "Expenses could not be saved in this browser.";
  }
}

function populateCategoryDropdown() {
  const categorySelect = document.querySelector("#expense-category");
  categorySelect.replaceChildren();

  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Choose a category";
  categorySelect.append(placeholder);

  for (const category of CATEGORIES) {
    const option = document.createElement("option");
    option.value = category.name;
    option.textContent = category.name;
    categorySelect.append(option);
  }
}

function addExpense(desc, amountText, category, date) {
  if (!isValidDate(date)) {
    return "Enter a valid date.";
  }

  if (!CATEGORIES.some((item) => item.name === category)) {
    return "Choose a valid category.";
  }

  const amountPaise = parseAmountToPaise(amountText);
  if (amountPaise === null) {
    return "Enter an amount greater than zero with no more than two decimal places.";
  }

  const expense = {
    description: String(desc).trim(),
    amountPaise,
    category,
    date,
    currency: "INR"
  };
  expenses.push(expense);
  const saveError = saveExpenses();
  if (saveError) {
    expenses.pop();
    return saveError;
  }

  render();
  return "";
}

function render() {
  const expenseList = document.querySelector("#expense-list");
  const emptyListMessage = document.querySelector("#empty-list-message");
  const newestFirst = [...expenses].sort((a, b) => b.date.localeCompare(a.date));

  expenseList.replaceChildren();
  emptyListMessage.hidden = newestFirst.length > 0;

  let totalPaise = 0;
  const categoryTotals = new Map();

  for (const expense of newestFirst) {
    const item = document.createElement("li");
    const details = document.createElement("p");
    details.textContent =
      `${expense.date} | ${expense.category} | ₹${formatRupees(expense.amountPaise)}`;
    item.append(details);

    if (expense.description) {
      const description = document.createElement("p");
      description.textContent = expense.description;
      item.append(description);
    }

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => {
      if (!window.confirm("Delete this expense?")) {
        return;
      }

      const expenseIndex = expenses.indexOf(expense);
      if (expenseIndex === -1) {
        return;
      }

      const [deletedExpense] = expenses.splice(expenseIndex, 1);
      const saveError = saveExpenses();
      if (saveError) {
        expenses.splice(expenseIndex, 0, deletedExpense);
        render();
        errorMessage.textContent = saveError;
        return;
      }

      errorMessage.textContent = "";
      render();
    });
    item.append(deleteButton);
    expenseList.append(item);
    totalPaise += expense.amountPaise;
    categoryTotals.set(
      expense.category,
      (categoryTotals.get(expense.category) || 0) + expense.amountPaise
    );
  }

  document.querySelector("#summary-total").textContent =
    `₹${formatRupees(totalPaise)}`;
  document.querySelector("#summary-count").textContent = String(expenses.length);

  let topCategory = "-";
  let topCategoryPaise = 0;
  for (const [category, amountPaise] of categoryTotals) {
    if (amountPaise > topCategoryPaise) {
      topCategory = category;
      topCategoryPaise = amountPaise;
    }
  }
  document.querySelector("#summary-top-category").textContent = topCategory;
}

const expenseForm = document.querySelector("#expense-form");
const errorMessage = document.querySelector("#error-message");
const dateInput = document.querySelector("#expense-date");
const today = new Date();
dateInput.value = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0")
].join("-");

expenseForm.addEventListener("invalid", (event) => {
  errorMessage.textContent = event.target.validationMessage;
}, true);

expenseForm.addEventListener("submit", (event) => {
  event.preventDefault();
  errorMessage.textContent = addExpense(
    document.querySelector("#expense-description").value,
    document.querySelector("#expense-amount").value,
    document.querySelector("#expense-category").value,
    dateInput.value
  );
});

populateCategoryDropdown();
expenses.push(...loadExpenses());
render();