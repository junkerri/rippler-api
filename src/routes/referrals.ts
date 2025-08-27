import { Router, Request, Response } from "express";
import { RippleReferralModel } from "../models/RippleReferral";
import {
  CreateReferralRequest,
  UpdateReferralRequest,
  QueryFilters,
  ApiResponse,
} from "../types";

const router = Router();

// Validation middleware
const validateCreateReferral = (
  req: Request,
  res: Response,
  next: Function
) => {
  const { referral_code, email, first_name, last_name } = req.body;

  if (!referral_code || !email || !first_name || !last_name) {
    return res.status(400).json({
      success: false,
      error:
        "Missing required fields: referral_code, email, first_name, last_name",
    });
  }

  if (referral_code.length < 3 || referral_code.length > 50) {
    return res.status(400).json({
      success: false,
      error: "Referral code must be between 3 and 50 characters",
    });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      success: false,
      error: "Invalid email format",
    });
  }

  next();
};

const validateUpdateReferral = (
  req: Request,
  res: Response,
  next: Function
) => {
  const { referral_code, email } = req.body;

  if (
    referral_code &&
    (referral_code.length < 3 || referral_code.length > 50)
  ) {
    return res.status(400).json({
      success: false,
      error: "Referral code must be between 3 and 50 characters",
    });
  }

  if (email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        error: "Invalid email format",
      });
    }
  }

  next();
};

// GET /api/referrals - Get all referrals with pagination and filters
router.get("/", async (req: Request, res: Response) => {
  try {
    const filters: QueryFilters = {
      page: parseInt(req.query.page as string) || 1,
      limit: parseInt(req.query.limit as string) || 10,
      status: req.query.status as string,
      search: req.query.search as string,
      sortBy: (req.query.sortBy as string) || "created_at",
      sortOrder: (req.query.sortOrder as "ASC" | "DESC") || "DESC",
    };

    const result = await RippleReferralModel.findAll(filters);
    res.json(result);
  } catch (error) {
    console.error("Error fetching referrals:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch referrals",
    });
  }
});

// GET /api/referrals/stats - Get referral statistics
router.get("/stats", async (req: Request, res: Response) => {
  try {
    const stats = await RippleReferralModel.getStats();
    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch statistics",
    });
  }
});

// GET /api/referrals/:id - Get referral by ID
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        error: "Invalid ID format",
      });
    }

    const referral = await RippleReferralModel.findById(id);
    if (!referral) {
      return res.status(404).json({
        success: false,
        error: "Referral not found",
      });
    }

    res.json({
      success: true,
      data: referral,
    });
  } catch (error) {
    console.error("Error fetching referral:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch referral",
    });
  }
});

// POST /api/referrals - Create new referral
router.post(
  "/",
  validateCreateReferral,
  async (req: Request, res: Response) => {
    try {
      const referralData: CreateReferralRequest = req.body;

      // Check if referral code already exists
      const existingReferralCode = await RippleReferralModel.referralCodeExists(
        referralData.referral_code
      );
      if (existingReferralCode) {
        return res.status(409).json({
          success: false,
          error: "Referral code already exists",
        });
      }

      // Check if email already exists
      const existingEmail = await RippleReferralModel.emailExists(
        referralData.email
      );
      if (existingEmail) {
        return res.status(409).json({
          success: false,
          error: "Email already exists",
        });
      }

      const newReferral = await RippleReferralModel.create(referralData);
      res.status(201).json({
        success: true,
        data: newReferral,
        message: "Referral created successfully",
      });
    } catch (error) {
      console.error("Error creating referral:", error);
      res.status(500).json({
        success: false,
        error: "Failed to create referral",
      });
    }
  }
);

// PUT /api/referrals/:id - Update referral
router.put(
  "/:id",
  validateUpdateReferral,
  async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({
          success: false,
          error: "Invalid ID format",
        });
      }

      const updateData: UpdateReferralRequest = req.body;

      // Check if referral exists
      const existingReferral = await RippleReferralModel.findById(id);
      if (!existingReferral) {
        return res.status(404).json({
          success: false,
          error: "Referral not found",
        });
      }

      // Check if referral code already exists (if being updated)
      if (updateData.referral_code) {
        const existingReferralCode =
          await RippleReferralModel.referralCodeExists(
            updateData.referral_code,
            id
          );
        if (existingReferralCode) {
          return res.status(409).json({
            success: false,
            error: "Referral code already exists",
          });
        }
      }

      // Check if email already exists (if being updated)
      if (updateData.email) {
        const existingEmail = await RippleReferralModel.emailExists(
          updateData.email,
          id
        );
        if (existingEmail) {
          return res.status(409).json({
            success: false,
            error: "Email already exists",
          });
        }
      }

      const updatedReferral = await RippleReferralModel.updateById(
        id,
        updateData
      );
      res.json({
        success: true,
        data: updatedReferral,
        message: "Referral updated successfully",
      });
    } catch (error) {
      console.error("Error updating referral:", error);
      res.status(500).json({
        success: false,
        error: "Failed to update referral",
      });
    }
  }
);

// DELETE /api/referrals/:id - Delete referral
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        error: "Invalid ID format",
      });
    }

    const deleted = await RippleReferralModel.deleteById(id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: "Referral not found",
      });
    }

    res.json({
      success: true,
      message: "Referral deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting referral:", error);
    res.status(500).json({
      success: false,
      error: "Failed to delete referral",
    });
  }
});

export default router;
