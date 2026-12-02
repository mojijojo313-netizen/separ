INSERT OR REPLACE INTO price_items (item_key, base_price, updated_at) SELECT item_key || '__mid', base_price, updated_at FROM price_items WHERE instr(item_key, '__') = 0;
--> statement-breakpoint
DELETE FROM price_items WHERE instr(item_key, '__') = 0;
