"""S004 - 1H z-score mean reversion, only when the 4H market is NOT trending.

Hypothesis: on 1H, EURUSD over-extensions (close more than 2 standard deviations from its
20-hour mean) revert toward the mean more often than they extend, provided the higher
timeframe is not in a strong trend (4H ADX14 < adx_max). Motivated by our own development
data, not by hope: S001 (1H trend entries) won only 31% at 2R - price reverted after
short-term moves more often than it continued - and the 2022-24 period was a 1.05-1.12 range.
Short-horizon reversal in major FX pairs is also widely reported for intraday horizons.

Behaviour exploited : liquidity-driven over-extensions that revert (no news follow-through).
Expected to work    : ranges / low-trend regimes (2016-17, 2019-20, 2023-24).
Expected to fail    : strong trends and news shocks (2022 USD rally, ECB/Fed days) -> the
                      stop is hit while price keeps going.
Data                : 1H bid/ask (execution and signal, mid prices); 4H resampled from 1H mid.
Main risks          : win rate must be high because the target (the mean) is close; costs are
                      a larger share of each trade than in trend strategies; fat-tailed losses.

Exact rules (evaluated at the CLOSE of each 1H bar t, mid prices):
  z = (close - SMA20) / StDev20 (population std of the last 20 closes)
  LONG  : z crosses below -z_entry (z[t] < -z_entry and z[t-1] >= -z_entry)
          AND last COMPLETED 4H bar: ADX14_4H < adx_max
  SHORT : z crosses above +z_entry AND ADX14_4H < adx_max
  Entry : next 1H bar open (ask for longs / bid for shorts) + slippage
  Stop  : sl_atr x ATR14(1H) from entry
  Take profit: distance from close to SMA20 at the signal bar (i.e. the mean at signal time)
  Exits : close back on the other side of SMA20 (mean reached) -> next open;
          time stop: max_bars 1H bars held -> next open
  Max 1 position; no pyramiding.
"""
from __future__ import annotations

import numpy as np
import pandas as pd

from .. import indicators as I
from ..strategy_base import Strategy


class ZScoreReversion(Strategy):
    def __init__(self, params: dict | None = None):
        super().__init__(params=params or {}, strategy_id="S004", name="1H z-score reversion, 4H no-trend",
                         version="1.0", hypothesis=__doc__.split("\n\n")[1].strip(),
                         timeframe="1H entry, 4H regime filter")

    @classmethod
    def default_params(cls) -> dict:
        return {"n": 20, "z_entry": 2.0, "adx_n": 14, "adx_max": 25, "atr_n": 14,
                "sl_atr": 1.5, "max_bars": 24}

    @classmethod
    def sensitivity_grid(cls) -> dict:
        return {"z_entry": [1.5, 2.0, 2.5], "sl_atr": [1.0, 1.5, 2.0], "adx_max": [20, 25, 30]}

    def generate_signals(self, data: pd.DataFrame) -> pd.DataFrame:
        p = self.params
        m = I.mid_ohlc(data)
        ma = I.sma(m.close, p["n"])
        sd = m.close.rolling(p["n"]).std(ddof=0)
        z = (m.close - ma) / sd
        a = I.atr(m.high, m.low, m.close, p["atr_n"])
        h4 = I.resample_ohlc(m, "4h")
        v4 = pd.DataFrame({"adx": I.adx(h4.high, h4.low, h4.close, p["adx_n"])["adx"]}, index=h4.index)
        h = I.align_htf(v4, "4h", data.index)
        calm = h["adx"] < p["adx_max"]
        long_ = (z < -p["z_entry"]) & (z.shift(1) >= -p["z_entry"]) & calm
        short_ = (z > p["z_entry"]) & (z.shift(1) <= p["z_entry"]) & calm
        entry = pd.Series(np.where(long_, 1, np.where(short_, -1, 0)), index=data.index)
        out = pd.DataFrame({"entry": entry,
                            "sl_dist": (p["sl_atr"] * a).where(entry != 0),
                            "tp_dist": (m.close - ma).abs().where(entry != 0),
                            "exit_long": m.close >= ma, "exit_short": m.close <= ma,
                            "max_bars": float(p["max_bars"]), "quality": z.abs()}, index=data.index)
        out.loc[a.isna() | h["adx"].isna() | sd.isna() | (sd <= 0), "entry"] = 0
        return out
