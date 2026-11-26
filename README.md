# Ledger — Personal Expense Tracker

A clean, responsive expense tracker built with plain HTML, CSS, and JavaScript. Add and manage your own expenses, review monthly spending, filter and search transactions, and export your records to CSV.

## Features

- Starts completely empty: no demo or sample expenses
- Add, edit, and delete expense entries
- Monthly totals, category breakdown, and a 6 or 12 month chart
- Search transactions and filter by category
- Export expenses as a CSV file
- Responsive layout for desktop and mobile
- No framework, package installation, account, or backend required
- Your entries are stored in the current browser using `localStorage`

## Run locally

1. Download or clone this repository.
2. Open `index.html` in a modern browser.

For a local web server, you can also run `python3 -m http.server 8000` in the project folder, then open <http://localhost:8000>.

## Data and privacy

Expenses are saved on the device and browser where they are entered. They are not sent to a server. Clearing browser site data or switching devices/browsers will not carry those entries over, so use **Export** to save a CSV backup. **Delete all expenses** in Data settings clears the locally stored entries.

## Currency

Amounts display in USD by default. In `app.js`, change the currency code in the `fmt` function to another three-letter currency code supported by the browser's `Intl.NumberFormat`, for example `ETB`, `EUR`, or `GBP`.

## Publish on GitHub

Create a new empty repository on GitHub, then from this folder run:

```bash
git init
git add index.html style.css app.js README.md
git commit -m "Build Ledger expense tracker"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

Replace the repository URL with your own. The project can be read and cloned from GitHub without hosting it.

## License

MIT. See [LICENSE](LICENSE).
