# config.py — App identity, multi-tenancy, and demo users

import os

domain = os.getenv("SUPERO_DOMAIN", "mailisha-awuor")
project = os.getenv("SUPERO_PROJECT", "school-fee-tracker")
namespace = "school_fee_tracker"

# App name and metadata
app_name = "School Fee Tracker"
app_emoji = "🏫"

# Multi-tenancy enabled: each school is a separate tenant
isMultiTenant = True
tenantNoun = {"singular": "School", "plural": "Schools"}

# Login: email + password only. Tenant is resolved server-side from the user's account.
# Demo accounts for easy testing:
demoAccounts = [
    {
        "email": "bursar@westfield.school",
        "password": "demo1234",
        "fullName": "Alice Bursar",
        "role": "Bursar",
        "tenant": "westfield-school",
    },
    {
        "email": "bursar@riverside.school",
        "password": "demo1234",
        "fullName": "Bob Bursar",
        "role": "Bursar",
        "tenant": "riverside-school",
    },
    {
        "email": "parent1@example.com",
        "password": "demo1234",
        "fullName": "Carol Parent (Westfield)",
        "role": "Parent",
        "tenant": "westfield-school",
    },
    {
        "email": "parent2@example.com",
        "password": "demo1234",
        "fullName": "Diana Parent (Westfield)",
        "role": "Parent",
        "tenant": "westfield-school",
    },
    {
        "email": "parent3@example.com",
        "password": "demo1234",
        "fullName": "Eve Parent (Riverside)",
        "role": "Parent",
        "tenant": "riverside-school",
    },
]

# App branding
appName = "School Fee Tracker"
appEmoji = "🏫"
appDescription = "Multi-school fee tracking and payment management"
appColor = "#0e7490"

# Theme
theme = {
    "primary": "#0e7490",
    "accent": "#f59e0b",
    "background": "#f9fafb",
}

# Landing configuration
landingStyle = "blocks"
landingBlocks = {
    "appName": appName,
    "appEmoji": appEmoji,
    "signupLabel": "Sign Up",
    "themeTokens": {
        "primary": theme["primary"],
        "accent": theme["accent"],
    },
    "blocks": [
        {
            "type": "hero_split",
            "eyebrow": "SCHOOL ADMINISTRATION",
            "title": "Streamline {school fee} tracking",
            "subtitle": "Digitize invoicing and payment collection. Bursars manage efficiently. Parents pay easily.",
            "cta": "Get Started",
            "ctaSecondary": "Sign In",
            "stats": [
                {"value": "0", "label": "Schools"},
                {"value": "0", "label": "Students"},
                {"value": "0", "label": "Collected"},
            ],
            "floatingChip": "Fast, secure, reliable",
        },
        {
            "type": "feature_tiles",
            "heading": "Why Schools Choose Us",
            "items": [
                {
                    "icon": "BookOpen",
                    "title": "Centralized Tracking",
                    "description": "All invoices and payments in one place.",
                },
                {
                    "icon": "CreditCard",
                    "title": "Flexible Payments",
                    "description": "Cash, bank transfer, or mobile money.",
                },
                {
                    "icon": "Lock",
                    "title": "Secure & Isolated",
                    "description": "Each school's data completely separate.",
                },
                {
                    "icon": "Users",
                    "title": "Parent Portal",
                    "description": "Parents view their children's invoices anytime.",
                },
            ],
        },
        {
            "type": "process_steps",
            "items": [
                {
                    "title": "Bursar Creates Invoice",
                    "description": "Record student fees by term.",
                },
                {
                    "title": "Parent Notified",
                    "description": "Parents see issued invoices in their portal.",
                },
                {
                    "title": "Payment Recorded",
                    "description": "Bursar logs payment — status updates automatically.",
                },
                {
                    "title": "Balance Tracked",
                    "description": "Calculated amounts and payment history visible to all.",
                },
            ],
        },
        {
            "type": "trust_strip",
            "items": [
                {"icon": "ShieldCheck", "label": "Data-level tenant isolation"},
                {"icon": "Zap", "label": "Real-time status updates"},
                {"icon": "Eye", "label": "Role-based access control"},
            ],
        },
        {
            "type": "cta_band",
            "heading": "Start managing fees today",
            "label": "Create Account",
        },
        {
            "type": "footer",
            "brand": appName,
            "tagline": appDescription,
            "columns": [
                [
                    "Product",
                    [
                        "Features",
                        "Security",
                        "Pricing",
                    ],
                ],
                [
                    "Company",
                    [
                        "About",
                        "Blog",
                        "Contact",
                    ],
                ],
            ],
        },
    ],
}

# Custom CSS for consistency
customCss = """
:root {
  --primary: """ + theme["primary"] + """;
  --accent: """ + theme["accent"] + """;
  --background: """ + theme["background"] + """;
}
"""
