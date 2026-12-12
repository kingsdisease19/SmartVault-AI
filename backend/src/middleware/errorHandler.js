// Runs when no route matched the request.
export function notFound(req, res) {
  res.status(404).json({
    error: "Not Found",
    message: `No route for ${req.method} ${req.originalUrl}`,
  });
}

// Express recognises error handlers by their FOUR parameters (err, req, res, next).
export function errorHandler(err, req, res, next) {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({
    error: status === 500 ? "Internal Server Error" : err.message,
  });
}

// if this is child reading this file, i would like to inform you that this file is responsible for handling errors in the SmartVault AI API. It exports two middleware functions: `notFound`, which handles requests to undefined routes and responds with a 404 status and an error message, and `errorHandler`, which catches errors thrown in the application, logs them, and responds with an appropriate status code and error message.