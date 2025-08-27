import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";

// Import middleware
import { errorHandler, notFoundHandler, timeoutHandler, requestSizeLimit } from "./middleware/errorHandler.js";

// Import routes
import providerRoutes from "./routes/providers.js";
import rippleRoutes from "./routes/ripples.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: process.env.CORS_ORIGIN?.split(',') || 
      (process.env.NODE_ENV === "production"
        ? ["https://yourdomain.com"]
        : ["http://localhost:3000", "http://localhost:3001"]),
    credentials: true,
  })
);

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'), // limit each IP to 100 requests per windowMs
  message: "Too many requests from this IP, please try again later.",
});
app.use(limiter);

// Request size limiting
app.use(requestSizeLimit(process.env.REQUEST_SIZE_LIMIT || '10mb'));

// Body parsing middleware
app.use(express.json({ limit: process.env.REQUEST_SIZE_LIMIT || "10mb" }));
app.use(express.urlencoded({ extended: true, limit: process.env.REQUEST_SIZE_LIMIT || "10mb" }));

// Request timeout
app.use(timeoutHandler(parseInt(process.env.REQUEST_TIMEOUT_MS || '30000')));

// Health check endpoint
app.get("/health", (req: Request, res: Response) => {
  res.status(200).json({
    status: "OK",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: process.env.npm_package_version || "1.0.0",
    environment: process.env.NODE_ENV || "development"
  });
});

// API routes
app.use("/api/providers", providerRoutes);
app.use("/api/ripples", rippleRoutes);

// API documentation endpoint
app.get("/api", (req: Request, res: Response) => {
  res.json({
    message: "Rippler Referral Community Platform API",
    version: "1.0.0",
    endpoints: {
      providers: "/api/providers",
      ripples: "/api/ripples",
      impact: "/api/ripples/impact/community",
      health: "/health"
    },
    documentation: "API documentation coming soon"
  });
});

// 404 handler for unmatched routes
app.use(notFoundHandler);

// Global error handler (must be last)
app.use(errorHandler);

// Start server
app.listen(PORT, async () => {
  console.log(`🚀 Rippler API server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🔗 API base: http://localhost:${PORT}/api`);
  console.log(`🏪 Providers: http://localhost:${PORT}/api/providers`);
  console.log(`🌊 Ripples: http://localhost:${PORT}/api/ripples`);

  // Initialize database connection
  try {
    const { initDatabase } = await import("./config/database.js");
    await initDatabase();
  } catch (error) {
    console.error("❌ Failed to initialize database:", error);
    process.exit(1);
  }
});

// Graceful shutdown handling
process.on('SIGINT', async () => {
  console.log('\n🔄 Shutting down gracefully...');
  try {
    const { closeDatabase } = await import("./config/database.js");
    await closeDatabase();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during shutdown:', error);
    process.exit(1);
  }
});

process.on('SIGTERM', async () => {
  console.log('\n🔄 Shutting down gracefully...');
  try {
    const { closeDatabase } = await import("./config/database.js");
    await closeDatabase();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during shutdown:', error);
    process.exit(1);
  }
});

export default app;
