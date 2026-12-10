# School Fee Tracker

A multi-school fee tracking application for recording student balances, invoices, and payments. It uses separate tenants for each school and provides two role-specific experiences: **Bursar** for administration and **Parent** for viewing linked children's fee information.

## Features

- Multi-tenant school data isolation
- Bursar dashboard with outstanding balances and invoice status counts
- Student, guardian, guardian-student, invoice, and payment records
- Cash, bank transfer, and mobile money payment methods
- Parent portal showing linked children and visible invoices
- Payment validation and duplicate reference checks
- Automatic balance calculations from invoice totals and recorded payments
- Preconfigured demo schools, users, students, guardians, invoices, and payments

## Data model

The application is defined in `schemas.py` under the `school_fee_tracker` namespace:

| Record | Purpose |
|---|---|
| `Student` | Enrollment record with admission number, name, class, and status |
| `Guardian` | Parent/carer record linked to a parent account by email |
| `GuardianStudent` | Junction record linking guardians to students |
| `Invoice` | Fee invoice for a student, term, due date, amount, and status |
| `Payment` | Immutable payment record linked to an invoice |

Invoice statuses are `draft`, `issued`, `partially_paid`, `paid`, and `cancelled`. Student statuses are `active`, `transferred`, and `graduated`.

The frontend calculates an invoice's paid amount by summing matching `Payment` records and calculates the balance as the invoice amount minus payments.

## Roles

### Bursar

The Bursar dashboard lists all invoices for the signed-in school, summarizes outstanding balances and status counts, and allows payments to be recorded for `issued` or `partially_paid` invoices.

A payment must be positive, must not exceed the remaining balance, and must have a unique reference within the school.

### Parent

The parent portal finds a guardian record by the signed-in user's email, follows `GuardianStudent` links to linked students, and displays issued, partially paid, and paid invoices for those students.

## Project structure

```text
.env.example         Supero credentials and optional port
__main__.py          Python entry point for the Supero CLI
config.py            App identity, tenancy, branding, demo accounts, and landing page
requirements.txt     Supero dependency
run.sh               Creates/uses .venv and forwards arguments to the Supero CLI
schemas.py           Multi-tenant data schemas and enumerated values
setup.py             Seeds two demo schools and related records
ui/app.js            React frontend, role routing, dashboards, and parent portal
```

## Tech stack

- Python configuration and setup modules
- JavaScript and React, rendered through `React.createElement`
- Supero SDK/CLI (`supero>=3.6.9`)
- Tenant-scoped record storage and role-based authentication
- Inline CSS for the application UI

## Demo data

`setup.py` creates these tenants:

- `westfield-school`
- `riverside-school`

Demo password for all accounts: `demo1234`

| Account | Role | Tenant |
|---|---|---|
| `bursar@westfield.school` | Bursar | Westfield School |
| `bursar@riverside.school` | Bursar | Riverside School |
| `parent1@example.com` | Parent | Westfield School |
| `parent2@example.com` | Parent | Westfield School |
| `parent3@example.com` | Parent | Riverside School |

## Setup

### 1. Clone and configure

```bash
git clone https://github.com/Mailishaa/school-fee-tracker.git
cd school-fee-tracker
cp .env.example .env
```

Fill in `.env` with your Supero credentials:

```dotenv
SUPERO_DOMAIN=your-domain
SUPERO_PROJECT=school-fee-tracker
SUPERO_API_KEY=your_api_key_here
SUPERO_NAMESPACE=school_fee_tracker
# SUPERO_PORT=5000
```

Do not commit `.env`. Add it to `.gitignore` and keep the API key private.

### 2. Install and inspect the CLI

```bash
./run.sh --help
```

The runner creates `.venv`, installs `requirements.txt`, activates the environment, and forwards arguments to `python -m supero.cli`.

You can also run the equivalent setup manually:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python -m supero.cli --help
```

Use the subcommands provided by your installed Supero CLI to deploy, provision, or start this application. Run `setup()` in `setup.py` to seed demo tenants and records in the target project.

## Frontend behavior

`ui/app.js`:

- Checks the current Supero user on startup
- Resolves tenant and role from the authenticated account
- Routes Bursars to `BursarDashboard`
- Routes Parents to `ParentPortal`
- Searches records with tenant-aware `client.search()` calls
- Creates payments with `client.create()`
- Renders a configurable landing page and login modal

The tenant is not selected during login; `handleLogin` leaves it empty and relies on the server to resolve it from the user's account.

## Configuration

`config.py` controls:

- App name and description
- School tenant noun
- Demo accounts
- Brand colors and theme tokens
- Landing-page blocks and custom CSS
- Multi-tenant mode

Default values target `mailisha-awuor/school-fee-tracker`, but environment variables override the domain and project names.

## Repository notes

- The repository does not currently include a README or test suite.
- `PUBLIC_SCHEMAS` is empty, so no schema is explicitly marked as public-readable.
- `InvoiceRow` currently shows `Loading...` for the student name instead of resolving `student_uuid`.
- Invoice status updates and workflow stamps are represented by schema fields, but the UI does not contain a separate workflow implementation.
- The UI does not include invoice creation or editing; demo invoices are provisioned in `setup.py`.
