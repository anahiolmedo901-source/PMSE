-- Precios de las cotizaciones (panel → Cotizaciones → detalle).
-- Importar una sola vez en phpMyAdmin, con la base del sitio seleccionada, ANTES de redistribuir.
-- Guarda moneda, precio por artículo y extras opcionales (impuestos, envío, etc.) como JSON.
ALTER TABLE quote_requests ADD COLUMN pricing JSON NULL AFTER internal_notes;
