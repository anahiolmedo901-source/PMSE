-- Carrusel de inicio, 30 de diciembre de 2026: la primera diapositiva menciona también las destapadoras Gorlitz™.
-- Solo cambia la diapositiva si sigue con el texto del 26 de diciembre: si ya se editó en el panel, se respeta.
-- Se puede importar más de una vez.
SET NAMES utf8mb4;

UPDATE hero_slides SET desc_es = 'Camiones combinados y hidrolavadores PipeHunter™, jetters HotJet USA®, cámaras Hathorn®, boquillas Red Dawg® y Copperhead™, destapadoras Gorlitz™ y herramientas Max-Life™, con refacciones y servicio en Gardena, CA.', desc_en = 'PipeHunter™ combination trucks and jetters, HotJet USA® jetters, Hathorn® inspection cameras, Red Dawg® and Copperhead™ nozzles, Gorlitz™ drain machines and Max-Life™ tools, with parts and service in Gardena, CA.' WHERE `key` = 'drenaje' AND desc_es = 'Camiones combinados y hidrolavadores PipeHunter™, jetters HotJet USA®, cámaras Hathorn®, boquillas Red Dawg® y Copperhead™ y herramientas Max-Life™, con refacciones y servicio en Gardena, CA.';
