"""End-to-end smoke tests for the deployed CivicLens Dispatch app.

Read-only by design: these run against production. Never add a test here that
submits, edits or deletes an incident.

Page structure these selectors come from (frontend/src):
  - App.jsx has no router. "/" renders LoginPage when signed out and the
    dispatcher Console when signed in; auth lives in sessionStorage.
  - LoginPage.jsx: h1 "CivicLens Dispatch", labelled inputs "Username" and
    "Password", a "Sign in" button, and errors in a role="alert" box.
  - AppHeader.jsx: view tabs "Live Feed" / "Map" / "Analytics" and a
    "Sign out" button (aria-label).
"""

import re
import secrets

import pytest
from playwright.sync_api import Page, expect

from conftest import BACKEND_URL, log_in

pytestmark = pytest.mark.e2e


def test_home_page_loads_without_js_errors(page: Page):
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))

    page.goto("/")

    expect(page).to_have_title("CivicLens Dispatch")
    expect(page.get_by_role("heading", level=1, name="CivicLens Dispatch")).to_be_visible()
    page.wait_for_load_state("load")
    assert errors == [], f"Uncaught JavaScript errors on load: {errors}"


def test_wrong_password_is_rejected(page: Page):
    page.goto("/")
    # The username field is pre-filled with the demo dispatcher account, so
    # only the password is changed. A random value can never be the real one.
    page.get_by_label("Password", exact=True).fill(f"wrong-{secrets.token_hex(8)}")
    page.get_by_role("button", name="Sign in", exact=True).click()

    expect(page.get_by_role("alert")).to_contain_text("Invalid username or password")
    # Still on the login screen, and the console never rendered.
    expect(page.get_by_role("button", name="Sign in", exact=True)).to_be_visible()
    expect(page.get_by_role("button", name="Sign out")).to_have_count(0)
    assert page.evaluate("sessionStorage.getItem('auth_token')") is None


def test_valid_login_reaches_dashboard(page: Page, credentials):
    username, password = credentials
    log_in(page, username, password)

    expect(page.get_by_role("button", name="Sign out")).to_be_visible()
    expect(page.get_by_role("heading", name="Incidents")).to_be_visible()
    expect(page.get_by_role("button", name="Live Feed")).to_be_visible()
    expect(page).to_have_title(re.compile(r"Live Feed — CivicLens Dispatch"))
    expect(page.get_by_label("Password", exact=True)).to_have_count(0)


def test_logged_out_visitor_gets_login_not_console(page: Page):
    # The app has no URL routes: the dashboard IS "/" once signed in, and
    # App.jsx swaps in LoginPage when there is no session. So "visiting the
    # dashboard while logged out" means loading "/" in a fresh context.
    protected_calls = []
    page.on(
        "request",
        lambda req: protected_calls.append(req.url)
        if req.url.startswith(f"{BACKEND_URL}/incidents")
        or req.url.startswith(f"{BACKEND_URL}/analytics")
        else None,
    )

    page.goto("/")

    expect(page.get_by_role("button", name="Sign in", exact=True)).to_be_visible()
    expect(page.get_by_label("Username", exact=True)).to_be_visible()
    for name in ("Sign out", "Map", "Analytics", "New Incident"):
        expect(page.get_by_role("button", name=name, exact=True)).to_have_count(0)

    page.wait_for_load_state("networkidle")
    assert protected_calls == [], (
        f"Signed-out page requested protected data: {protected_calls}"
    )


def test_map_and_charts_render_after_login(logged_in_page: Page):
    page = logged_in_page

    page.get_by_role("button", name="Map", exact=True).click()
    # Library-rendered DOM has no roles or labels to target, so CSS here.
    expect(page.locator(".leaflet-container")).to_be_visible()

    page.get_by_role("button", name="Analytics", exact=True).click()
    expect(page.locator(".recharts-wrapper").first).to_be_visible()
