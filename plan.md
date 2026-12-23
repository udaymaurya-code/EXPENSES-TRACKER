# Expense Tracker Implementation Plan

Build the app in small increments. After each step, open `index.html` directly
in a browser and complete that step's check before moving on. Use only HTML,
CSS, and JavaScript; do not add a server or external library.

## 1. Create the page foundation

Create the basic page structure, document title, and main app heading. Keep the
page readable with simple default browser styling.

**Browser check:** Open `index.html`. The page loads without an error and shows
the Expense Tracker heading.

## 2. Add the expense form and month filter

Add labeled inputs for date, optional description, category, amount, and
currency (INR or USD), along with a month/year filter and visible Add and
Export buttons. Include the specified category choices.

**Browser check:** Open `index.html`. Every control is visible, labeled, and
usable; the date, category, amount, and currency are marked as required.

## 3. Validate and add expenses

Add the form behavior to validate required values and amounts, then add valid
expenses to an in-memory list. Show a clear message when input is invalid.

**Browser check:** Open `index.html`; blank required fields, zero, negative,
and over-precision amounts are rejected. A valid INR or USD expense is added,
including when its optional description is blank.

## 4. Display and delete expenses

Render saved-in-memory expenses with date, description when present, category,
amount, currency, and a delete control. Sort the visible list newest date
first; show an empty-state message when there are no matching expenses.

**Browser check:** Open `index.html`, add expenses on different dates, confirm
newest-first ordering, delete one, and confirm it disappears.

## 5. Filter by month

Select the current month on first load and filter the expense list by the
expense date whenever the user changes month or year. Keep expenses from other
months saved in the in-memory list.

**Browser check:** Open `index.html`, add expenses dated in two different
months, switch the filter, and confirm only the chosen month's expenses show.

## 6. Save expenses in the browser

Persist expenses in browser local storage and load them when the page opens.
Keep the month filter's list view consistent with the saved data.

**Browser check:** Open `index.html`, add an expense, refresh the page, and
confirm it remains. Delete it and refresh again to confirm it stays deleted.

## 7. Add the category bar chart

Show totals by category for the selected month. Keep INR and USD totals
separate, identify each currency clearly, and provide an empty state when the
month has no expenses. Do not convert or combine currencies.

**Browser check:** Open `index.html`, add multiple same-category expenses in
one currency and confirm their total; add the same category in the other
currency and confirm it is represented separately. Change months and confirm
the chart follows the filter.

## 8. Export the selected month to CSV

Download a CSV with the required header and columns, including only expenses in
the selected month. Export numeric amounts without currency symbols and include
a separate currency value. Escape commas, quotes, and line breaks in text.

**Browser check:** Open `index.html`, export a populated month and inspect the
downloaded CSV for the header, selected-month rows, and correct currency. Test
a description containing a comma, quote, or line break. Confirm an empty month
shows a message and does not download a data file.

## 9. Improve usability and presentation

Add clear spacing, responsive layout, readable chart labels, and visible
validation, success, and empty-state messages. Ensure controls have associated
labels and can be used with a keyboard.

**Browser check:** Open `index.html` at a wide and narrow browser size. Confirm
the form, list, chart, and messages remain readable and controls are
keyboard-accessible.

## 10. Run the full acceptance check

Check the finished app against the requirements and test cases in `spec.md`.
Fix any issues found without changing the specified behavior.

**Browser check:** Open `index.html` and run the complete workflow: add valid
INR and USD expenses, test invalid values, filter across months, compare
separate category totals, refresh to verify persistence, delete an expense,
and export both populated and empty months. Confirm all outcomes match
`spec.md`.