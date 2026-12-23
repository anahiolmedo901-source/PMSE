-- PMSE · Esquema para MySQL 8 / MariaDB 10.4+ (Hostinger, XAMPP).
-- Importar en phpMyAdmin (pestaña Importar) en una base vacía, antes de datos.sql.
--
-- Equivale a supabase/migrations: mismas tablas y columnas. Lo que en Supabase hacía
-- RLS (que el público solo vea lo publicado) lo hace ahora el código del servidor,
-- que es el único que se conecta a la base.
-- Fechas en UTC. Listas (especificaciones, correos) y datos clave van como JSON.

SET NAMES utf8mb4;
SET time_zone = '+00:00';

-- ---------------------------------------------------------------------------
-- Usuarios del panel. role: admin (todo), manager (gerente), NULL (sin acceso).
-- ---------------------------------------------------------------------------
CREATE TABLE users (
  id CHAR(36) NOT NULL DEFAULT (UUID()),
  email VARCHAR(200) NOT NULL,
  password_hash VARCHAR(255) NULL,
  full_name VARCHAR(160) NULL,
  role ENUM('admin', 'manager') NULL,
  last_sign_in_at DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY users_email_uq (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sesiones abiertas del panel. La cookie lleva un código al azar; aquí solo se guarda
-- su huella (SHA-256), así que quien vea la tabla no puede entrar con ella.
CREATE TABLE sessions (
  token_hash CHAR(64) NOT NULL,
  user_id CHAR(36) NOT NULL,
  expires_at DATETIME(3) NOT NULL,
  -- 1 = se abrió con un enlace de invitación o recuperación: durante 30 minutos puede
  -- poner contraseña sin escribir la anterior.
  from_link TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (token_hash),
  KEY sessions_user_idx (user_id),
  CONSTRAINT sessions_user_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Enlaces de un solo uso para poner contraseña (invitación o «olvidé mi contraseña»).
CREATE TABLE password_tokens (
  token_hash CHAR(64) NOT NULL,
  user_id CHAR(36) NOT NULL,
  purpose ENUM('invite', 'recovery') NOT NULL,
  expires_at DATETIME(3) NOT NULL,
  used_at DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (token_hash),
  KEY password_tokens_user_idx (user_id),
  CONSTRAINT password_tokens_user_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- Configuración global (una sola fila, id = 1)
-- ---------------------------------------------------------------------------
CREATE TABLE site_settings (
  id TINYINT UNSIGNED NOT NULL DEFAULT 1,
  company VARCHAR(200) NOT NULL,
  phone_office VARCHAR(30) NOT NULL,
  phone_mobile VARCHAR(30) NULL,
  email VARCHAR(200) NOT NULL,
  street VARCHAR(200) NOT NULL,
  city VARCHAR(100) NOT NULL,
  region VARCHAR(100) NOT NULL,
  postal_code VARCHAR(20) NOT NULL,
  -- {"es": "...", "en": "..."}; NULL mientras no se confirme.
  hours JSON NULL,
  socials JSON NOT NULL DEFAULT ('{}'),
  -- Correos extra que reciben el aviso de nueva cotización: ["a@b.com", ...]
  notify_emails JSON NOT NULL DEFAULT ('[]'),
  seo_title_es VARCHAR(255) NULL,
  seo_title_en VARCHAR(255) NULL,
  seo_description_es TEXT NULL,
  seo_description_en TEXT NULL,
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  CONSTRAINT site_settings_una_fila CHECK (id = 1)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- Catálogo
-- ---------------------------------------------------------------------------
CREATE TABLE categories (
  id VARCHAR(60) NOT NULL,
  name_es VARCHAR(200) NOT NULL,
  name_en VARCHAR(200) NULL,
  tag_es VARCHAR(200) NULL,
  tag_en VARCHAR(200) NULL,
  description_es TEXT NULL,
  description_en TEXT NULL,
  image_path VARCHAR(500) NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  CONSTRAINT categories_id_formato CHECK (id REGEXP '^[a-z0-9-]+$')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE products (
  id CHAR(36) NOT NULL DEFAULT (UUID()),
  category_id VARCHAR(60) NOT NULL,
  slug VARCHAR(160) NOT NULL,
  sku VARCHAR(60) NOT NULL,
  brand VARCHAR(100) NULL,
  name_es VARCHAR(255) NOT NULL,
  name_en VARCHAR(255) NULL,
  summary_es TEXT NULL,
  summary_en TEXT NULL,
  description_es TEXT NULL,
  description_en TEXT NULL,
  specs_es JSON NOT NULL DEFAULT ('[]'),
  specs_en JSON NOT NULL DEFAULT ('[]'),
  apps_es JSON NOT NULL DEFAULT ('[]'),
  apps_en JSON NOT NULL DEFAULT ('[]'),
  incl_es JSON NOT NULL DEFAULT ('[]'),
  incl_en JSON NOT NULL DEFAULT ('[]'),
  -- {"pressure": {"es": "...", "en": "..."}, "flow": ..., "capacity": ..., "format": ...}
  kpis JSON NOT NULL DEFAULT ('{}'),
  `condition` ENUM('new', 'used', 'refurbished') NOT NULL DEFAULT 'new',
  availability ENUM('available', 'on_order', 'sold') NOT NULL DEFAULT 'available',
  price_public DECIMAL(12, 2) NULL,
  show_price TINYINT(1) NOT NULL DEFAULT 0,
  datasheet_path VARCHAR(500) NULL,
  featured TINYINT(1) NOT NULL DEFAULT 0,
  status ENUM('draft', 'published', 'archived') NOT NULL DEFAULT 'draft',
  sort_order INT NOT NULL DEFAULT 0,
  deleted_at DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY products_slug_uq (slug),
  UNIQUE KEY products_sku_uq (sku),
  KEY products_public_idx (status, deleted_at, sort_order),
  CONSTRAINT products_category_fk FOREIGN KEY (category_id) REFERENCES categories (id) ON UPDATE CASCADE,
  CONSTRAINT products_slug_formato CHECK (slug REGEXP '^[a-z0-9-]+$'),
  CONSTRAINT products_precio CHECK (price_public IS NULL OR price_public >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE product_images (
  id CHAR(36) NOT NULL DEFAULT (UUID()),
  product_id CHAR(36) NOT NULL,
  path VARCHAR(500) NOT NULL,
  alt_es VARCHAR(300) NULL,
  alt_en VARCHAR(300) NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY product_images_product_idx (product_id, sort_order),
  CONSTRAINT product_images_product_fk FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- Contenido de la página
-- ---------------------------------------------------------------------------
CREATE TABLE hero_slides (
  id CHAR(36) NOT NULL DEFAULT (UUID()),
  `key` VARCHAR(60) NULL,
  title_es VARCHAR(255) NOT NULL,
  title_en VARCHAR(255) NULL,
  desc_es TEXT NULL,
  desc_en TEXT NULL,
  image_desktop VARCHAR(500) NULL,
  image_mobile VARCHAR(500) NULL,
  alt_es VARCHAR(300) NULL,
  alt_en VARCHAR(300) NULL,
  cta_label_es VARCHAR(100) NULL,
  cta_label_en VARCHAR(100) NULL,
  cta_href VARCHAR(500) NULL,
  starts_at DATETIME(3) NULL,
  ends_at DATETIME(3) NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY hero_slides_key_uq (`key`),
  CONSTRAINT hero_slides_fechas CHECK (ends_at IS NULL OR starts_at IS NULL OR ends_at > starts_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE services (
  id CHAR(36) NOT NULL DEFAULT (UUID()),
  icon VARCHAR(60) NULL,
  title_es VARCHAR(255) NOT NULL,
  title_en VARCHAR(255) NULL,
  desc_es TEXT NULL,
  desc_en TEXT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Cada sección de la página de inicio: nombre (key), contenido, si se ve y en qué orden.
CREATE TABLE page_sections (
  `key` VARCHAR(60) NOT NULL,
  content JSON NOT NULL DEFAULT ('{}'),
  is_visible TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`key`),
  CONSTRAINT page_sections_key_formato CHECK (`key` REGEXP '^[a-z0-9_-]+$')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- Cotizaciones. El folio (PMSE-2027-0001) lo arma el servidor con seq al guardar.
-- ---------------------------------------------------------------------------
CREATE TABLE quote_requests (
  id CHAR(36) NOT NULL DEFAULT (UUID()),
  seq INT UNSIGNED NOT NULL AUTO_INCREMENT,
  folio VARCHAR(30) NULL,
  name VARCHAR(120) NOT NULL,
  company VARCHAR(160) NOT NULL,
  client_type ENUM('municipality', 'contractor', 'plumber', 'homeowner') NOT NULL,
  email VARCHAR(200) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  notes TEXT NULL,
  locale ENUM('es', 'en') NOT NULL DEFAULT 'es',
  status ENUM('new', 'reviewing', 'quoted', 'won', 'lost') NOT NULL DEFAULT 'new',
  internal_notes TEXT NULL,
  -- Precios que agrega ventas: moneda, precio por artículo y extras (src/lib/cotizacion-precios.ts).
  pricing JSON NULL,
  assigned_to CHAR(36) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY quote_requests_seq_uq (seq),
  UNIQUE KEY quote_requests_folio_uq (folio),
  KEY quote_requests_status_idx (status, created_at),
  CONSTRAINT quote_requests_assigned_fk FOREIGN KEY (assigned_to) REFERENCES users (id) ON DELETE SET NULL,
  CONSTRAINT quote_requests_name_len CHECK (CHAR_LENGTH(name) BETWEEN 2 AND 120),
  CONSTRAINT quote_requests_company_len CHECK (CHAR_LENGTH(company) BETWEEN 2 AND 160),
  CONSTRAINT quote_requests_notes_len CHECK (notes IS NULL OR CHAR_LENGTH(notes) <= 2000)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE quote_items (
  id CHAR(36) NOT NULL DEFAULT (UUID()),
  quote_id CHAR(36) NOT NULL,
  product_id CHAR(36) NULL,
  -- Copia del nombre y SKU al momento de cotizar, por si el producto cambia o se borra.
  product_name VARCHAR(255) NOT NULL,
  sku VARCHAR(60) NULL,
  qty INT NOT NULL,
  PRIMARY KEY (id),
  KEY quote_items_quote_idx (quote_id),
  CONSTRAINT quote_items_quote_fk FOREIGN KEY (quote_id) REFERENCES quote_requests (id) ON DELETE CASCADE,
  CONSTRAINT quote_items_product_fk FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE SET NULL,
  CONSTRAINT quote_items_qty CHECK (qty BETWEEN 1 AND 99)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- Biblioteca de medios e historial de cambios
-- ---------------------------------------------------------------------------
CREATE TABLE media (
  id CHAR(36) NOT NULL DEFAULT (UUID()),
  bucket VARCHAR(60) NOT NULL DEFAULT 'catalogo',
  path VARCHAR(500) NOT NULL,
  mime_type ENUM('image/webp', 'image/avif', 'image/jpeg', 'image/png', 'application/pdf') NOT NULL,
  size_bytes INT UNSIGNED NOT NULL,
  alt_es VARCHAR(300) NULL,
  alt_en VARCHAR(300) NULL,
  uploaded_by CHAR(36) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY media_bucket_path_uq (bucket, path),
  CONSTRAINT media_uploaded_by_fk FOREIGN KEY (uploaded_by) REFERENCES users (id) ON DELETE SET NULL,
  CONSTRAINT media_size CHECK (size_bytes > 0 AND size_bytes <= 10485760)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Lo escribe el servidor cada vez que el panel cambia algo.
CREATE TABLE audit_log (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  actor CHAR(36) NULL,
  action ENUM('insert', 'update', 'delete') NOT NULL,
  table_name VARCHAR(60) NOT NULL,
  row_id VARCHAR(100) NULL,
  old_data JSON NULL,
  new_data JSON NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY audit_log_table_idx (table_name, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
