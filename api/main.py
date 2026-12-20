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

from optionlab import bs_price

app = FastAPI(title="Options from Zero API")

# Input types shared by the endpoints. The library already rejects impossible values (S <= 0,
# T < 0, ...), so those rules are not repeated here. These limits only stop values so extreme
# that the result would overflow to infinity, which JSON cannot represent.
Money = Annotated[float, Query(le=1_000_000)]
Years = Annotated[float, Query(le=100)]
Rate = Annotated[float, Query(ge=-1, le=1)]
Volatility = Annotated[float, Query(le=10)]


class PriceResponse(BaseModel):
    price: float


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
