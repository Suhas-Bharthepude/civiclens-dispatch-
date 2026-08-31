"""Endpoints that report on the service itself.

Trimmed to the two that describe something real. The /echo and
/incidents_dummy tests that used to live here exercised tutorial endpoints —
they passed reliably and told us nothing about whether the console works.
"""


def test_root_reports_service_metadata(client):
    response = client.get("/")
    assert response.status_code == 200

    body = response.json()
    assert "message" in body
    assert "version" in body


def test_health_reports_ok(client):
    """Render polls this to decide whether the service is alive, so a change in
    its shape is a deployment problem, not just a failing test."""
    response = client.get("/health")
    assert response.status_code == 200

    body = response.json()
    assert body["status"] == "ok"
    assert "service" in body
