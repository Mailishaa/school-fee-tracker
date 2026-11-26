// ui/app.js — School Fee Tracker frontend (React)
// A multi-tenant fee tracking app with Bursar (full access) and Parent (read-only) roles.

const e = React.createElement;

// Global app state and router
let globalState = {
  user: null,
  role: null,
  tenant: null,
  currentPage: "login", // login, landing, dashboard, parent-portal, invoice-detail, payment-entry
};

// Fetch calculated fields for an invoice (amount_paid, balance)
async function getInvoiceCalculations(invoiceUuid, tenant) {
  const payments = await client.search("Payment", {
    filters: [
      { field: "invoice_uuid", operator: "eq", value: invoiceUuid },
    ],
    tenant,
  });
  
  const amountPaid = payments.records.reduce((sum, p) => sum + (p.amount || 0), 0);
  
  const invoice = await client.get("Invoice", invoiceUuid, { tenant });
  const balance = Math.max(0, (invoice.amount || 0) - amountPaid);
  
  return { amountPaid, balance, payments: payments.records };
}

// Main App Component
function App() {
  const [state, setState] = React.useState(globalState);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    checkAuth();
  }, []);

  async function checkAuth() {
    try {
      const user = await client.getCurrentUser();
      if (user) {
        setState({
          user,
          role: user.role || "Parent",
          tenant: user.tenant || "",
          currentPage: "dashboard",
        });
        globalState = state;
      }
    } catch (err) {
      console.log("Not authenticated");
    }
  }

  async function handleLogin(email, password) {
    setLoading(true);
    try {
      // Login without specifying tenant; server resolves it from user account
      const result = await client.login("mailisha-awuor", email, password, "school-fee-tracker", "");
      const user = result.user || (await client.getCurrentUser());
      setState({
        user,
        role: user.role || "Parent",
        tenant: user.tenant || "",
        currentPage: user.role === "Bursar" ? "dashboard" : "parent-portal",
      });
    } catch (err) {
      showToast("Login failed: " + (err.message || "Invalid credentials"), "error");
    }
    setLoading(false);
  }

  async function handleLogout() {
    try {
      await client.logout();
      setState({ user: null, role: null, tenant: null, currentPage: "login" });
      showToast("Logged out", "success");
    } catch (err) {
      showToast("Logout failed", "error");
    }
  }

  // Landing page (logged out)
  if (!state.user && state.currentPage === "login") {
    return e(
      "div",
      { style: { minHeight: "100vh", background: "linear-gradient(135deg, #0e7490 0%, #06b6d4 100%)" } },
      e(LandingPageComponent, {
        onSignIn: () => setState({ ...state, currentPage: "login-form" }),
      }),
      state.currentPage === "login-form" &&
        e(LoginFormModal, {
          onLogin: handleLogin,
          loading,
          onClose: () => setState({ ...state, currentPage: "login" }),
        })
    );
  }

  // Login form page
  if (!state.user && state.currentPage === "login-form") {
    return e(LoginFormModal, {
      onLogin: handleLogin,
      loading,
      onClose: () => setState({ ...state, currentPage: "login" }),
    });
  }

  // Logged in: show appropriate dashboard based on role
  if (!state.user) {
    return e(
      "div",
      { style: { padding: "20px", textAlign: "center" } },
      e("p", null, "Loading..."),
    );
  }

  const headerStyle = {
    background: "#0e7490",
    color: "white",
    padding: "16px 24px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
  };

  const contentStyle = {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "24px",
  };

  return e(
    "div",
    null,
    // Header
    e(
      "div",
      { style: headerStyle },
      e("h1", { style: { margin: 0, fontSize: "20px" } }, "🏫 School Fee Tracker"),
      e(
        "div",
        { style: { display: "flex", gap: "16px", alignItems: "center" } },
        e("span", null, state.user.full_name + " (" + state.role + ")"),
        e(
          "button",
          {
            onClick: handleLogout,
            style: {
              padding: "8px 16px",
              background: "#f59e0b",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
            },
          },
          "Logout"
        )
      )
    ),

    // Content
    e(
      "div",
      { style: contentStyle },
      state.role === "Bursar"
        ? e(BursarDashboard, {
            tenant: state.tenant,
            bursarEmail: state.user.email,
          })
        : e(ParentPortal, {
            tenant: state.tenant,
            parentEmail: state.user.email,
            userName: state.user.full_name,
          })
    )
  );
}

