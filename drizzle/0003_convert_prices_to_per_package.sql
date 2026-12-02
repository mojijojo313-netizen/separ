UPDATE price_items SET base_price = CAST(base_price * 10 + 0.5 AS INTEGER) WHERE item_key IN ('rice-ir', 'rice-fr');
--> statement-breakpoint
UPDATE price_items SET base_price = CAST(base_price * 0.88 + 0.5 AS INTEGER) WHERE item_key = 'oil-liq';
--> statement-breakpoint
UPDATE price_items SET base_price = CAST(base_price * 5 + 0.5 AS INTEGER) WHERE item_key = 'oil-solid';
--> statement-breakpoint
UPDATE price_items SET base_price = CAST(base_price * 0.9 + 0.5 AS INTEGER) WHERE item_key IN ('lentil', 'pinto', 'splitpea', 'chickpea', 'dates');
--> statement-breakpoint
UPDATE price_items SET base_price = CAST(base_price * 0.7 + 0.5 AS INTEGER) WHERE item_key = 'pasta';
--> statement-breakpoint
UPDATE price_items SET base_price = CAST(base_price * 0.45 + 0.5 AS INTEGER) WHERE item_key = 'tea';
--> statement-breakpoint
UPDATE price_items SET base_price = CAST(base_price * 1.5 + 0.5 AS INTEGER) WHERE item_key = 'water';
--> statement-breakpoint
UPDATE price_items SET base_price = CAST(base_price * 0.5 + 0.5 AS INTEGER) WHERE item_key = 'walnut';
--> statement-breakpoint
UPDATE price_items SET base_price = CAST(base_price * 0.4 + 0.5 AS INTEGER) WHERE item_key = 'milkpowder';
--> statement-breakpoint
UPDATE price_items SET base_price = CAST(base_price * 5 + 0.5 AS INTEGER) WHERE item_key = 'bread';
