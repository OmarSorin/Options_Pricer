"""The prices quoted in the lessons site's text, checked against optionlab.

The site shows live prices from the API, but its text also quotes some of them ("a call for
one month is worth $2.74"). If the library, the volatility or the deal changed, these numbers
would silently go wrong. Each test names the lesson screen that quotes the number.
"""

import re
from pathlib import Path

import numpy as np
import pytest
from scipy.stats import norm

from optionlab import bs_price, d1_d2, simulate_path

WEB = Path(__file__).resolve().parents[1] / "web" / "src"
SIGMA = 0.22  # Poppyseed's volatility, POPPYSEED_SIGMA in web/src/api.ts
COMET = 0.5  # Comet Café's volatility, COMET_SIGMA in web/src/api.ts
RATE = 0.05


def test_the_site_uses_the_same_volatilities_and_rate():
    api = (WEB / "api.ts").read_text(encoding="utf-8")
    assert re.search(r"POPPYSEED_SIGMA = ([\d.]+);", api).group(1) == str(SIGMA)
    assert re.search(r"COMET_SIGMA = ([\d.]+);", api).group(1) == str(COMET)
    assert re.search(r"RATE = ([\d.]+);", api).group(1) == str(RATE)


def price(S=100, K=100, months=3, option="call", sigma=SIGMA):
    """Rounded to cents, as the site shows it."""
    return round(bs_price(S=S, K=K, T=months / 12, r=RATE, sigma=sigma, option=option), 2)


@pytest.mark.parametrize(
    "where, inputs, quoted",
    [
        ("lesson 4, Where did $5 come from: Maya's call", dict(), 5.01),
        ("lesson 4, The share price today: at $120", dict(S=120), 21.43),
        ("lesson 4, A head start, feedback: a call on an $80 share, about 10 cents", dict(S=80), 0.10),
        ("lesson 4, Time until expiry: one month", dict(months=1), 2.74),
        ("lesson 4, Time until expiry: one year", dict(months=12), 11.20),
        ("lesson 4, Which call costs most: strike 110, 1 month", dict(K=110, months=1), 0.23),
        ("lesson 4, Which call costs most: strike 90, 6 months", dict(K=90, months=6), 13.86),
        ("lesson 4, And for puts: the put from lesson 3", dict(option="put"), 3.77),
        ("lesson 5, Comet's call: Poppyseed", dict(), 5.01),
        ("lesson 5, Comet's call: Comet", dict(sigma=COMET), 10.52),
        ("lesson 5, Insurance costs more too: Poppyseed", dict(option="put"), 3.77),
        ("lesson 5, Insurance costs more too: Comet", dict(option="put", sigma=COMET), 9.28),
        ("lesson 6, The famous formula: Maya's call", dict(), 5.01),
    ],
)
def test_lesson_text_quotes_optionlabs_price(where, inputs, quoted):
    assert price(**inputs) == quoted, where


@pytest.mark.parametrize(
    "where, sigma, in_100",
    [
        ("lesson 5, Watch them move: Poppyseed above $130", SIGMA, 1),
        ("lesson 5, Watch them move: Comet above $130", COMET, 13),
    ],
)
def test_lesson_text_quotes_the_models_chances(where, sigma, in_100):
    # The chance, in the model the paths come from, that the share ends above $130 in three
    # months: N(d2) for a strike of 130. "13 times in 100" means it rounds to 13%.
    _, d2 = d1_d2(S=100, K=130, T=0.25, r=RATE, sigma=sigma)
    assert round(100 * norm.cdf(d2)) == in_100, where


def test_the_chance_formula_matches_the_simulated_paths():
    # The same chance, counted over 20,000 simulated Comet paths: ties N(d2) to the chart.
    ends = np.array([simulate_path(S=100, T=0.25, r=RATE, sigma=COMET, steps=63, seed=s)[-1] for s in range(20_000)])
    share = np.mean(ends > 130)
    expected = norm.cdf(d1_d2(S=100, K=130, T=0.25, r=RATE, sigma=COMET)[1])
    assert abs(share - expected) < 4 * np.sqrt(expected * (1 - expected) / len(ends))


def test_lesson_6_discounting_example():
    # "Money later is worth less": the call pays about $5.07 on average in three months, which
    # is $5.01 in today's money. The undiscounted average is the price grown at the rate r.
    call = bs_price(S=100, K=100, T=0.25, r=RATE, sigma=SIGMA)
    assert round(call * np.exp(RATE * 0.25), 2) == 5.07
    assert round(call, 2) == 5.01


def test_lesson_5_three_month_move():
    # "This has a name": a typical move over three months is about 11%, half the yearly 22%,
    # because moves grow with the square root of time. Checked on the formula (sigma * sqrt(T))
    # and on the simulated paths the charts draw (spread of the log return over 3 months).
    assert round(100 * SIGMA * np.sqrt(0.25)) == 11
    ends = np.array([simulate_path(S=100, T=0.25, r=RATE, sigma=SIGMA, steps=63, seed=s)[-1] for s in range(20_000)])
    assert round(100 * np.std(np.log(ends / 100))) == 11


def test_lesson_5_a_year_costs_about_twice_three_months():
    # Same screen, More detail: a one-year call ($11.20) costs about twice a three-month one
    # ($5.01), not four times. "About twice" means between 2 and 2.5 here.
    ratio = price(months=12) / price(months=3)
    assert 2 <= ratio < 2.5


def test_lesson_5_comet_is_no_more_likely_to_rise():
    # "Comet's call", feedback: "Comet is no more likely to rise than to fall". In the model,
    # the chance of ending above today's $100 in three months is N(d2) at a strike of 100.
    _, d2 = d1_d2(S=100, K=100, T=0.25, r=RATE, sigma=COMET)
    assert norm.cdf(d2) <= 0.5


def test_lesson_4_interest_detail():
    # "And for puts?", More detail "Why only usually?":
    # - at a share price of $60 the put is worth $38.76, a little under the $40 it saves;
    # - there, a one-year put is worth less, $35.23;
    # - Maya's call costs $1.24 more than her put at any volatility (put-call parity:
    #   C - P = S - K e^(-rT)).
    assert price(S=60, option="put") == 38.76
    assert price(S=60, months=12, option="put") == 35.23
    for sigma in (0.1, SIGMA, COMET, 0.8):
        assert round(price(sigma=sigma) - price(sigma=sigma, option="put"), 2) == 1.24
