"""Tests for the Monte Carlo pricer (src/optionlab/monte_carlo.py).

A Monte Carlo price is random, so "correct" means: close to the true price, measured in
standard errors (SE). With a fixed seed every test here is deterministic. A 4-SE miss would
happen by pure chance only about 6 times in 100,000.
"""

import numpy as np
import pytest

from optionlab import MCResult, bs_price, mc_price, simulate_path

# Reference option from Phase 1: S = K = 100, T = 1, r = 5%, sigma = 20%.
REF = dict(S=100, K=100, T=1, r=0.05, sigma=0.2)


def within_4_se(result: MCResult, true_price: float) -> bool:
    return abs(result.price - true_price) < 4 * result.std_error


# --- Reference values (Hull / Black-Scholes) -------------------------------------------


@pytest.mark.parametrize(
    "q, option, true_price",
    [
        (0.0, "call", 10.4506),
        (0.02, "call", 9.2270),
        (0.02, "put", 6.3301),
    ],
)
def test_reference_values_within_4_standard_errors(q, option, true_price):
    result = mc_price(**REF, q=q, option=option, paths=200_000, seed=42)
    assert within_4_se(result, true_price), result


def test_result_fields():
    result = mc_price(**REF, paths=10_000, seed=1)
    assert isinstance(result, MCResult)
    assert result.paths == 10_000
    assert result.std_error > 0
    price, std_error, paths = result  # a NamedTuple unpacks like a tuple
    assert price == result.price


def test_standard_error_is_the_expected_size():
    # Theory: SE = (std of the discounted payoff) / sqrt(paths). For the reference call that
    # std is about 14.7, so at 100,000 paths SE is about 0.047 (independent of the seed).
    result = mc_price(**REF, paths=100_000, seed=3)
    assert 0.040 < result.std_error < 0.055


# --- Is the standard error itself right? ------------------------------------------------
# The tests above only check that the price is within a few SE. If the SE were too big,
# they would pass too easily. These two tests check the SE against theory.

BS_REF = 10.4506


@pytest.mark.parametrize("antithetic", [False, True])
@pytest.mark.parametrize(
    "q, option, true_price",
    [(0.0, "call", BS_REF), (0.02, "put", 6.3301)],
)
def test_95_percent_intervals_contain_the_true_price_95_percent_of_the_time(q, option, true_price, antithetic):
    # If the SE is right, price ± 1.96 SE contains the true price in 95% of runs. Over 1,000
    # runs the share has noise of sqrt(0.95 * 0.05 / 1000) ≈ 0.007 (binomial), so [0.93, 0.97]
    # is about ±3 standard deviations. An SE that is 10% too small covers only ~92.5% and
    # fails; one that is too big needs to be ~15% off to fail (it covers ~97.6%).
    runs = 1_000
    hits = 0
    for seed in range(runs):
        result = mc_price(**REF, q=q, option=option, paths=10_000, seed=seed, antithetic=antithetic)
        hits += abs(result.price - true_price) <= 1.96 * result.std_error
    coverage = hits / runs
    assert 0.93 <= coverage <= 0.97, f"coverage {coverage:.3f}"


@pytest.mark.parametrize("antithetic", [False, True])
@pytest.mark.parametrize("option", ["call", "put"])
def test_reported_se_matches_the_actual_spread_of_prices(option, antithetic):
    # The most direct check of the SE: run the pricer 1,000 times with different seeds and
    # measure how much the price ACTUALLY varies. The reported SE should match that spread.
    # Unlike coverage, this catches an SE that is too big as easily as one that is too small.
    # With 1,000 runs the measured spread is itself uncertain by about 1/sqrt(2*1000) ≈ 2.2%,
    # so the ratio must lie within [0.93, 1.07] (about ±3 standard deviations).
    results = [mc_price(**REF, option=option, paths=10_000, seed=s, antithetic=antithetic) for s in range(1_000)]
    actual_spread = np.std([r.price for r in results], ddof=1)
    reported = np.mean([r.std_error for r in results])
    assert 0.93 <= reported / actual_spread <= 1.07, f"reported {reported:.5f}, actual {actual_spread:.5f}"


def test_standard_error_shrinks_like_one_over_sqrt_paths():
    # Theory: SE = std / sqrt(n), so on a log-log plot SE against paths is a line of slope -0.5.
    # (This mirrors the tree's 1/N slope test in test_binomial.py.)
    paths = np.logspace(3, 6, 10).astype(int)
    errors = [mc_price(**REF, paths=int(n), seed=11).std_error for n in paths]
    slope = np.polyfit(np.log(paths), np.log(errors), 1)[0]
    assert -0.55 <= slope <= -0.45, f"fitted slope {slope:.3f}"