// Landing Page Component
function LandingPageComponent({ onSignIn }) {
  const heroStyle = {
    minHeight: "600px",
    background: "linear-gradient(135deg, #0e7490 0%, #06b6d4 100%)",
    color: "white",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    textAlign: "center",
    padding: "40px 20px",
  };

  const featureStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "24px",
    marginTop: "40px",
    padding: "40px 20px",
    maxWidth: "1000px",
    margin: "0 auto",
  };

  return e(
    "div",
    null,
    e(
      "div",
      { style: heroStyle },
      e("h1", { style: { fontSize: "48px", marginBottom: "16px", fontWeight: "bold" } },
        "School Fee Tracker"
      ),
      e("p", { style: { fontSize: "20px", marginBottom: "24px", maxWidth: "500px" } },
        "Streamline invoicing and payment collection. Bursars manage efficiently. Parents pay easily."
      ),
      e(
        "button",
        {
          onClick: onSignIn,
          style: {
            padding: "12px 32px",
            fontSize: "16px",
            background: "#f59e0b",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            fontWeight: "bold",
          },
        },
        "Sign In"
      )
    ),

    e(
      "div",
      { style: featureStyle },
      e(FeatureTile, {
        icon: "📊",
        title: "Centralized Tracking",
        description: "All invoices and payments in one place.",
      }),
      e(FeatureTile, {
        icon: "💳",
        title: "Flexible Payments",
        description: "Cash, bank transfer, or mobile money.",
      }),
      e(FeatureTile, {
        icon: "🔒",
        title: "Secure & Isolated",
        description: "Each school's data completely separate.",
      }),
      e(FeatureTile, {
        icon: "👥",
        title: "Parent Portal",
        description: "Parents view their children's invoices anytime.",
      })
    )
  );
}

function FeatureTile({ icon, title, description }) {
  return e(
    "div",
    {
      style: {
        background: "white",
        padding: "24px",
        borderRadius: "8px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
      },
    },
    e("div", { style: { fontSize: "40px", marginBottom: "12px" } }, icon),
    e("h3", { style: { marginTop: 0, marginBottom: "8px" } }, title),
    e("p", { style: { color: "#666", margin: 0 } }, description)
  );
}

// Login Form Modal
function LoginFormModal({ onLogin, loading, onClose }) {
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    onLogin(email, password);
  };

  const formStyle = {
    position: "fixed",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    background: "white",
    padding: "32px",
    borderRadius: "8px",
    boxShadow: "0 10px 40px rgba(0,0,0,0.3)",
    maxWidth: "400px",
    width: "90%",
    zIndex: 1000,
  };

  const overlayStyle = {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "rgba(0,0,0,0.5)",
    zIndex: 999,
  };

  const inputStyle = {
    width: "100%",
    padding: "10px",
    marginBottom: "12px",
    border: "1px solid #ddd",
    borderRadius: "4px",
    fontSize: "14px",
    boxSizing: "border-box",
  };

  const buttonStyle = {
    width: "100%",
    padding: "12px",
    background: "#0e7490",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "bold",
  };

  return e(
    React.Fragment,
    null,
    e("div", { style: overlayStyle, onClick: onClose }),
    e(
      "div",
      { style: formStyle },
      e("h2", { style: { margin: "0 0 24px 0" } }, "Sign In"),
      e(
        "form",
        { onSubmit: handleSubmit },
        e("input", {
          type: "email",
          placeholder: "Email address",
          value: email,
          onChange: (e) => setEmail(e.target.value),
          style: inputStyle,
          required: true,
        }),
        e("input", {
          type: "password",
          placeholder: "Password",
          value: password,
          onChange: (e) => setPassword(e.target.value),
          style: inputStyle,
          required: true,
        }),
        e(
          "button",
          { type: "submit", style: buttonStyle, disabled: loading },
          loading ? "Signing in..." : "Sign In"
        )
      ),
      e("p", { style: { marginTop: "16px", color: "#666", fontSize: "13px" } },
        "Demo logins: bursar@westfield.school or parent1@example.com / demo1234"
      )
    )
  );
}

