"""Web API for the lessons site: a thin layer that lets the browser call optionlab.

No pricing maths lives here. Each endpoint reads its inputs from the URL, calls the library,
and returns JSON. Run it from the project root with

    uvicorn api.main:app --reload

and open http://localhost:8000/docs to try the endpoints in the browser.
"""

from typing import Annotated, Literal

from fastapi import FastAPI, Query, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from optionlab import bs_price, mc_price, simulate_path

app = FastAPI(title="Options from Zero API")

# Input types shared by the endpoints. The library already rejects impossible values (S <= 0,
# T < 0, ...), so those rules are not repeated here. These limits only stop values so extreme
# that the result would overflow to infinity, which JSON cannot represent.
Money = Annotated[float, Query(le=1_000_000)]
Years = Annotated[float, Query(le=100)]
Rate = Annotated[float, Query(ge=-1, le=1)]
Volatility = Annotated[float, Query(le=10)]
# Random results: the site picks the seed, so a result can be repeated exactly.
Seed = Annotated[int, Query(ge=0, lt=2**32)]
Steps = Annotated[int, Query(ge=1, le=1000)]  # a chart needs a few hundred points at most


class PriceResponse(BaseModel):
    price: float


class PathResponse(BaseModel):
    prices: list[float]


class PathsResponse(BaseModel):
    paths: list[list[float]]


class MCResponse(BaseModel):
    price: float
    std_error: float
    paths: int


@app.exception_handler(ValueError)
def library_error(request: Request, error: ValueError) -> JSONResponse:
    """optionlab raises ValueError with a readable message for bad inputs: pass it on."""
    return JSONResponse(status_code=422, content={"detail": str(error)})


@app.get("/api/price")
def price(
    S: Money,
    K: Money,
    T: Years,
    r: Rate,
    sigma: Volatility,
    q: Rate = 0.0,
    option: Literal["call", "put"] = "call",
) -> PriceResponse:
    """Black-Scholes price of a European call or put, in the same units as `bs_price`."""
    return PriceResponse(price=bs_price(S=S, K=K, T=T, r=r, sigma=sigma, q=q, option=option))


@app.get("/api/path")
def path(
    S: Money,
    T: Years,
    r: Rate,
    sigma: Volatility,
    seed: Seed,
    q: Rate = 0.0,
    steps: Steps = 63,
) -> PathResponse:
    """One possible path of the share price: today's price, then one price per step.

    Price i is at time i * T / steps. The site picks the seed, so the same seed always draws
    the same path and "play again" can ask for a new one. 63 steps is about one per trading
    day for three months.
    """
    prices = simulate_path(S=S, T=T, r=r, sigma=sigma, q=q, steps=steps, seed=seed)
    return PathResponse(prices=prices.tolist())


@app.get("/api/paths")
def many_paths(
    S: Money,
    T: Years,
    r: Rate,
    sigma: Volatility,
    seed: Seed,
    count: Annotated[int, Query(ge=1, le=100)],
    q: Rate = 0.0,
    steps: Steps = 63,
) -> PathsResponse:
    """Several possible paths at once, for drawing many futures together.

    Path i uses seed + i, so each path is the one /api/path would draw with that seed.
    """
    return PathsResponse(
        paths=[simulate_path(S=S, T=T, r=r, sigma=sigma, q=q, steps=steps, seed=seed + i).tolist() for i in range(count)]
    )


@app.get("/api/mc")
def monte_carlo(
    S: Money,
    K: Money,
    T: Years,
    r: Rate,
    sigma: Volatility,
    seed: Seed,
    paths: Annotated[int, Query(ge=2, le=1_000_000)],
    q: Rate = 0.0,
    option: Literal["call", "put"] = "call",
) -> MCResponse:
    """Monte Carlo price and its standard error, as `mc_price` returns them.

    With one seed, a run of n paths uses the first n draws of any longer run, so asking for
    10, 100, 1,000, ... paths shows one growing sample (the lessons' convergence chart).
    """
    result = mc_price(S=S, K=K, T=T, r=r, sigma=sigma, q=q, option=option, paths=paths, seed=seed)
    return MCResponse(price=result.price, std_error=result.std_error, paths=result.paths)
