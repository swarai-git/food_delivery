// Global error handler
import AppError from "../utils/AppError.js";

//Specific Prisma/DB error handlers 
const handlePrismaUniqueViolation = (error) => {
  
  const field = error.meta?.target?.join(", ") || "field";
  return new AppError(`A record with this ${field} already exists.`, 409);
};

const handlePrismaNotFound = () => {
  return new AppError("The requested record was not found.", 404);
};

const handlePrismaForeignKey = () => {
  return new AppError("Referenced resource does not exist.", 400);
};

//JWT error handlers
const handleJWTError = () => {
  return new AppError("Invalid token. Please log in again.", 401);
};

const handleJWTExpiredError = () => {
  return new AppError("Your session has expired. Please log in again.", 401);
};

//Development error 
const sendDevError = (err, res) => {
  res.status(err.statusCode || 500).json({
    success: false,
    status: err.status,
    message: err.message,
    stack: err.stack,
    error: err,
  });
};

//Production error 
const sendProdError = (err, res) => {
  
 //operational errors  are safe to expose
  if (err.isOperational) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
  } else {
    // Programmer bug or unknown error
    console.error("UNHANDLED ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Something went wrong. Please try again later.",
    });
  }
};

// Main error handler
const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";

  if (process.env.NODE_ENV === "development") {
    sendDevError(err, res);
  } else {
    let error = { ...err, message: err.message, name: err.name };

    // Map known error types to clean AppErrors
    if (error.code === "P2002") error = handlePrismaUniqueViolation(error);
    if (error.code === "P2025") error = handlePrismaNotFound();
    if (error.code === "P2003") error = handlePrismaForeignKey();
    if (error.name === "JsonWebTokenError") error = handleJWTError();
    if (error.name === "TokenExpiredError") error = handleJWTExpiredError();

    sendProdError(error, res);
  }
};

export default errorHandler;