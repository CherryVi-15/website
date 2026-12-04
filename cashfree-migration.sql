begin;
alter table izih.orders drop constraint if exists orders_delivery_check;
alter table izih.orders add constraint orders_delivery_check check (delivery in (0,2000));
alter table izih.order_items drop constraint if exists order_items_pack_check;
alter table izih.order_items add constraint order_items_pack_check check (pack in (1,2,5,10));
alter table izih.orders add column if not exists confirmation_sent_at timestamptz;
commit;