// Bursar Dashboard
function BursarDashboard({ tenant, bursarEmail }) {
  const [invoices, setInvoices] = React.useState([]);
  const [stats, setStats] = React.useState({ outstanding: 0, draft: 0, issued: 0, partial: 0, paid: 0 });
  const [showPaymentModal, setShowPaymentModal] = React.useState(false);
  const [selectedInvoice, setSelectedInvoice] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    try {
      const result = await client.search("Invoice", { tenant });
      const invoiceRecords = result.records || [];

      let outstanding = 0;
      let statusCounts = { draft: 0, issued: 0, partial: 0, paid: 0, cancelled: 0 };

      for (const inv of invoiceRecords) {
        const { amountPaid, balance } = await getInvoiceCalculations(inv.uuid, tenant);
        outstanding += balance;

        const status = inv.invoice_status || "draft";
        if (status === "draft") statusCounts.draft++;
        else if (status === "issued") statusCounts.issued++;
        else if (status === "partially_paid") statusCounts.partial++;
        else if (status === "paid") statusCounts.paid++;
      }

      setInvoices(invoiceRecords);
      setStats({
        outstanding,
        draft: statusCounts.draft,
        issued: statusCounts.issued,
        partial: statusCounts.partial,
        paid: statusCounts.paid,
      });
    } catch (err) {
      showToast("Failed to load dashboard", "error");
    }
    setLoading(false);
  }

  const dashStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "16px",
    marginBottom: "32px",
  };

  const statCardStyle = {
    background: "white",
    padding: "24px",
    borderRadius: "8px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
    textAlign: "center",
  };

  const statValue = {
    fontSize: "32px",
    fontWeight: "bold",
    color: "#0e7490",
    margin: "0 0 8px 0",
  };

  const statLabel = {
    fontSize: "13px",
    color: "#666",
    margin: 0,
  };

  return e(
    "div",
    null,
    e("h2", null, "Bursar Dashboard"),

    // Stats cards
    e(
      "div",
      { style: dashStyle },
      e(
        "div",
        { style: statCardStyle },
        e("div", { style: statValue }, formatCurrency(stats.outstanding)),
        e("p", { style: statLabel }, "Outstanding Balance")
      ),
      e(
        "div",
        { style: statCardStyle },
        e("div", { style: statValue }, stats.draft),
        e("p", { style: statLabel }, "Draft Invoices")
      ),
      e(
        "div",
        { style: statCardStyle },
        e("div", { style: statValue }, stats.issued),
        e("p", { style: statLabel }, "Issued Invoices")
      ),
      e(
        "div",
        { style: statCardStyle },
        e("div", { style: statValue }, stats.partial),
        e("p", { style: statLabel }, "Partially Paid")
      ),
      e(
        "div",
        { style: statCardStyle },
        e("div", { style: statValue }, stats.paid),
        e("p", { style: statLabel }, "Paid Invoices")
      )
    ),

    // Invoices table
    e("h3", null, "All Invoices"),
    loading
      ? e("p", null, "Loading invoices...")
      : e(
          "table",
          {
            style: {
              width: "100%",
              borderCollapse: "collapse",
              background: "white",
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
              borderRadius: "8px",
              overflow: "hidden",
            },
          },
          e(
            "thead",
            null,
            e(
              "tr",
              { style: { background: "#0e7490", color: "white" } },
              e("th", { style: { padding: "12px", textAlign: "left" } }, "Invoice #"),
              e("th", { style: { padding: "12px", textAlign: "left" } }, "Student"),
              e("th", { style: { padding: "12px", textAlign: "left" } }, "Term"),
              e("th", { style: { padding: "12px", textAlign: "right" } }, "Amount"),
              e("th", { style: { padding: "12px", textAlign: "right" } }, "Paid"),
              e("th", { style: { padding: "12px", textAlign: "right" } }, "Balance"),
              e("th", { style: { padding: "12px", textAlign: "left" } }, "Status"),
              e("th", { style: { padding: "12px", textAlign: "center" } }, "Action")
            )
          ),
          e(
            "tbody",
            null,
            invoices.map((inv) =>
              e(InvoiceRow, {
                key: inv.uuid,
                invoice: inv,
                tenant,
                onRecordPayment: () => {
                  setSelectedInvoice(inv);
                  setShowPaymentModal(true);
                },
                onRefresh: loadDashboard,
              })
            )
          )
        ),

    // Payment recording modal
    showPaymentModal &&
      e(PaymentModal, {
        invoice: selectedInvoice,
        tenant,
        bursarEmail,
        onClose: () => {
          setShowPaymentModal(false);
          loadDashboard();
        },
      })
  );
}

