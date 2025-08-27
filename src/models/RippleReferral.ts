import { query } from "../config/database";
import { 
  RippleReferral, 
  CreateReferralRequest, 
  UpdateReferralRequest, 
  QueryFilters,
  PaginatedResponse 
} from "../types";

export class RippleReferralModel {
  
  // Create a new referral
  static async create(data: CreateReferralRequest): Promise<RippleReferral> {
    const {
      referral_code,
      email,
      first_name,
      last_name,
      phone,
      company,
      position,
      notes
    } = data;

    const result = await query(`
      INSERT INTO ripple_referrals 
      (referral_code, email, first_name, last_name, phone, company, position, notes)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `, [referral_code, email, first_name, last_name, phone, company, position, notes]);

    return result.rows[0];
  }

  // Get referral by ID
  static async findById(id: number): Promise<RippleReferral | null> {
    const result = await query(
      'SELECT * FROM ripple_referrals WHERE id = $1',
      [id]
    );
    return result.rows[0] || null;
  }

  // Get referral by referral code
  static async findByReferralCode(referralCode: string): Promise<RippleReferral | null> {
    const result = await query(
      'SELECT * FROM ripple_referrals WHERE referral_code = $1',
      [referralCode]
    );
    return result.rows[0] || null;
  }

  // Get referral by email
  static async findByEmail(email: string): Promise<RippleReferral | null> {
    const result = await query(
      'SELECT * FROM ripple_referrals WHERE email = $1',
      [email]
    );
    return result.rows[0] || null;
  }

  // Get all referrals with pagination and filters
  static async findAll(filters: QueryFilters = {}): Promise<PaginatedResponse<RippleReferral>> {
    const {
      page = 1,
      limit = 10,
      status,
      search,
      sortBy = 'created_at',
      sortOrder = 'DESC'
    } = filters;

    const offset = (page - 1) * limit;
    
    // Build WHERE clause
    let whereClause = 'WHERE 1=1';
    const params: any[] = [];
    let paramCount = 0;

    if (status) {
      paramCount++;
      whereClause += ` AND status = $${paramCount}`;
      params.push(status);
    }

    if (search) {
      paramCount++;
      whereClause += ` AND (
        first_name ILIKE $${paramCount} OR 
        last_name ILIKE $${paramCount} OR 
        email ILIKE $${paramCount} OR 
        company ILIKE $${paramCount} OR
        referral_code ILIKE $${paramCount}
      )`;
      params.push(`%${search}%`);
    }

    // Get total count
    const countResult = await query(
      `SELECT COUNT(*) FROM ripple_referrals ${whereClause}`,
      params
    );
    const total = parseInt(countResult.rows[0].count);

    // Get paginated results
    paramCount++;
    const dataResult = await query(`
      SELECT * FROM ripple_referrals 
      ${whereClause}
      ORDER BY ${sortBy} ${sortOrder}
      LIMIT $${paramCount} OFFSET $${paramCount + 1}
    `, [...params, limit, offset]);

    const totalPages = Math.ceil(total / limit);

    return {
      success: true,
      data: dataResult.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages
      }
    };
  }

  // Update referral by ID
  static async updateById(id: number, data: UpdateReferralRequest): Promise<RippleReferral | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 0;

    // Build dynamic update query
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined) {
        paramCount++;
        fields.push(`${key} = $${paramCount}`);
        values.push(value);
      }
    });

    if (fields.length === 0) {
      return this.findById(id);
    }

    paramCount++;
    values.push(id);

    const result = await query(`
      UPDATE ripple_referrals 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${paramCount}
      RETURNING *
    `, values);

    return result.rows[0] || null;
  }

  // Delete referral by ID
  static async deleteById(id: number): Promise<boolean> {
    const result = await query(
      'DELETE FROM ripple_referrals WHERE id = $1 RETURNING id',
      [id]
    );
    return result.rowCount > 0;
  }

  // Get referral statistics
  static async getStats() {
    const result = await query(`
      SELECT 
        COUNT(*) as total_referrals,
        COUNT(CASE WHEN status = 'active' THEN 1 END) as active_referrals,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_referrals,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_referrals,
        COUNT(CASE WHEN status = 'inactive' THEN 1 END) as inactive_referrals
      FROM ripple_referrals
    `);

    return result.rows[0];
  }

  // Check if referral code exists
  static async referralCodeExists(referralCode: string, excludeId?: number): Promise<boolean> {
    let queryText = 'SELECT id FROM ripple_referrals WHERE referral_code = $1';
    const params: any[] = [referralCode];

    if (excludeId) {
      queryText += ' AND id != $2';
      params.push(excludeId);
    }

    const result = await query(queryText, params);
    return result.rowCount > 0;
  }

  // Check if email exists
  static async emailExists(email: string, excludeId?: number): Promise<boolean> {
    let queryText = 'SELECT id FROM ripple_referrals WHERE email = $1';
    const params: any[] = [email];

    if (excludeId) {
      queryText += ' AND id != $2';
      params.push(excludeId);
    }

    const result = await query(queryText, params);
    return result.rowCount > 0;
  }
}
