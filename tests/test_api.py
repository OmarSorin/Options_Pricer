"""Tests for the web API (api/main.py).

FastAPI's TestClient calls the app directly, with no server running, so these check what the
website will receive: the right price, or a clear error. Skipped if FastAPI isn't installed
(pip install -e ".[api,dev]").
"""

import pytest

pytest.importorskip("fastapi")
from fastapi.testclient import TestClient  # noqa: E402

from api.main import app  # noqa: E402

client = TestClient(app)

REFERENCE = {"S": 100, "K": 100, "T": 1, "r": 0.05, "sigma": 0.2}


def get_price(**changes):
    """Ask for the reference option's price, with some inputs changed."""
    return client.get("/api/price", params={**REFERENCE, **changes})


@pytest.mark.parametrize(
    "changes, expected",
    [
        ({}, 10.4506),  # option defaults to "call", q to 0
        ({"q": 0.02, "option": "call"}, 9.2270),
        ({"q": 0.02, "option": "put"}, 6.3301),
    ],
)
def test_price_matches_reference_values(changes, expected):
    response = get_price(**changes)
    assert response.status_code == 200
    assert response.json()["price"] == pytest.approx(expected, abs=5e-5)


def test_price_at_expiry_is_the_payoff():
    assert get_price(S=120, T=0).json() == {"price": 20.0}


@pytest.mark.parametrize(
    "changes, message",
    [
        ({"S": 0}, "Spot price S must be strictly positive."),
        ({"K": -5}, "Strike price K must be strictly positive."),
        ({"T": -1}, "Time to expiry T must not be negative."),
        ({"sigma": -0.2}, "Volatility sigma must not be negative."),
    ],
)
def test_library_errors_become_readable_messages(changes, message):
    response = get_price(**changes)
    assert response.status_code == 422
    assert response.json() == {"detail": message}


@pytest.mark.parametrize(
    "name, value",
    [
        ("option", "banana"),
        ("S", "abc"),
        ("S", 1e308),  # would overflow to infinity, which JSON cannot carry
        ("K", 1e308),
        ("T", 1000),
        ("r", -50),
        ("q", -50),
        ("sigma", 1000),
    ],
)
def test_bad_or_extreme_inputs_are_rejected_by_name(name, value):
    response = get_price(**{name: value})
    assert response.status_code == 422
    assert response.json()["detail"][0]["loc"] == ["query", name]


@pytest.mark.parametrize("name", ["S", "K", "T", "r", "sigma", "q"])
@pytest.mark.parametrize("value", ["nan", "inf", "-inf"])
def test_non_finite_inputs_are_rejected(name, value):
    assert get_price(**{name: value}).status_code == 422


@pytest.mark.parametrize("name", ["S", "K", "T", "r", "sigma"])
def test_required_inputs_cannot_be_left_out(name):
    params = {k: v for k, v in REFERENCE.items() if k != name}
    assert client.get("/api/price", params=params).status_code == 422


# --- /api/path: one possible future of the share price ----------------------------------

PATH = {"S": 100, "T": 0.25, "r": 0.05, "sigma": 0.2, "steps": 63, "seed": 42}


def get_path(**changes):
    return client.get("/api/path", params={**PATH, **changes})


def test_path_is_the_library_path():
    from optionlab import simulate_path

    response = get_path()
    assert response.status_code == 200
    expected = simulate_path(S=100, T=0.25, r=0.05, sigma=0.2, steps=63, seed=42)
    assert response.json()["prices"] == pytest.approx(expected.tolist(), rel=1e-15)


def test_path_same_seed_same_path_and_new_seed_new_path():
    assert get_path().json() == get_path().json()
    assert get_path(seed=43).json() != get_path().json()


def test_path_library_errors_become_readable_messages():
    response = get_path(sigma=-0.2)
    assert response.status_code == 422
    assert response.json() == {"detail": "Volatility sigma must not be negative."}


@pytest.mark.parametrize(
    "name, value",
    [
        ("steps", 0),
        ("steps", 100_000),  # a chart needs a few hundred points at most
        ("steps", 2.5),
        ("seed", -1),
        ("seed", 2**32),
        ("sigma", 1000),
        ("S", 1e308),
    ],
)
def test_path_bad_or_extreme_inputs_are_rejected_by_name(name, value):
    response = get_path(**{name: value})
    assert response.status_code == 422
    assert response.json()["detail"][0]["loc"] == ["query", name]


@pytest.mark.parametrize("seed", range(20))
def test_path_at_the_limits_is_still_valid_json(seed):
    # The largest inputs allowed: every price must be a finite number, or JSON can't carry it.
    response = get_path(S=1_000_000, T=100, r=1, sigma=10, steps=1000, seed=seed)
    assert response.status_code == 200
    assert len(response.json()["prices"]) == 1001


@pytest.mark.parametrize("name", ["S", "T", "r", "sigma", "seed"])
def test_path_required_inputs_cannot_be_left_out(name):
    params = {k: v for k, v in PATH.items() if k != name}
    assert client.get("/api/path", params=params).status_code == 422
