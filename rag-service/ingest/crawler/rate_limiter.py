"""
Per-domain token-bucket rate limiter for polite crawling.

Government websites are shared public infrastructure — hammering them is bad
practice. Default: 1 request per second per domain, with a short burst allowance.
"""
from __future__ import annotations

import asyncio
import time
from collections import defaultdict


class TokenBucketLimiter:
    """
    Async token-bucket rate limiter, one bucket per domain.

    Each domain gets `rate` tokens per second, up to `burst` tokens max.
    A request consumes one token; if the bucket is empty the caller waits.
    """

    def __init__(self, rate: float = 1.0, burst: int = 3) -> None:
        self._rate = rate          # tokens refilled per second
        self._burst = burst        # max tokens in bucket
        self._tokens: dict[str, float] = defaultdict(lambda: float(burst))
        self._last_refill: dict[str, float] = defaultdict(time.monotonic)
        self._locks: dict[str, asyncio.Lock] = defaultdict(asyncio.Lock)

    async def wait(self, domain: str) -> None:
        async with self._locks[domain]:
            now = time.monotonic()
            elapsed = now - self._last_refill[domain]
            self._tokens[domain] = min(
                self._burst,
                self._tokens[domain] + elapsed * self._rate,
            )
            self._last_refill[domain] = now

            if self._tokens[domain] < 1.0:
                wait_secs = (1.0 - self._tokens[domain]) / self._rate
                await asyncio.sleep(wait_secs)
                self._tokens[domain] = 0.0
            else:
                self._tokens[domain] -= 1.0
