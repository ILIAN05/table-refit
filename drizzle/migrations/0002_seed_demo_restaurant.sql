INSERT INTO public.restaurants (id, name, slug, is_demo, opening_hours) VALUES
('d0000000-0000-4000-8000-000000000001', 'Bistro Devil''s breath', 'bistro-devils-breath', true,
 '{"tue":[["11:30","14:30"],["18:00","22:30"]],"wed":[["11:30","14:30"],["18:00","22:30"]],"thu":[["11:30","14:30"],["18:00","22:30"]],"fri":[["11:30","14:30"],["18:00","01:00"]],"sat":[["18:00","01:00"]],"sun":[["11:30","21:00"]]}')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.pos_connections (restaurant_id, provider, status)
VALUES ('d0000000-0000-4000-8000-000000000001', 'manual', 'active') ON CONFLICT (restaurant_id) DO NOTHING;

INSERT INTO public.tables (id, restaurant_id, number, area, qr_token)
SELECT ('d0000000-0000-4000-8005-0000000000' || lpad(n::text, 2, '0'))::uuid,
       'd0000000-0000-4000-8000-000000000001', n,
       CASE WHEN n <= 6 THEN 'Zaal' ELSE 'Terras' END,
       'demo-t' || lpad(n::text, 2, '0')
