-- V1__create_tables.sql
-- Imperius Fitness Gym — Creación inicial de tablas (PostgreSQL)

CREATE TABLE IF NOT EXISTS users (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(100)  NOT NULL,
    last_name       VARCHAR(100)  NOT NULL,
    document_type   VARCHAR(10)   NOT NULL,
    document_number VARCHAR(50)   NOT NULL UNIQUE,
    email           VARCHAR(150)  NOT NULL UNIQUE,
    password        VARCHAR(255)  NOT NULL,
    role            VARCHAR(20)   NOT NULL DEFAULT 'USER',
    security_question VARCHAR(255),
    security_answer   VARCHAR(255),
    created_at      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

CREATE TABLE IF NOT EXISTS products (
    id          VARCHAR(50)   NOT NULL PRIMARY KEY,
    name        VARCHAR(200)  NOT NULL,
    category    VARCHAR(100)  NOT NULL,
    subcategory VARCHAR(100),
    price       DECIMAL(12,2) NOT NULL,
    image       TEXT,
    description TEXT,
    features    TEXT,
    bestseller  BOOLEAN       NOT NULL DEFAULT false,
    active      BOOLEAN       NOT NULL DEFAULT true
);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_active ON products(active);

CREATE TABLE IF NOT EXISTS offers (
    id                  BIGSERIAL PRIMARY KEY,
    product_id          VARCHAR(50)   NOT NULL UNIQUE,
    original_price      DECIMAL(12,2) NOT NULL,
    current_price       DECIMAL(12,2) NOT NULL,
    discount_percentage INT           NOT NULL,
    start_date          TIMESTAMP     NOT NULL,
    end_date            TIMESTAMP     NOT NULL,
    title               VARCHAR(200),
    description         TEXT,
    created_at          TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_offers_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_offers_dates ON offers(start_date, end_date);

CREATE TABLE IF NOT EXISTS reviews (
    id          BIGSERIAL PRIMARY KEY,
    product_id  VARCHAR(50)   NOT NULL,
    user_id     BIGINT        NOT NULL,
    user_email  VARCHAR(150)  NOT NULL,
    user_name   VARCHAR(200)  NOT NULL,
    rating      INT           NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment     TEXT          NOT NULL,
    edited      BOOLEAN       NOT NULL DEFAULT false,
    created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP,
    CONSTRAINT fk_reviews_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    CONSTRAINT fk_reviews_user    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE (product_id, user_id)
);
CREATE INDEX IF NOT EXISTS idx_reviews_product ON reviews(product_id);

CREATE TABLE IF NOT EXISTS review_replies (
    id          BIGSERIAL PRIMARY KEY,
    review_id   BIGINT        NOT NULL,
    user_id     BIGINT        NOT NULL,
    user_email  VARCHAR(150)  NOT NULL,
    user_name   VARCHAR(200)  NOT NULL,
    comment     TEXT          NOT NULL,
    created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_replies_review FOREIGN KEY (review_id) REFERENCES reviews(id) ON DELETE CASCADE,
    CONSTRAINT fk_replies_user   FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS cart_items (
    id                    BIGSERIAL PRIMARY KEY,
    user_id               BIGINT        NOT NULL,
    product_id            VARCHAR(50)   NOT NULL,
    quantity              INT           NOT NULL DEFAULT 1,
    price_at_time         DECIMAL(12,2) NOT NULL,
    original_price_at_time DECIMAL(12,2),
    added_at              TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_cart_user    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_cart_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    UNIQUE (user_id, product_id)
);

CREATE TABLE IF NOT EXISTS wishlist_items (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT      NOT NULL,
    product_id  VARCHAR(50) NOT NULL,
    added_at    TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_wishlist_user    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_wishlist_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    UNIQUE (user_id, product_id)
);

CREATE TABLE IF NOT EXISTS purchases (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT        NOT NULL,
    total           DECIMAL(14,2) NOT NULL,
    status          VARCHAR(30)   NOT NULL DEFAULT 'COMPLETED',
    payment_method  VARCHAR(50),
    created_at      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_purchases_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_purchases_user ON purchases(user_id);

CREATE TABLE IF NOT EXISTS purchase_items (
    id                  BIGSERIAL PRIMARY KEY,
    purchase_id         BIGINT        NOT NULL,
    product_id          VARCHAR(50)   NOT NULL,
    product_name        VARCHAR(200)  NOT NULL,
    quantity            INT           NOT NULL,
    unit_price          DECIMAL(12,2) NOT NULL,
    original_price      DECIMAL(12,2),
    subtotal            DECIMAL(14,2) NOT NULL,
    CONSTRAINT fk_purchase_items_purchase FOREIGN KEY (purchase_id) REFERENCES purchases(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS notifications (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT       NOT NULL,
    type        VARCHAR(20)  NOT NULL DEFAULT 'OFFER',
    title       VARCHAR(200) NOT NULL,
    message     TEXT         NOT NULL,
    product_id  VARCHAR(50),
    "read"      BOOLEAN      NOT NULL DEFAULT false,
    created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);

CREATE TABLE IF NOT EXISTS refresh_tokens (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT       NOT NULL UNIQUE,
    token       VARCHAR(512) NOT NULL UNIQUE,
    expires_at  TIMESTAMP    NOT NULL,
    created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_refresh_tokens_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
