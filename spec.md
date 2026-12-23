# Expense Tracker Web App Specification

## 1. Purpose

The Expense Tracker is a small web app for recording personal expenses and
reviewing them by month. It shows a bar chart of spending by category and lets
the user export the selected month's expenses as a CSV file.

The app is built with HTML, CSS, and JavaScript only. It does not need a server
or an account. Expenses are saved in the current browser.

## 2. What the app does

The user can:

- Add an expense with a date, description, category, amount, and currency.
- See saved expenses for a selected month.
- See category totals for that month in a bar chart.
- Choose INR or USD for each expense.
- Export the selected month's expenses as a CSV file.
- Delete an expense.

The app does not convert currencies. INR and USD amounts must remain separate
in the chart and in all totals.

## 3. Inputs

### Expense form

| Input | Required? | Description |
|---|---|---|
| Date | Yes | The date the expense happened. |
| Description | No | A short note describing the expense. |
| Category | Yes | One category from the app's list: Food, Transport, Housing, Bills, Health, Shopping, Entertainment, or Other. |
| Amount | Yes | A positive amount greater than zero, entered as a number with up to two decimal places. |
| Currency | Yes | INR or USD. The currency is selected separately for each expense. |

### Month filter

The user selects a month and year. The current month is selected when the app
first opens. The filter applies to both the expense list and the bar chart.

## 4. Outputs

### Expense list

The app displays the expenses in the selected month, showing each expense's
date, description (if provided), category, amount, and currency. The list is
ordered by date, newest first. Each expense has a delete action.

If there are no expenses for the selected month, the app displays a clear
message that there are no expenses to show.

### Bar chart

The chart shows spending grouped by category for the selected month. INR and
USD are shown separately; amounts in different currencies are never added
together or compared on the same numeric scale. The chart clearly identifies
the currency for each bar or series. Categories with no expenses do not need a
bar.

When there are no matching expenses, the chart displays an empty-state message
instead of misleading bars.

### CSV export

The export action downloads a CSV file containing only the expenses in the
selected month. The file includes these columns in order:

1. Date
2. Description
3. Category
4. Amount
5. Currency

The CSV includes a header row. Amounts are exported as numbers without currency
symbols; the separate Currency column identifies INR or USD. Text values
containing commas, quotes, or line breaks are escaped so the CSV remains valid.
If the selected month has no expenses, the app explains that there is nothing
to export and does not download an empty data file.

## 5. Rules and behavior

1. A new expense is saved only when its required fields are valid.
2. The date, category, amount, and currency are required. Description may be
   left blank.
3. The amount must be greater than zero and have no more than two decimal
   places. Invalid amounts are not saved.
4. The category must be one of the categories listed in the expense form.
5. The currency must be either INR or USD.
6. Adding or deleting an expense immediately updates the expense list and
   chart when that expense belongs to the selected month.
7. Changing the month filter updates the list and chart. The CSV export uses
   the currently selected month.
8. Each expense belongs to the month containing its date, not the month in
   which it was entered.
9. Category amounts are totaled separately for INR and USD. The app does not
   perform currency conversion.
10. Expenses are saved in the browser's local storage and remain available
    after the page is refreshed in the same browser. They are not synced to
    other browsers or devices.
11. Deleting an expense removes it from the saved data and all affected
    displays.
12. The interface should provide a clear validation message when an expense
    cannot be saved and a clear empty-state message when a month has no data.

## 6. Test cases

| # | Test | Expected result |
|---:|---|---|
| 1 | Open the app for the first time. | The current month is selected, and the empty list and chart messages are shown. |
| 2 | Submit the expense form with all fields blank. | The expense is not saved; required-field validation is shown. |
| 3 | Add a valid expense with an INR amount. | The expense appears in the list and the appropriate category/currency bar updates. |
| 4 | Add a valid expense with a USD amount. | The expense appears with USD, and its amount is counted separately from INR. |
| 5 | Enter an amount of zero. | The expense is rejected with a clear validation message. |
| 6 | Enter a negative amount. | The expense is rejected with a clear validation message. |
| 7 | Enter an amount with more than two decimal places. | The expense is rejected with a clear validation message. |
| 8 | Leave the description blank but provide all required valid fields. | The expense is saved; the list shows the remaining details without an error. |
| 9 | Try to submit a category that is not in the category list. | The expense is rejected and the user is told to choose a listed category. |
| 10 | Add expenses from two different months, then select one month. | Only expenses dated in that month appear, and the chart reflects only those expenses. |
| 11 | Add an expense dated in a previous month while viewing the current month. | The expense is saved but does not appear in the current month's list or chart. |
| 12 | Add two expenses with the same category and currency in the selected month. | The chart shows their combined total for that category and currency. |
| 13 | Add INR and USD expenses to the same category in the selected month. | The chart shows separate currency amounts and does not combine them. |
| 14 | Refresh the page after saving an expense. | The saved expense remains available in the same browser. |
| 15 | Delete an expense in the selected month. | The expense disappears, and the list and chart totals update. |
| 16 | Export a month containing expenses. | A CSV downloads with a header and only that month's rows, including the correct currency for each row. |
| 17 | Export a month with no expenses. | No empty data file is downloaded; the app explains that there is nothing to export. |
| 18 | Export an expense whose description contains a comma, a quote, or a line break. | The CSV escapes the description correctly and retains the expense as one valid row. |
| 19 | Enter a valid amount with exactly two decimal places, such as 12.50. | The amount is accepted and displayed/exported as 12.50. |
| 20 | Add expenses on different days in the same month. | The list shows the newest date first, and all expenses contribute to the correct monthly chart totals. |
