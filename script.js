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
const NEXT_ID_STORAGE_KEY = "expense-tracker-next-id";
let nextExpenseId = 1;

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
    (expense.currency === "INR" || expense.currency === "USD");
}

function loadExpenses() {
  let storedExpenses;
  let storedCounter;
  try {
    storedExpenses = localStorage.getItem(STORAGE_KEY);
    storedCounter = localStorage.getItem(NEXT_ID_STORAGE_KEY);
  } catch (error) {
    console.error("Could not load saved expenses.", error);
    errorMessage.textContent = "Saved expenses could not be loaded.";
    return [];
  }

  let parsedData = null;
  if (storedExpenses !== null) {
    try {
      parsedData = JSON.parse(storedExpenses);
    } catch (error) {
      console.error("Saved expenses contain invalid JSON.", error);
      errorMessage.textContent = "Saved expenses could not be read; invalid entries were skipped.";
    }
  }

  const legacyData = Array.isArray(parsedData);
  let parsedList = storedExpenses === null || parsedData === null
    ? []
    : legacyData
      ? parsedData
      : parsedData && parsedData.expenses;
  let needsSave = legacyData || (storedExpenses !== null && parsedData === null);
  if (!Array.isArray(parsedList)) {
    parsedList = [];
    needsSave = true;
    if (storedExpenses !== null && parsedData !== null) {
      errorMessage.textContent = "Saved expenses had an invalid format; invalid entries were skipped.";
    }
  }

  const validExpenses = [];
  const seenIds = new Set();
  let maxId = 0;
  for (const expense of parsedList) {
    if (!isStoredExpense(expense)) {
      needsSave = true;
      continue;
    }

    if (expense.id === undefined && legacyData) {
      validExpenses.push({ ...expense });
      needsSave = true;
      continue;
    }

    if (!Number.isSafeInteger(expense.id) || expense.id <= 0 || seenIds.has(expense.id)) {
      needsSave = true;
      continue;
    }

    seenIds.add(expense.id);
    maxId = Math.max(maxId, expense.id);
    validExpenses.push(expense);
  }

  const parsedCounter = Number(storedCounter);
  const storedNextId = legacyData || parsedData === null
    ? NaN
    : parsedData && parsedData.nextId;
  const nextIdCandidates = [maxId + 1];
  if (Number.isSafeInteger(parsedCounter) && parsedCounter > 0) {
    nextIdCandidates.push(parsedCounter);
  }
  if (Number.isSafeInteger(storedNextId) && storedNextId > 0) {
    nextIdCandidates.push(storedNextId);
  }
  nextExpenseId = Math.max(...nextIdCandidates);
  if ((storedExpenses !== null || storedCounter !== null) &&
      (!Number.isSafeInteger(parsedCounter) || parsedCounter < nextExpenseId)) {
    needsSave = true;
  }

  for (const expense of validExpenses) {
    if (expense.id === undefined) {
      expense.id = nextExpenseId;
      nextExpenseId += 1;
    }
  }

  if (!Number.isSafeInteger(nextExpenseId)) {
    errorMessage.textContent = "No safe expense ID is available.";
    return [];
  }

  if (needsSave) {
    expenses.push(...validExpenses);
    const saveError = saveExpenses();
    if (saveError) {
      errorMessage.textContent = saveError;
    }
    return [];
  }

  return validExpenses;
}

function saveExpenses(nextId = nextExpenseId) {
  try {
    localStorage.setItem(NEXT_ID_STORAGE_KEY, String(nextId));
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      expenses,
      nextId
    }));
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

  if (!Number.isSafeInteger(nextExpenseId) || nextExpenseId <= 0 ||
      !Number.isSafeInteger(nextExpenseId + 1)) {
    return "No more unique expense IDs are available.";
  }

  const expense = {
    id: nextExpenseId,
    description: String(desc).trim(),
    amountPaise,
    category,
    date,
    currency: "INR"
  };
  expenses.push(expense);
  const previousNextId = nextExpenseId;
  nextExpenseId += 1;
  const saveError = saveExpenses();
  if (saveError) {
    expenses.pop();
    nextExpenseId = Math.max(nextExpenseId, previousNextId + 1);
    return saveError;
  }
  render();
  return "";
}