function InvoiceRow({ invoice, tenant, onRecordPayment, onRefresh }) {
  const [calcs, setCalcs] = React.useState({ amountPaid: 0, balance: 0 });

  React.useEffect(() => {
    getInvoiceCalculations(invoice.uuid, tenant).then(setCalcs);
  }, []);

  const statusColors = {
    draft: "#9ca3af",
    issued: "#3b82f6",
    partially_paid: "#f59e0b",
    paid: "#10b981",
    cancelled: "#ef4444",
  };

  const canRecordPayment =
    ["issued", "partially_paid"].includes(invoice.invoice_status) &&
    calcs.balance > 0;

  return e(
    "tr",
    { style: { borderBottom: "1px solid #e5e7eb" } },
    e("td", { style: { padding: "12px" } }, invoice.invoice_number),
    e("td", { style: { padding: "12px" } }, "Loading..."), // Student name would require a reference lookup
    e("td", { style: { padding: "12px" } }, invoice.term),
    e("td", { style: { padding: "12px", textAlign: "right" } }, formatCurrency(invoice.amount)),
    e("td", { style: { padding: "12px", textAlign: "right" } }, formatCurrency(calcs.amountPaid)),
    e("td", { style: { padding: "12px", textAlign: "right", fontWeight: "bold" } }, formatCurrency(calcs.balance)),
    e(
      "td",
      { style: { padding: "12px" } },
      e(
        "span",
        {
          style: {
            display: "inline-block",
            padding: "4px 12px",
            background: statusColors[invoice.invoice_status],
            color: "white",
            borderRadius: "4px",
            fontSize: "12px",
            fontWeight: "bold",
          },
        },
        invoice.invoice_status
      )
    ),
    e(
      "td",
      { style: { padding: "12px", textAlign: "center" } },
      canRecordPayment
        ? e(
            "button",
            {
              onClick: onRecordPayment,
              style: {
                padding: "6px 12px",
                background: "#10b981",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "12px",
              },
            },
            "Record Payment"
          )
        : e("span", { style: { color: "#999", fontSize: "12px" } }, "—")
    )
  );
}

