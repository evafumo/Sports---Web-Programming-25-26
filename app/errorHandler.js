// Centralized error handler middleware
function errorHandler(err, req, res, next) {
    console.error("Centralized error:", err);
  
    const status = err.status || 500;
  
    res.status(status).json({
      error: {
        type: err.type || "SERVER_ERROR",
        message: err.message || "Unexpected server error"
      }
    });
  }
  

module.exports = errorHandler;
  