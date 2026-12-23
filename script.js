const CATEGORIES = [
  { name: "Food", color: "#e76f51" },
  { name: "Transport", color: "#2a9d8f" },
  { name: "Housing", color: "#457b9d" },
  { name: "Bills", color: "#e9c46a" },
  { name: "Health", color: "#8d5a97" },
  { name: "Shopping", color: "#f4a261" }
];

const expenses = [];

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

function render() {
  const expenseList = document.querySelector("#expense-list");
  const emptyListMessage = document.querySelector("#empty-list-message");
  const newestFirst = [...expenses].sort((a, b) => b.date.localeCompare(a.date));

  expenseList.replaceChildren();
  emptyListMessage.hidden = newestFirst.length > 0;

  for (const expense of newestFirst) {
    const item = document.createElement("li");
    const details = document.createElement("p");
    details.textContent = `${expense.date} | ${expense.category} | ${expense.amount}`;
    item.append(details);

    if (expense.description) {
      const description = document.createElement("p");
      description.textContent = expense.description;
      item.append(description);
    }

    expenseList.append(item);
  }
}

populateCategoryDropdown();
render();