// Payment Recording Modal
function PaymentModal({ invoice, tenant, bursarEmail, onClose }) {
  const [amount, setAmount] = React.useState("");
  const [method, setMethod] = React.useState("cash");
  const [reference, setReference] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [balance, setBalance] = React.useState(0);

  React.useEffect(() => {
    getInvoiceCalculations(invoice.uuid, tenant).then((calcs) =>
      setBalance(calcs.balance)
    );
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const paymentAmount = parseFloat(amount);

    // Validation
    if (!paymentAmount || paymentAmount <= 0) {
      showToast("Amount must be positive", "error");
      setLoading(false);
      return;
    }

    if (paymentAmount > balance) {
      showToast("Payment exceeds remaining balance", "error");
      setLoading(false);
      return;
    }

    if (!reference.trim()) {
      showToast("Reference is required", "error");
      setLoading(false);
      return;
    }

    try {
      // Check for duplicate reference
      const existing = await client.search("Payment", {
        filters: [
          { field: "reference", operator: "eq", value: reference },
        ],
        tenant,
      });

      if (existing.records && existing.records.length > 0) {
        showToast("Reference already exists in this school", "error");
        setLoading(false);
        return;
      }

      // Create payment
      await client.create("Payment", {
        invoice_uuid: invoice.uuid,
        amount: paymentAmount,
        payment_method: method,
        reference: reference.trim(),
        payment_date: new Date().toISOString().split("T")[0],
        recorded_by: bursarEmail,
        tenant,
      });

      showToast("Payment recorded successfully", "success");
      onClose();
    } catch (err) {
      showToast("Failed to record payment: " + (err.message || "Unknown error"), "error");
    }
    setLoading(false);
  };

  const modalStyle = {
    position: "fixed",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    background: "white",
    padding: "32px",
    borderRadius: "8px",
    boxShadow: "0 10px 40px rgba(0,0,0,0.3)",
    maxWidth: "500px",
    width: "90%",
    zIndex: 1000,
  };

  const overlayStyle = {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "rgba(0,0,0,0.5)",
    zIndex: 999,
  };

  const inputStyle = {
    width: "100%",
    padding: "10px",
    marginBottom: "12px",
    border: "1px solid #ddd",
    borderRadius: "4px",
    fontSize: "14px",
    boxSizing: "border-box",
  };

  return e(
    React.Fragment,
    null,
    e("div", { style: overlayStyle, onClick: onClose }),
    e(
      "div",
      { style: modalStyle },
      e("h2", { style: { margin: "0 0 24px 0" } }, "Record Payment"),
      e("p", { style: { color: "#666", marginBottom: "16px" } },
        "Invoice: " + invoice.invoice_number + " | Balance: " + formatCurrency(balance)
      ),
      e(
        "form",
        { onSubmit: handleSubmit },
        e("label", { style: { display: "block", marginBottom: "8px", fontWeight: "bold" } }, "Amount"),
        e("input", {
          type: "number",
          placeholder: "Amount",
          value: amount,
          onChange: (e) => setAmount(e.target.value),
          step: "0.01",
          min: "0",
          max: balance,
          style: inputStyle,
          required: true,
        }),
        e("label", { style: { display: "block", marginBottom: "8px", fontWeight: "bold" } }, "Method"),
        e(
          "select",
          {
            value: method,
            onChange: (e) => setMethod(e.target.value),
            style: inputStyle,
          },
          e("option", { value: "cash" }, "Cash"),
          e("option", { value: "bank_transfer" }, "Bank Transfer"),
          e("option", { value: "mobile_money" }, "Mobile Money")
        ),
        e("label", { style: { display: "block", marginBottom: "8px", fontWeight: "bold" } }, "Reference"),
        e("input", {
          type: "text",
          placeholder: "Reference (e.g., receipt number, transaction ID)",
          value: reference,
          onChange: (e) => setReference(e.target.value),
          style: inputStyle,
          required: true,
        }),
        e(
          "button",
          {
            type: "submit",
            style: {
              width: "100%",
              padding: "12px",
              background: "#10b981",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "16px",
              fontWeight: "bold",
            },
            disabled: loading,
          },
          loading ? "Recording..." : "Record Payment"
        )
      ),
      e(
        "button",
        {
          onClick: onClose,
          style: {
            marginTop: "12px",
            width: "100%",
            padding: "10px",
            background: "#e5e7eb",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          },
        },
        "Cancel"
      )
    )
  );
}

// Parent Portal
function ParentPortal({ tenant, parentEmail, userName }) {
  const [children, setChildren] = React.useState([]);
  const [invoices, setInvoices] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    loadParentData();
  }, []);

  async function loadParentData() {
    try {
      // Find guardians linked to this parent email
      const guardianResult = await client.search("Guardian", {
        filters: [{ field: "parent_email", operator: "eq", value: parentEmail }],
        tenant,
      });

      const guardians = guardianResult.records || [];

      // For each guardian, find linked students
      const studentUuids = new Set();
      for (const guardian of guardians) {
        const gsResult = await client.search("GuardianStudent", {
          filters: [{ field: "guardian_uuid", operator: "eq", value: guardian.uuid }],
          tenant,
        });

        (gsResult.records || []).forEach((gs) => {
          studentUuids.add(gs.student_uuid);
        });
      }

      // Fetch students and their invoices
      const studentRecords = [];
      const invoiceRecords = [];

      for (const studentUuid of studentUuids) {
        const student = await client.get("Student", studentUuid, { tenant });
        studentRecords.push(student);

        const invResult = await client.search("Invoice", {
          filters: [
            { field: "student_uuid", operator: "eq", value: studentUuid },
            { field: "invoice_status", operator: "in", value: ["issued", "partially_paid", "paid"] },
          ],
          tenant,
        });

        invoiceRecords.push(...(invResult.records || []));
      }

      setChildren(studentRecords);
      setInvoices(invoiceRecords);
    } catch (err) {
      showToast("Failed to load data", "error");
    }
    setLoading(false);
  }

  const portalStyle = {
    padding: "20px",
  };

  const sectionStyle = {
    marginBottom: "32px",
  };

  const cardStyle = {
    background: "white",
    padding: "16px",
    borderRadius: "8px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
    marginBottom: "12px",
  };

  return e(
    "div",
    { style: portalStyle },
    e("h2", null, "Welcome, " + userName),
    e("p", { style: { color: "#666" } }, "View your children's invoices and payment history"),

    // Children section
    e(
      "div",
      { style: sectionStyle },
      e("h3", null, "Your Children"),
      loading
        ? e("p", null, "Loading...")
        : children.length === 0
        ? e("p", { style: { color: "#999" } }, "No children found")
        : e(
            "div",
            null,
            children.map((child) =>
              e(
                "div",
                { key: child.uuid, style: cardStyle },
                e("strong", null, child.full_name),
                e("p", { style: { margin: "4px 0", color: "#666", fontSize: "14px" } },
                  "Class: " + child.class + " | Status: " + child.status
                )
              )
            )
          )
    ),

    // Invoices section
    e(
      "div",
      { style: sectionStyle },
      e("h3", null, "Your Invoices"),
      loading
        ? e("p", null, "Loading...")
        : invoices.length === 0
        ? e("p", { style: { color: "#999" } }, "No invoices yet")
        : e(
            "table",
            {
              style: {
                width: "100%",
                borderCollapse: "collapse",
                background: "white",
                boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                borderRadius: "8px",
                overflow: "hidden",
              },
            },
            e(
              "thead",
              null,
              e(
                "tr",
                { style: { background: "#0e7490", color: "white" } },
                e("th", { style: { padding: "12px", textAlign: "left" } }, "Invoice #"),
                e("th", { style: { padding: "12px", textAlign: "left" } }, "Term"),
                e("th", { style: { padding: "12px", textAlign: "right" } }, "Amount"),
                e("th", { style: { padding: "12px", textAlign: "right" } }, "Paid"),
                e("th", { style: { padding: "12px", textAlign: "right" } }, "Balance"),
                e("th", { style: { padding: "12px", textAlign: "left" } }, "Status")
              )
            ),
            e(
              "tbody",
              null,
              invoices.map((inv) =>
                e(ParentInvoiceRow, {
                  key: inv.uuid,
                  invoice: inv,
                  tenant,
                })
              )
            )
          )
    )
  );
}

