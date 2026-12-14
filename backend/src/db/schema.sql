-- ====================================================================
-- Brew & Bite Database Schema (BRD Sec. 20)
-- Compatible with PostgreSQL and SQLite
-- ====================================================================

-- 1. Categories Table
CREATE TABLE IF NOT EXISTS categories (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    icon VARCHAR(100),
    description TEXT,
    display_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Menu Items Table (FR-15–FR-18, BRD Sec. 20)
CREATE TABLE IF NOT EXISTS menu_items (
    id VARCHAR(50) PRIMARY KEY,
    category_id VARCHAR(50) NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    name VARCHAR(150) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    description TEXT NOT NULL,
    image TEXT NOT NULL,
    available BOOLEAN NOT NULL DEFAULT TRUE, -- FR-16: Sold Out toggle
    popular BOOLEAN NOT NULL DEFAULT FALSE,
    is_special BOOLEAN NOT NULL DEFAULT FALSE, -- FR-17: Daily specials
    dietary_tags TEXT, -- JSON array or comma-delimited strings (e.g. '["vegan", "gluten-free"]')
    badges TEXT, -- JSON array (e.g. '["Signature", "Popular"]')
    origin_roast_notes TEXT, -- Origin/roast notes for coffee (BRD Sec. 20)
    prep_time_minutes INT DEFAULT 5,
    calories INT,
    options_json TEXT, -- JSON representation of sizeOptions, milkOptions, sugarOptions, extraOptions
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_menu_items_category ON menu_items(category_id);
CREATE INDEX IF NOT EXISTS idx_menu_items_available ON menu_items(available);
CREATE INDEX IF NOT EXISTS idx_menu_items_special ON menu_items(is_special);

-- 3. Orders Table (FR-10–FR-13, BRD Sec. 20)
-- NOTE: Guest checkout only (FR-13, FR-20). No customer accounts.
-- Payment collected out-of-band via WhatsApp / at pickup/delivery (FR-19).
CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(64) PRIMARY KEY,
    guest_customer_id UUID,
    fulfillment_type VARCHAR(20) NOT NULL, -- 'table' | 'delivery' (FR-10)
    table_number VARCHAR(20), -- Required for Table Pickup (FR-10)
    customer_name VARCHAR(150) NOT NULL,
    customer_phone VARCHAR(50) NOT NULL,
    customer_email VARCHAR(150),
    delivery_address TEXT, -- Required for Delivery (FR-10)
    delivery_unit VARCHAR(50),
    delivery_instructions TEXT,
    order_note TEXT, -- Optional order note (FR-11)
    subtotal DECIMAL(10, 2) NOT NULL,
    tax DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    delivery_fee DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    total_amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);
CREATE INDEX IF NOT EXISTS idx_orders_guest_customer_id ON orders(guest_customer_id);

-- 4. Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
    id VARCHAR(64) PRIMARY KEY,
    order_id VARCHAR(64) NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    menu_item_id VARCHAR(50) NOT NULL,
    name VARCHAR(150) NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    total_price DECIMAL(10, 2) NOT NULL,
    customizations_json TEXT -- Serialized size, milk, sugar, extras, instructions
);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);

