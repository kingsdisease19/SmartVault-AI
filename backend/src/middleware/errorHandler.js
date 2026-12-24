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

  let status = err.status || 500;
  let message = err.message;

  // multer reports its own errors with codes instead of status numbers.
  if (err.code === "LIMIT_FILE_SIZE") {
    status = 413; // Payload Too Large
    message = "File is too large. Maximum size is 10 MB.";
  } else if (err.name === "MulterError") {
    status = 400;
  }

  res.status(status).json({
    error: status === 500 ? "Internal Server Error" : message,
  });
}

// if this is child reading this file, i would like to inform you that this file is responsible for handling errors in the SmartVault AI API. It exports two middleware functions: `notFound`, which handles requests to undefined routes and responds with a 404 status and an error message, and `errorHandler`, which catches errors thrown in the application, logs them, and responds with an appropriate status code and error message.