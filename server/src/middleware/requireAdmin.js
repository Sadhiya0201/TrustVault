
export default function requireAdmin(req, res, next) {
  // requireAuth must run before this middleware.
  if (!req.user) {
    return res.status(401).json({
      status: "error",
      message: "Authentication required.",
    });
  }

  // Only database-verified admin accounts are allowed.
  if (req.user.role !== "admin") {
    return res.status(403).json({
      status: "error",
      message: "Administrator access required.",
    });
  }

  return next();
}