# --- Antithetic variates ----------------------------------------------------------------


@pytest.mark.parametrize(
    "q, option, true_price",
    [(0.0, "call", 10.4506), (0.02, "call", 9.2270), (0.02, "put", 6.3301)],
)
def test_antithetic_reference_values_within_4_standard_errors(q, option, true_price):
    result = mc_price(**REF, q=q, option=option, paths=200_000, seed=42, antithetic=True)
    assert within_4_se(result, true_price), result


@pytest.mark.parametrize("option", ["call", "put"])
def test_antithetic_reduces_variance_at_equal_cost(option):
    # Same number of payoff evaluations (paths) in both runs, so the comparison is fair.
    # Variance-reduction factor = (SE_plain / SE_antithetic)^2: how many times more plain
    # paths you would need to match the antithetic error.
    plain = mc_price(**REF, option=option, paths=100_000, seed=5)
    anti = mc_price(**REF, option=option, paths=100_000, seed=5, antithetic=True)
    assert anti.paths == plain.paths
    factor = (plain.std_error / anti.std_error) ** 2
    assert factor > 1, f"variance-reduction factor {factor:.2f}"


@pytest.mark.parametrize("paths", [3, 1001, 2])
def test_antithetic_needs_an_even_number_of_paths_at_least_4(paths):
    # paths counts payoff evaluations: each draw Z is used twice (Z and -Z), so paths must be
    # even; and the SE needs at least 2 pairs.
    with pytest.raises(ValueError, match="even number of paths >= 4"):
        mc_price(**REF, paths=paths, seed=0, antithetic=True)


# --- Reproducibility --------------------------------------------------------------------


def test_same_seed_gives_identical_result():
    assert mc_price(**REF, paths=10_000, seed=7) == mc_price(**REF, paths=10_000, seed=7)


def test_different_seed_gives_different_price():
    assert mc_price(**REF, paths=10_000, seed=7).price != mc_price(**REF, paths=10_000, seed=8).price


@pytest.mark.parametrize("seed", [0, 42, 12345])
@pytest.mark.parametrize("m", [1, 2, 999, 1_000, 31_623, 500_000])
def test_same_seed_draws_are_a_prefix_of_longer_runs(seed, m):
    # The demo's convergence chart prices at many path counts with ONE seed. That is only a
    # single growing sample (each point adds paths to the previous one, instead of a fresh
    # unrelated run) if numpy draws the same numbers in the same order however many we ask
    # for: the first m of n draws equal a run of m draws. numpy doesn't promise this in its
    # docs, so check it here. mc_price draws `paths` normals (plain) or `paths // 2`
    # (antithetic) in one call, so this covers both.
    n = 1_000_000
    long_run = np.random.default_rng(seed).standard_normal(n)
    short_run = np.random.default_rng(seed).standard_normal(m)
    np.testing.assert_array_equal(short_run, long_run[:m])


# --- Edge cases: no randomness left, so the answer is exact -----------------------------


@pytest.mark.parametrize("option", ["call", "put"])
@pytest.mark.parametrize("S", [80.0, 100.0, 120.0])
def test_expiry_gives_intrinsic_value_with_zero_error(S, option):
    result = mc_price(S, 100, 0.0, 0.05, 0.2, option=option, paths=1_000, seed=0)
    assert result.price == pytest.approx(bs_price(S, 100, 0.0, 0.05, 0.2, option=option), abs=1e-12)
    assert result.std_error == 0


@pytest.mark.parametrize("option", ["call", "put"])
@pytest.mark.parametrize("S", [80.0, 100.0, 120.0])
def test_zero_volatility_gives_deterministic_value_with_zero_error(S, option):
    result = mc_price(S, 100, 1.0, 0.05, 0.0, q=0.02, option=option, paths=1_000, seed=0)
    expected = bs_price(S, 100, 1.0, 0.05, 0.0, q=0.02, option=option)
    assert result.price == pytest.approx(expected, rel=1e-12, abs=1e-12)
    # Every payoff is the same float x, but np.mean of 1,000 copies of x can be off from x
    # by one rounding step, so the SE is ~1e-16 (rounding noise), not exactly 0.
    assert result.std_error <= 1e-12 * max(expected, 1.0)


# --- Bad inputs -------------------------------------------------------------------------


