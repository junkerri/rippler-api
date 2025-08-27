-- PostgreSQL initialization script for Ripple Referral API

-- Create the ripple_referrals table
CREATE TABLE IF NOT EXISTS ripple_referrals (
    id SERIAL PRIMARY KEY,
    referral_code VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    company VARCHAR(255),
    position VARCHAR(255),
    status VARCHAR(50) DEFAULT 'pending',
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_ripple_referrals_referral_code ON ripple_referrals(referral_code);
CREATE INDEX IF NOT EXISTS idx_ripple_referrals_email ON ripple_referrals(email);
CREATE INDEX IF NOT EXISTS idx_ripple_referrals_status ON ripple_referrals(status);
CREATE INDEX IF NOT EXISTS idx_ripple_referrals_created_at ON ripple_referrals(created_at);

-- Create a function to automatically update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create a trigger to automatically update the updated_at column
CREATE TRIGGER update_ripple_referrals_updated_at 
    BEFORE UPDATE ON ripple_referrals 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Insert some sample data
INSERT INTO ripple_referrals (referral_code, email, first_name, last_name, phone, company, position, status) VALUES
('REF001', 'john.doe@example.com', 'John', 'Doe', '+1234567890', 'Tech Corp', 'Software Engineer', 'active'),
('REF002', 'jane.smith@example.com', 'Jane', 'Smith', '+1234567891', 'Innovation Inc', 'Product Manager', 'pending')
ON CONFLICT (referral_code) DO NOTHING;

-- Grant permissions
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO admin;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO admin;

COMMENT ON TABLE ripple_referrals IS 'Stores referral information for the Ripple API';
COMMENT ON COLUMN ripple_referrals.referral_code IS 'Unique referral code for tracking';
COMMENT ON COLUMN ripple_referrals.status IS 'Current status: pending, active, inactive, completed';
