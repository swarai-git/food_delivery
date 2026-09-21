
//Express Application Configuration 
import express       from "express";
import cors          from "cors";
import helmet        from "helmet";
import morgan        from "morgan";
import cookieParser  from "cookie-parser";
import rateLimit     from "express-rate-limit";

import apiRouter     from "./routes/index.js";
import errorHandler  from "./middleware/errorHandler.js";
import notFound      from "./middleware/notFound.js";

const app = express();

//Security Middleware 
app.use(helmet());

app.use(cors({
  origin:      process.env.FRONTEND_URL,
  credentials: true,
  methods:     ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
}));

//Rate Limiting
const limiter = rateLimit({
  windowMs:        parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max:             process.env.NODE_ENV === "development" ? 1000 : (parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100),
  standardHeaders: true,
  legacyHeaders:   false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

app.use("/api/", limiter);


const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max:      process.env.NODE_ENV === "development" ? 1000 : 20, // 20 login attempts per 15 min 
  message: {
    success: false,
    message: "Too many authentication attempts. Please try again later.",
  },
});


app.use((req, res, next) => {
  if (req.originalUrl === "/api/v1/payments/webhook") {
    express.raw({ type: "application/json" })(req, res, next);
  } else {
    express.json({ limit: "10kb" })(req, res, next);
  }
});

app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Serve static files from the "public" directory (for invoices)
app.use(express.static("public"));

//Logging
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
} else {
  app.use(morgan("combined"));
}

//Routes
// Apply rate limit ONLY to login + register
app.use("/api/v1/auth/login",    authLimiter);
app.use("/api/v1/auth/register", authLimiter);
app.use("/api/v1",               apiRouter);

//Error Handling
app.use(notFound);
app.use(errorHandler);

export default app;