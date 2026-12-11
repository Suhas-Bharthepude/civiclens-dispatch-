"""redact_database_url: the database password must never reach a log line.

main.py prints the connection URL on every startup, and in production that
URL carries the Neon password and the output lands in the host's logs.
"""

from app.config import redact_database_url


def test_postgres_password_is_hidden_and_host_and_db_are_kept():
    url = (
        "postgresql+asyncpg://neondb_owner:S3cretPw@"
        "ep-cool-host-123.us-east-2.aws.neon.tech/neondb?sslmode=require"
    )

    redacted = redact_database_url(url)

    assert "S3cretPw" not in redacted
    assert redacted == (
        "postgresql+asyncpg://neondb_owner:***@"
        "ep-cool-host-123.us-east-2.aws.neon.tech/neondb?sslmode=require"
    )


def test_sqlite_url_passes_through_unchanged():
    for url in (
        "sqlite+aiosqlite:///./test.db",
        "sqlite+aiosqlite:////tmp/civiclens-tests/test.db",
    ):
        assert redact_database_url(url) == url


def test_percent_encoded_password_is_hidden():
    redacted = redact_database_url("postgresql+asyncpg://u:p%40ss%2Fw0rd@host:5432/db")

    assert "p%40ss" not in redacted and "p@ss" not in redacted
    assert redacted == "postgresql+asyncpg://u:***@host:5432/db"


def test_password_in_query_string_is_hidden():
    """render_as_string(hide_password=True) alone leaves this one visible."""
    redacted = redact_database_url("postgresql://host/db?user=u&password=QuerySecret")

    assert "QuerySecret" not in redacted
    assert "host/db" in redacted


def test_unparseable_url_is_not_echoed_back():
    """Falling back to the raw string would print the password after all."""
    for url in ("not a url S3cretPw", "postgresql+asyncpg://u:S3cretPw@host:notaport/db"):
        redacted = redact_database_url(url)

        assert "S3cretPw" not in redacted
        assert redacted == "<unparseable database URL>"
