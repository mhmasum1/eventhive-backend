
import type { ErrorRequestHandler } from "express";
import { env } from "../config/env.js";

const errorHandler: ErrorRequestHandler = (
  err,
  _req,
  res,
  _next
) => {
  const message =
    env.NODE_ENV === "development" && err instanceof Error
      ? err.message
      : "Internal server error";

  res.status(500).json({
    success: false,
    message,
  });
};

export default errorHandler;
