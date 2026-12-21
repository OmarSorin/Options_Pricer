"""The prices quoted in the lessons site's text, checked against optionlab.

The site shows live prices from the API, but its text also quotes some of them ("a call for
one month is worth $2.74"). If the library, the volatility or the deal changed, these numbers
would silently go wrong. Each test names the lesson screen that quotes the number.
"""

import re
from pathlib import Path

import pytest

from optionlab import bs_price

WEB = Path(__file__).resolve().parents[1] / "web" / "src"
SIGMA = 0.22  # Poppyseed's volatility, POPPYSEED_SIGMA in web/src/api.ts
RATE = 0.05


def test_the_site_uses_the_same_volatility_and_rate():
    api = (WEB / "api.ts").read_text(encoding="utf-8")
    assert re.search(r"POPPYSEED_SIGMA = ([\d.]+);", api).group(1) == str(SIGMA)
    assert re.search(r"RATE = ([\d.]+);", api).group(1) == str(RATE)


def price(S=100, K=100, months=3, option="call", sigma=SIGMA):
    """Rounded to cents, as the site shows it."""
    return round(bs_price(S=S, K=K, T=months / 12, r=RATE, sigma=sigma, option=option), 2)


@pytest.mark.parametrize(
    "where, inputs, quoted",
    [
        ("lesson 4, Where did $5 come from: Maya's call", dict(), 5.01),
        ("lesson 4, The share price today: at $120", dict(S=120), 21.43),
        ("lesson 4, Time until expiry: one month", dict(months=1), 2.74),
        ("lesson 4, Time until expiry: one year", dict(months=12), 11.20),
        ("lesson 4, Which call costs most: strike 110, 1 month", dict(K=110, months=1), 0.23),
        ("lesson 4, Which call costs most: strike 90, 6 months", dict(K=90, months=6), 13.86),
        ("lesson 4, And for puts: the put from lesson 3", dict(option="put"), 3.77),
    ],
)
def test_lesson_text_quotes_optionlabs_price(where, inputs, quoted):
    assert price(**inputs) == quoted, where
