"""Shared pytest fixtures for backend foundation tests."""

import os
from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient

from app.core.config import Settings
from app.main import create_app


@pytest.fixture
def test_settings() -> Settings:
    """Provide isolated test settings."""
    return Settings(
        APP_NAME="Hidden Gem Cafe API (Test)",
        APP_ENV="test",
        DEBUG=False,
        SECRET_KEY="test-only-secret-key-at-least-32-chars",
        DATABASE_URL=os.getenv(
            "TEST_DATABASE_URL",
            "postgresql+psycopg://postgres:postgres@localhost:5432/hiddengem_test",
        ),
        CORS_ALLOWED_ORIGINS=["http://localhost:8081", "http://127.0.0.1:8081"],
        TRUSTED_HOSTS=["localhost", "127.0.0.1", "testserver"],
    )


@pytest.fixture
def client(test_settings: Settings) -> Generator[TestClient, None, None]:
    """Yield a FastAPI TestClient with lifespan startup/shutdown executed."""
    app = create_app(settings_override=test_settings)
    with TestClient(app) as test_client:
        yield test_client