function renderChart() {
  const canvas = document.querySelector("#expense-chart");
  const context = canvas.getContext("2d");
  if (!context) {
    errorMessage.textContent = "The expense chart could not be displayed.";
    return;
  }

  canvas.style.width = "100%";
  canvas.style.height = "320px";
  const width = Math.max(240, canvas.clientWidth);
  const pixelRatio = window.devicePixelRatio || 1;
  const chartExpenses = expenses.filter((expense) =>
    expense.date.slice(5, 7) === monthFilter.value
  );
  const currencyTotals = new Map();

  for (const expense of chartExpenses) {
    if (!currencyTotals.has(expense.currency)) {
      currencyTotals.set(expense.currency, new Map());
    }
    const totals = currencyTotals.get(expense.currency);
    totals.set(
      expense.category,
      (totals.get(expense.category) || 0) + expense.amountPaise
    );
  }

  const currencies = ["INR", "USD"].filter((currency) => currencyTotals.has(currency));
  const chartRows = currencies.flatMap((currency) =>
    CATEGORIES
      .filter((category) => currencyTotals.get(currency).has(category.name))
      .map((category) => ({ category, currency }))
  );
  const rowHeight = 30;
  const groupHeadingHeight = 26;
  const groupGaps = Math.max(0, currencies.length - 1) * 12;
  const chartHeight = chartRows.length === 0
    ? 240
    : Math.max(240, 24 + chartRows.length * rowHeight +
      currencies.length * groupHeadingHeight + groupGaps);

  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(chartHeight * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  context.clearRect(0, 0, width, chartHeight);
  context.fillStyle = "#1f2937";
  context.font = "14px Arial, Helvetica, sans-serif";

  if (chartRows.length === 0) {
    context.fillText("No expenses for this month.", 0, 24);
    return;
  }

  const labelWidth = Math.min(150, Math.max(110, width * 0.3));
  const valueWidth = 86;
  const barWidth = Math.max(30, width - labelWidth - valueWidth - 12);
  let y = 20;

  for (const currency of currencies) {
    const totals = currencyTotals.get(currency);
    const maxAmount = Math.max(...totals.values());
    context.fillStyle = "#1f2937";
    context.font = "bold 14px Arial, Helvetica, sans-serif";
    context.fillText(currency, 0, y);
    y += groupHeadingHeight;

    for (const category of CATEGORIES) {
      const amountPaise = totals.get(category.name);
      if (amountPaise === undefined) {
        continue;
      }

      const barLength = (amountPaise / maxAmount) * barWidth;
      context.fillStyle = "#1f2937";
      context.font = "13px Arial, Helvetica, sans-serif";
      context.fillText(category.name, 0, y + 14);
      context.fillStyle = category.color;
      context.fillRect(labelWidth, y + 4, barLength, 16);
      context.fillStyle = "#1f2937";
      context.fillText(
        `${currency === "INR" ? "₹" : "$"}${formatRupees(amountPaise)}`,
        labelWidth + barWidth + 8,
        y + 14
      );
      y += rowHeight;
    }

    y += 12;
  }
}

function render() {
  const expenseList = document.querySelector("#expense-list");
  const emptyListMessage = document.querySelector("#empty-list-message");
  const newestFirst = [...expenses].sort((a, b) => b.date.localeCompare(a.date));

  expenseList.replaceChildren();
  emptyListMessage.hidden = newestFirst.length > 0;

  const currencyTotals = new Map([["INR", 0], ["USD", 0]]);
  const categoryTotals = new Map();

  for (const expense of newestFirst) {
    const item = document.createElement("li");
    const details = document.createElement("p");
    const currencySymbol = expense.currency === "INR" ? "₹" : "$";
    details.textContent =
      `${expense.date} | ${expense.category} | ${currencySymbol}${formatRupees(expense.amountPaise)}`;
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

      const expenseIndex = expenses.findIndex((item) => item.id === expense.id);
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
    currencyTotals.set(
      expense.currency,
      currencyTotals.get(expense.currency) + expense.amountPaise
    );
    if (!categoryTotals.has(expense.category)) {
      categoryTotals.set(expense.category, new Map());
    }
    const categoryCurrencyTotals = categoryTotals.get(expense.category);
    categoryCurrencyTotals.set(
      expense.currency,
      (categoryCurrencyTotals.get(expense.currency) || 0) + expense.amountPaise
    );
  }

  const totalLabels = ["INR", "USD"]
    .filter((currency) => currencyTotals.get(currency) > 0)
    .map((currency) =>
      `${currency === "INR" ? "₹" : "$"}${formatRupees(currencyTotals.get(currency))}`
    );
  document.querySelector("#summary-total").textContent =
    totalLabels.length > 0 ? totalLabels.join(" · ") : "₹0.00";
  document.querySelector("#summary-count").textContent = String(expenses.length);

  const topCategories = ["INR", "USD"].flatMap((currency) => {
    let topCategory = "";
    let topCategoryPaise = 0;
    for (const [category, totals] of categoryTotals) {
      const amountPaise = totals.get(currency) || 0;
      if (amountPaise > topCategoryPaise) {
        topCategory = category;
        topCategoryPaise = amountPaise;
      }
    }

    return topCategory
      ? [currencyTotals.get("INR") > 0 && currencyTotals.get("USD") > 0
        ? `${topCategory} (${currency})`
        : topCategory]
      : [];
  });
  document.querySelector("#summary-top-category").textContent =
    topCategories.length > 0 ? topCategories.join(" · ") : "-";
  renderChart();
}

const expenseForm = document.querySelector("#expense-form");
const errorMessage = document.querySelector("#error-message");
const dateInput = document.querySelector("#expense-date");
const monthFilter = document.querySelector("#month-filter");
const today = new Date();
dateInput.value = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0")
].join("-");
monthFilter.value = String(today.getMonth() + 1).padStart(2, "0");
monthFilter.addEventListener("change", renderChart);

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