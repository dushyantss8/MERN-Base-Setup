/**
 * Sets X-Response-Time before the response is flushed.
 * Cannot use the `finish` event — headers are already sent by then.
 */
const responseTime = (_req, res, next) => {
  const start = process.hrtime.bigint();

  const originalEnd = res.end.bind(res);

  res.end = (...args) => {
    if (!res.headersSent) {
      const durationMs = Number(process.hrtime.bigint() - start) / 1_000_000;
      res.setHeader('X-Response-Time', `${durationMs.toFixed(2)}ms`);
    }
    return originalEnd(...args);
  };

  next();
};

export default responseTime;
