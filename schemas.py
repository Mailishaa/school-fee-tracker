# schemas.py — School Fee Tracker data model
# Multi-tenant: each School is a tenant. All records belong to exactly one school.
# Students, Guardians, Invoices, and Payments are all scoped to their school (parent_type: "tenant").

# Invoice and Payment statuses
INVOICE_STATUSES = ["draft", "issued", "partially_paid", "paid", "cancelled"]
PAYMENT_METHODS = ["cash", "bank_transfer", "mobile_money"]
STUDENT_STATUSES = ["active", "transferred", "graduated"]

# A Student enrolled in a School
Student = {
    "schema_type": "object",
    "name": "Student",
    "namespace": "school_fee_tracker",
    "parent_type": "tenant",  # Multi-tenant: each School is a tenant
    "description": "A student enrolled in a school — admission number, full name, class and status.",
    "attributes": [
        {"name": "admission_number", "type": "string", "mandatory": True, "unique_per_parent": True},
        {"name": "full_name", "type": "string", "mandatory": True},
        {"name": "class", "type": "string", "mandatory": True},
        {"name": "status", "type": "string", "mandatory": True, "values": STUDENT_STATUSES},
    ],
}

# A Guardian (parent/carer) linked to one or more Students in the same school
Guardian = {
    "schema_type": "object",
    "name": "Guardian",
    "namespace": "school_fee_tracker",
    "parent_type": "tenant",  # Multi-tenant
    "description": "A guardian (parent/carer) — full name, phone, relationship, linked to a parent user account.",
    "attributes": [
        {"name": "full_name", "type": "string", "mandatory": True},
        {"name": "phone", "type": "string"},
        {"name": "relationship", "type": "string", "mandatory": True},
        {"name": "parent_email", "type": "string", "mandatory": True},  # Link to parent user account (by email)
        # Workflow stamps these on status updates
        {"name": "workflow_status", "type": "string"},
        {"name": "processed_at", "type": "datetime"},
    ],
}

# Junction table: Guardian to Student relationship
GuardianStudent = {
    "schema_type": "object",
    "name": "GuardianStudent",
    "namespace": "school_fee_tracker",
    "parent_type": "tenant",  # Multi-tenant
    "description": "Links a Guardian to one or more Students in the same school.",
    "attributes": [
        {"name": "guardian_uuid", "type": "string", "mandatory": True},
        {"name": "student_uuid", "type": "string", "mandatory": True},
    ],
}

# An Invoice for a Student — tracks what's owed
Invoice = {
    "schema_type": "object",
    "name": "Invoice",
    "namespace": "school_fee_tracker",
    "parent_type": "tenant",  # Multi-tenant
    "description": "An invoice for a student — term, amount, due date, status and payment tracking.",
    "attributes": [
        {"name": "invoice_number", "type": "string", "mandatory": True, "unique_per_parent": True},
        {"name": "student_uuid", "type": "string", "mandatory": True},
        {"name": "term", "type": "string", "mandatory": True},  # e.g. "2026 Term 3"
        {"name": "amount", "type": "float", "mandatory": True},  # Locked once issued
        {"name": "due_date", "type": "date", "mandatory": True},
        {"name": "invoice_status", "type": "string", "mandatory": True, "values": INVOICE_STATUSES},
        {"name": "internal_notes", "type": "text"},  # Bursar only
        # Calculated fields: amount_paid and balance derived from Payments
        # Workflow stamps these
        {"name": "workflow_status", "type": "string"},
        {"name": "processed_at", "type": "datetime"},
    ],
}

# A Payment recorded against an Invoice — immutable after creation
Payment = {
    "schema_type": "object",
    "name": "Payment",
    "namespace": "school_fee_tracker",
    "parent_type": "tenant",  # Multi-tenant
    "description": "A payment recorded against an invoice — amount, method, reference, date and recorder.",
    "attributes": [
        {"name": "invoice_uuid", "type": "string", "mandatory": True},
        {"name": "amount", "type": "float", "mandatory": True},
        {"name": "payment_method", "type": "string", "mandatory": True, "values": PAYMENT_METHODS},
        {"name": "reference", "type": "string", "mandatory": True, "unique_per_parent": True},  # Unique per school
        {"name": "payment_date", "type": "date", "mandatory": True},
        {"name": "recorded_by", "type": "string", "mandatory": True},  # Email of Bursar who recorded it
        # Workflow stamps
        {"name": "workflow_status", "type": "string"},
        {"name": "processed_at", "type": "datetime"},
    ],
}

ALL_SCHEMAS = [Student, Guardian, GuardianStudent, Invoice, Payment]

# Student and Invoice are public-readable (for landing/preview, but restricted by tenant + roles)
PUBLIC_SCHEMAS = []

SUPERO_APP_NAMESPACE = "school_fee_tracker"
