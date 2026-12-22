-- El camión combinado V311HNA deja de usar la marca Vac-Con (nombre, dirección y textos).
-- La dirección anterior (/es/catalogo/vac-con-v311hna) redirige sola a la nueva.
-- Se puede importar más de una vez: si ya se aplicó, no cambia nada.
UPDATE products
   SET slug = 'camion-combinado-v311hna',
       name_es = 'Camión combinado V311HNA',
       name_en = 'V311HNA Combination Sewer Truck'
 WHERE slug = 'vac-con-v311hna';

UPDATE product_images
   SET alt_es = REPLACE(REPLACE(alt_es, 'Vac-Con® ', ''), 'Vac-Con ', ''),
       alt_en = REPLACE(REPLACE(alt_en, 'Vac-Con® ', ''), 'Vac-Con ', '')
 WHERE alt_es LIKE '%Vac-Con%' OR alt_en LIKE '%Vac-Con%';

-- Trampa Vac-Trap de Max-Life: «Para Vactor® / Vac-Con®» → «Para Vactor®».
UPDATE products
   SET specs_es = REPLACE(specs_es, 'Vactor® / Vac-Con®', 'Vactor®'),
       specs_en = REPLACE(specs_en, 'Vactor® / Vac-Con®', 'Vactor®')
 WHERE specs_es LIKE '%Vac-Con%' OR specs_en LIKE '%Vac-Con%';