FROM generate_series(1, 10) n
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.menu_categories (id, restaurant_id, name, name_fr, name_en, station, sort_order) VALUES
('d0000000-0000-4000-8001-000000000001','d0000000-0000-4000-8000-000000000001','Voorgerechten','Entrées','Starters','kitchen',1),
('d0000000-0000-4000-8001-000000000002','d0000000-0000-4000-8000-000000000001','Hoofdgerechten','Plats principaux','Main courses','kitchen',2),
('d0000000-0000-4000-8001-000000000003','d0000000-0000-4000-8000-000000000001','Desserts','Desserts','Desserts','kitchen',3),
('d0000000-0000-4000-8001-000000000004','d0000000-0000-4000-8000-000000000001','Bieren','Bières','Beers','bar',4),
('d0000000-0000-4000-8001-000000000005','d0000000-0000-4000-8000-000000000001','Frisdranken & warme dranken','Softs & boissons chaudes','Soft & hot drinks','bar',5)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.menu_items (id, restaurant_id, category_id, name, name_fr, name_en, description, description_fr, description_en, price, allergens, sort_order) VALUES
('d0000000-0000-4000-8002-000000000001','d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8001-000000000001','Américain préparé','Américain préparé','Steak tartare','Met toast en frietjes','Avec toasts et frites','With toast and fries',16.50,'{eggs,mustard,gluten}',1),
('d0000000-0000-4000-8002-000000000002','d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8001-000000000001','Huisgemaakte paté','Pâté maison','Homemade pâté','Met uienconfituur en brood','Avec confit d''oignons et pain','With onion jam and bread',11.00,'{gluten,celery,sulphites}',2),
('d0000000-0000-4000-8002-000000000003','d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8001-000000000002','Stoofvlees met frietjes','Carbonnade flamande et frites','Flemish beef stew with fries','Op grootmoeders wijze, met bruin bier','À l''ancienne, à la bière brune','Grandmother''s recipe, with brown beer',21.50,'{gluten,celery,mustard}',1),
('d0000000-0000-4000-8002-000000000004','d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8001-000000000002','Steak frites','Steak frites','Steak and fries','Belgisch witblauw, 250 g','Blanc-bleu belge, 250 g','Belgian Blue beef, 250 g',26.00,'{}',2),
('d0000000-0000-4000-8002-000000000005','d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8001-000000000002','Vol-au-vent','Vol-au-vent','Vol-au-vent','Kip, balletjes en champignons in roomsaus','Poulet, boulettes et champignons en sauce crème','Chicken, meatballs and mushrooms in cream sauce',20.00,'{gluten,milk,eggs,celery}',3),
('d0000000-0000-4000-8002-000000000006','d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8001-000000000002','Balletjes in tomatensaus','Boulettes sauce tomate','Meatballs in tomato sauce','Met frietjes of brood','Avec frites ou pain','With fries or bread',18.50,'{gluten,eggs,celery}',4),
('d0000000-0000-4000-8002-000000000007','d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8001-000000000002','Boulets à la liégeoise','Boulets à la liégeoise','Liège-style meatballs','Met sirop de Liège','Au sirop de Liège','With Liège syrup',19.50,'{gluten,eggs,mustard}',5),
('d0000000-0000-4000-8002-000000000008','d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8001-000000000002','Spareribs','Travers de porc','Spare ribs','Gemarineerd, met looksaus','Marinés, sauce à l''ail','Marinated, with garlic sauce',23.00,'{soybeans,mustard,celery,eggs}',6),
('d0000000-0000-4000-8002-000000000009','d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8001-000000000002','Konijn met pruimen','Lapin aux pruneaux','Rabbit with prunes','Gestoofd in Westmalle','Mijoté à la Westmalle','Braised in Westmalle',24.00,'{gluten,celery,sulphites}',7),
('d0000000-0000-4000-8002-000000000010','d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8001-000000000003','Dame blanche','Dame blanche','Dame blanche','Vanille-ijs met warme chocoladesaus','Glace vanille, chocolat chaud','Vanilla ice cream with hot chocolate',9.00,'{milk,eggs}',1),
('d0000000-0000-4000-8002-000000000011','d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8001-000000000003','Chocolademousse','Mousse au chocolat','Chocolate mousse','Huisgemaakt','Maison','Homemade',8.50,'{milk,eggs}',2),
('d0000000-0000-4000-8002-000000000012','d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8001-000000000004','Duvel','Duvel','Duvel','33 cl','33 cl','33 cl',5.50,'{gluten}',1),
('d0000000-0000-4000-8002-000000000013','d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8001-000000000004','Westmalle Tripel','Westmalle Tripel','Westmalle Tripel','33 cl','33 cl','33 cl',5.80,'{gluten}',2),
('d0000000-0000-4000-8002-000000000014','d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8001-000000000004','Jupiler','Jupiler','Jupiler','25 cl van het vat','25 cl à la pression','25 cl on tap',3.20,'{gluten}',3),
('d0000000-0000-4000-8002-000000000015','d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8001-000000000005','Spa Bruis','Spa Barisart','Spa sparkling water','25 cl','25 cl','25 cl',3.00,'{}',1),
('d0000000-0000-4000-8002-000000000016','d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8001-000000000005','Coca-Cola','Coca-Cola','Coca-Cola','20 cl','20 cl','20 cl',3.20,'{}',2),
('d0000000-0000-4000-8002-000000000017','d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8001-000000000005','Koffie','Café','Coffee','Met speculoos','Avec spéculoos','With speculoos',3.00,'{gluten,soybeans}',3)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.menu_item_options (id, restaurant_id, menu_item_id, group_name, group_name_fr, group_name_en, name, name_fr, name_en, price_delta, sort_order) VALUES
('d0000000-0000-4000-8004-000000000001','d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8002-000000000004','Bakwijze','Cuisson','Doneness','Blauw','Bleu','Blue',0,1),
('d0000000-0000-4000-8004-000000000002','d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8002-000000000004','Bakwijze','Cuisson','Doneness','Saignant','Saignant','Rare',0,2),
('d0000000-0000-4000-8004-000000000003','d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8002-000000000004','Bakwijze','Cuisson','Doneness','À point','À point','Medium',0,3),
('d0000000-0000-4000-8004-000000000004','d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8002-000000000004','Bakwijze','Cuisson','Doneness','Doorbakken','Bien cuit','Well done',0,4),
('d0000000-0000-4000-8004-000000000005','d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8002-000000000004','Saus','Sauce','Sauce','Béarnaise','Béarnaise','Béarnaise',0,5),
('d0000000-0000-4000-8004-000000000006','d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8002-000000000004','Saus','Sauce','Sauce','Pepersaus','Sauce au poivre','Pepper sauce',0,6),
('d0000000-0000-4000-8004-000000000007','d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8002-000000000004','Extra','Supplément','Extra','Extra saus','Sauce supplémentaire','Extra sauce',1.50,7)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.inventory_items (id, restaurant_id, name, unit, current_stock, low_stock_threshold, reset_stock) VALUES
('d0000000-0000-4000-8003-000000000001','d0000000-0000-4000-8000-000000000001','Steak witblauw 250 g','st',20,5,20),
('d0000000-0000-4000-8003-000000000002','d0000000-0000-4000-8000-000000000001','Stoofvlees (portie)','portie',15,4,15),
('d0000000-0000-4000-8003-000000000003','d0000000-0000-4000-8000-000000000001','Frieten','kg',10,2,10),
('d0000000-0000-4000-8003-000000000004','d0000000-0000-4000-8000-000000000001','Duvel 33 cl','fles',24,6,24),
('d0000000-0000-4000-8003-000000000005','d0000000-0000-4000-8000-000000000001','Vanille-ijs (portie)','portie',2,3,2)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.recipe_lines (restaurant_id, menu_item_id, inventory_item_id, quantity_per_portion) VALUES
('d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8002-000000000004','d0000000-0000-4000-8003-000000000001',1),
('d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8002-000000000004','d0000000-0000-4000-8003-000000000003',0.25),
('d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8002-000000000003','d0000000-0000-4000-8003-000000000002',1),
('d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8002-000000000003','d0000000-0000-4000-8003-000000000003',0.25),
('d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8002-000000000012','d0000000-0000-4000-8003-000000000004',1),
('d0000000-0000-4000-8000-000000000001','d0000000-0000-4000-8002-000000000010','d0000000-0000-4000-8003-000000000005',1)
ON CONFLICT (menu_item_id, inventory_item_id) DO NOTHING;
