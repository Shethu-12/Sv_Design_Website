export function errorHandler(err, req, res, next) {
  console.error(err);
  if (err.code === 11000)
    return res
      .status(409)
      .json({ message: "A record with that value already exists." });
  if (err.name === "ValidationError" || err.name === "ZodError")
    return res.status(400).json({ message: err.message, errors: err.errors });
  if (err.name === "CastError")
    return res.status(400).json({ message: "Invalid record identifier." });
  res
    .status(err.status || 500)
    .json({ message: err.message || "Server error." });
}
