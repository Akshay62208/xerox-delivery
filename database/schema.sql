-- ============================================================================
-- XeroxGo Database Schema (reference only)
-- Spring Boot + Hibernate will auto-create/update these tables on startup
-- (spring.jpa.hibernate.ddl-auto=update in application.properties).
-- This file is provided for manual inspection or if you prefer to create
-- the schema by hand instead of relying on Hibernate.
-- ============================================================================

CREATE DATABASE IF NOT EXISTS xerox_db;
USE xerox_db;

CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    role ENUM('CUSTOMER','ADMIN','SHOP','DELIVERY') NOT NULL,
    shop_name VARCHAR(255),
    address VARCHAR(500),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_id BIGINT NOT NULL,
    shop_id BIGINT,
    delivery_person_id BIGINT,

    original_file_name VARCHAR(255) NOT NULL,
    stored_file_name VARCHAR(255) NOT NULL,
    file_url VARCHAR(500) NOT NULL,
    file_size_bytes BIGINT,

    copies INT NOT NULL,
    print_color ENUM('BLACK_AND_WHITE','COLOUR') NOT NULL,
    paper_size ENUM('A4','A3') NOT NULL,
    print_side ENUM('SINGLE_SIDE','BACK_TO_BACK') NOT NULL,
    binding_required BOOLEAN NOT NULL,
    binding_type ENUM('NONE','SPIRAL','STAPLE','HARDCOVER','SOFTCOVER'),
    additional_instructions VARCHAR(1000),
    delivery_location VARCHAR(500) NOT NULL,
    estimated_price DOUBLE,

    status ENUM('PLACED','SHOP_ASSIGNED','DELIVERY_ASSIGNED','PRINTING',
                'READY_FOR_PICKUP','PICKED_UP','OUT_FOR_DELIVERY','DELIVERED','CANCELLED')
                NOT NULL DEFAULT 'PLACED',

    created_at DATETIME NOT NULL,
    updated_at DATETIME,

    FOREIGN KEY (customer_id) REFERENCES users(id),
    FOREIGN KEY (shop_id) REFERENCES users(id),
    FOREIGN KEY (delivery_person_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS order_status_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    status ENUM('PLACED','SHOP_ASSIGNED','DELIVERY_ASSIGNED','PRINTING',
                'READY_FOR_PICKUP','PICKED_UP','OUT_FOR_DELIVERY','DELIVERED','CANCELLED') NOT NULL,
    note VARCHAR(500),
    timestamp DATETIME NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id)
);

-- ============================================================================
-- OPTIONAL SEED DATA
-- Passwords below are all "password123" — replace or remove before real use.
-- Use the /api/auth/register endpoint instead in normal operation; this is
-- just a shortcut for local testing. The bcrypt hash below corresponds to
-- "password123".
-- ============================================================================

-- INSERT INTO users (name, email, password, phone, role, shop_name, address, active, created_at) VALUES
-- ('Admin User', 'admin@xerox.com', '$2a$10$examplehashexamplehashexamplehashexamplehash', '9000000000', 'ADMIN', NULL, NULL, TRUE, NOW()),
-- ('City Xerox Center', 'shop1@xerox.com', '$2a$10$examplehashexamplehashexamplehashexamplehash', '9000000001', 'SHOP', 'City Xerox Center', 'MG Road, Bengaluru', TRUE, NOW()),
-- ('Ravi Kumar', 'delivery1@xerox.com', '$2a$10$examplehashexamplehashexamplehashexamplehash', '9000000002', 'DELIVERY', NULL, 'Bengaluru', TRUE, NOW());

-- NOTE: Generate real bcrypt hashes via the /api/auth/register endpoint instead
-- of inserting rows directly — this guarantees the hash matches the app's
-- BCryptPasswordEncoder configuration.
