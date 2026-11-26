# setup.py — Seeding demo data

import datetime

def setup(app):
    """Provision demo data"""
    today = datetime.date.today()

    # Create tenants
    app.create_tenant("westfield-school", display_name="Westfield School")
    app.create_tenant("riverside-school", display_name="Riverside School")

    # Create Westfield users
    app.create_user("bursar@westfield.school", "demo1234", "Alice Bursar", "Bursar", "westfield-school")
    app.create_user("parent1@example.com", "demo1234", "Carol Parent", "Parent", "westfield-school")
    app.create_user("parent2@example.com", "demo1234", "Diana Parent", "Parent", "westfield-school")

    # Create Riverside users
    app.create_user("bursar@riverside.school", "demo1234", "Bob Bursar", "Bursar", "riverside-school")
    app.create_user("parent3@example.com", "demo1234", "Eve Parent", "Parent", "riverside-school")

    # Westfield students
    st_w1 = app.create_record("Student", tenant="westfield-school", admission_number="WS001", full_name="John Mwangi", class_field="Form 1", status="active")
    st_w2 = app.create_record("Student", tenant="westfield-school", admission_number="WS002", full_name="Jane Kipchoge", class_field="Form 2", status="active")
    st_w3 = app.create_record("Student", tenant="westfield-school", admission_number="WS003", full_name="Samuel Okafor", class_field="Form 1", status="active")

    # Westfield guardians
    gd_w1 = app.create_record("Guardian", tenant="westfield-school", full_name="Margaret Mwangi", phone="+254712345678", relationship="Mother", parent_email="parent1@example.com")
    gd_w2 = app.create_record("Guardian", tenant="westfield-school", full_name="Peter Kipchoge", phone="+254723456789", relationship="Father", parent_email="parent2@example.com")

    # Link guardians to students
    app.create_record("GuardianStudent", tenant="westfield-school", guardian_uuid=gd_w1["uuid"], student_uuid=st_w1["uuid"])
    app.create_record("GuardianStudent", tenant="westfield-school", guardian_uuid=gd_w2["uuid"], student_uuid=st_w2["uuid"])

    # Westfield invoices
    inv_w1_draft = app.create_record("Invoice", tenant="westfield-school", invoice_number="WS-INV-001", student_uuid=st_w1["uuid"], term="2026 Term 1", amount=50000.00, due_date=str(today + datetime.timedelta(days=30)), invoice_status="draft", internal_notes="Awaiting confirmation")
    inv_w2_issued = app.create_record("Invoice", tenant="westfield-school", invoice_number="WS-INV-002", student_uuid=st_w1["uuid"], term="2026 Term 2", amount=50000.00, due_date=str(today + datetime.timedelta(days=20)), invoice_status="issued")
    inv_w3_partial = app.create_record("Invoice", tenant="westfield-school", invoice_number="WS-INV-003", student_uuid=st_w1["uuid"], term="2026 Term 3", amount=50000.00, due_date=str(today - datetime.timedelta(days=5)), invoice_status="partially_paid")
    inv_w4_paid = app.create_record("Invoice", tenant="westfield-school", invoice_number="WS-INV-004", student_uuid=st_w2["uuid"], term="2026 Term 1", amount=50000.00, due_date=str(today - datetime.timedelta(days=60)), invoice_status="paid")
    inv_w5_cancelled = app.create_record("Invoice", tenant="westfield-school", invoice_number="WS-INV-005", student_uuid=st_w2["uuid"], term="2026 Term 2", amount=30000.00, due_date=str(today + datetime.timedelta(days=30)), invoice_status="cancelled", internal_notes="Cancelled: student transferred")

    # Westfield payments
    app.create_record("Payment", tenant="westfield-school", invoice_uuid=inv_w3_partial["uuid"], amount=30000.00, payment_method="mobile_money", reference="MM-WS-001", payment_date=str(today - datetime.timedelta(days=3)), recorded_by="bursar@westfield.school")
    app.create_record("Payment", tenant="westfield-school", invoice_uuid=inv_w4_paid["uuid"], amount=50000.00, payment_method="bank_transfer", reference="BT-WS-001", payment_date=str(today - datetime.timedelta(days=70)), recorded_by="bursar@westfield.school")

    # Riverside students
    st_r1 = app.create_record("Student", tenant="riverside-school", admission_number="RS001", full_name="Amina Hassan", class_field="Form 2", status="active")
    st_r2 = app.create_record("Student", tenant="riverside-school", admission_number="RS002", full_name="Khalid Ahmed", class_field="Form 1", status="active")

    # Riverside guardians
    gd_r1 = app.create_record("Guardian", tenant="riverside-school", full_name="Fatima Hassan", phone="+254734567890", relationship="Mother", parent_email="parent3@example.com")
    app.create_record("GuardianStudent", tenant="riverside-school", guardian_uuid=gd_r1["uuid"], student_uuid=st_r1["uuid"])

    # Riverside invoices
    inv_r1_issued = app.create_record("Invoice", tenant="riverside-school", invoice_number="RS-INV-001", student_uuid=st_r1["uuid"], term="2026 Term 2", amount=45000.00, due_date=str(today + datetime.timedelta(days=25)), invoice_status="issued")
    inv_r2_draft = app.create_record("Invoice", tenant="riverside-school", invoice_number="RS-INV-002", student_uuid=st_r2["uuid"], term="2026 Term 1", amount=45000.00, due_date=str(today + datetime.timedelta(days=30)), invoice_status="draft", internal_notes="Pending enrollment")
    inv_r3_paid = app.create_record("Invoice", tenant="riverside-school", invoice_number="RS-INV-003", student_uuid=st_r2["uuid"], term="2026 Term 3", amount=45000.00, due_date=str(today - datetime.timedelta(days=30)), invoice_status="paid")

    # Riverside payments
    app.create_record("Payment", tenant="riverside-school", invoice_uuid=inv_r3_paid["uuid"], amount=45000.00, payment_method="cash", reference="CASH-RS-001", payment_date=str(today - datetime.timedelta(days=35)), recorded_by="bursar@riverside.school")

    print("✓ Demo data seeded successfully")