@pytest.mark.parametrize(
    "kwargs, message",
    [
        (dict(S=-1), "Spot price S"),
        (dict(K=0), "Strike price K"),
        (dict(T=-0.1), "Time to expiry T"),
        (dict(sigma=-0.2), "Volatility sigma"),
        (dict(r=np.nan), "finite"),
        (dict(option="straddle"), "option must be"),
        (dict(S=np.array([100.0, 110.0])), "scalar inputs only"),
        (dict(paths=1), "paths must be an integer >= 2"),
        (dict(paths=1000.0), "paths must be an integer >= 2"),
        (dict(paths=True), "paths must be an integer >= 2"),
    ],
)
def test_bad_inputs_raise_value_error(kwargs, message):
    args = dict(REF, paths=1_000, seed=0) | kwargs
    with pytest.raises(ValueError, match=message):
        mc_price(**args)


# --- simulate_path: one possible future of the share price, step by step ----------------
# Checked against exact facts of the model (the same one mc_price samples at expiry):
#   ln(S_t+dt / S_t) ~ N((r - q - sigma^2/2) dt, sigma^2 dt), independent steps, and
#   E[S_T] = S exp((r - q) T). At sigma = 0 there is no randomness and the path is exact.

PATH_REF = dict(S=100, T=1, r=0.05, sigma=0.2)


def test_path_starts_at_today_and_has_one_price_per_step():
    path = simulate_path(**PATH_REF, steps=63, seed=1)
    assert path.shape == (64,)  # today, then one price after each of the 63 steps
    assert path[0] == 100
    assert np.all(path > 0)


def test_path_same_seed_gives_identical_path():
    np.testing.assert_array_equal(simulate_path(**PATH_REF, seed=7), simulate_path(**PATH_REF, seed=7))
    assert not np.array_equal(simulate_path(**PATH_REF, seed=7), simulate_path(**PATH_REF, seed=8))


@pytest.mark.parametrize("q", [0.0, 0.02])
def test_path_without_volatility_grows_exactly_at_r_minus_q(q):
    path = simulate_path(S=100, T=2, r=0.05, sigma=0.0, q=q, steps=8, seed=0)
    times = np.linspace(0, 2, 9)
    np.testing.assert_allclose(path, 100 * np.exp((0.05 - q) * times), rtol=1e-12)


def test_path_at_expiry_today_stays_at_today_price():
    np.testing.assert_array_equal(simulate_path(S=100, T=0, r=0.05, sigma=0.2, steps=5, seed=0), np.full(6, 100.0))


def test_path_steps_have_the_right_mean_and_variance():
    # 200,000 steps of one long path. Each log step has mean (r - sigma^2/2) dt and variance
    # sigma^2 dt. The sample variance is uncertain by about sqrt(2 / n) ≈ 0.3% of itself,
    # so 2% is a comfortable margin; the mean is checked to 4 standard errors.
    n, T = 200_000, 1.0
    dt = T / n
    log_steps = np.diff(np.log(simulate_path(**PATH_REF, steps=n, seed=3)))
    assert log_steps.var(ddof=1) / dt == pytest.approx(0.2**2, rel=0.02)
    mean_se = 0.2 * np.sqrt(dt) / np.sqrt(n)
    assert abs(log_steps.mean() - (0.05 - 0.5 * 0.2**2) * dt) < 4 * mean_se
    # Independent steps: the correlation of each step with the next is 0, give or take 1/sqrt(n).
    assert abs(np.corrcoef(log_steps[:-1], log_steps[1:])[0, 1]) < 4 / np.sqrt(n)


def test_path_ends_price_the_option_like_black_scholes():
    # The end points of many paths are samples of the price at expiry, so the discounted
    # average call payoff must match Black-Scholes (10.4506) and E[S_T] = S e^{rT}, within
    # 4 standard errors. This ties the step-by-step path to the reference price.
    ends = np.array([simulate_path(**PATH_REF, steps=20, seed=s)[-1] for s in range(20_000)])
    payoffs = np.exp(-0.05) * np.maximum(ends - 100, 0)
    assert abs(payoffs.mean() - 10.4506) < 4 * payoffs.std(ddof=1) / np.sqrt(len(payoffs))
    assert abs(ends.mean() - 100 * np.exp(0.05)) < 4 * ends.std(ddof=1) / np.sqrt(len(ends))


@pytest.mark.parametrize(
    "kwargs, message",
    [
        (dict(S=0), "Spot price S"),
        (dict(T=-1), "Time to expiry T"),
        (dict(sigma=-0.1), "Volatility sigma"),
        (dict(q=np.inf), "finite"),
        (dict(S=np.array([100.0, 110.0])), "scalar inputs only"),
        (dict(steps=0), "steps must be an integer >= 1"),
        (dict(steps=2.5), "steps must be an integer >= 1"),
        (dict(steps=True), "steps must be an integer >= 1"),
    ],
)
def test_path_bad_inputs_raise_value_error(kwargs, message):
    with pytest.raises(ValueError, match=message):
        simulate_path(**(dict(PATH_REF, seed=0) | kwargs))