function ParentInvoiceRow({ invoice, tenant }) {
  const [calcs, setCalcs] = React.useState({ amountPaid: 0, balance: 0, payments: [] });

  React.useEffect(() => {
    getInvoiceCalculations(invoice.uuid, tenant).then(setCalcs);
  }, []);

  const statusColors = {
    draft: "#9ca3af",
    issued: "#3b82f6",
    partially_paid: "#f59e0b",
    paid: "#10b981",
    cancelled: "#ef4444",
  };

  return e(
    "tr",
    { style: { borderBottom: "1px solid #e5e7eb" } },
    e("td", { style: { padding: "12px" } }, invoice.invoice_number),
    e("td", { style: { padding: "12px" } }, invoice.term),
    e("td", { style: { padding: "12px", textAlign: "right" } }, formatCurrency(invoice.amount)),
    e("td", { style: { padding: "12px", textAlign: "right" } }, formatCurrency(calcs.amountPaid)),
    e("td", { style: { padding: "12px", textAlign: "right", fontWeight: "bold" } }, formatCurrency(calcs.balance)),
    e(
      "td",
      { style: { padding: "12px" } },
      e(
        "span",
        {
          style: {
            display: "inline-block",
            padding: "4px 12px",
            background: statusColors[invoice.invoice_status],
            color: "white",
            borderRadius: "4px",
            fontSize: "12px",
            fontWeight: "bold",
          },
        },
        invoice.invoice_status
      )
    )
  );
}

// Render the app
ReactDOM.render(e(App), document.getElementById("root"));
