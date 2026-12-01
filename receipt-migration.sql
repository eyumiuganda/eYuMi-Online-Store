-- eYuMi customer receipts (additive migration; does not replace checkout/payment functions)
-- Run in Supabase SQL Editor once.

create table if not exists public.eyumi_receipts (
  order_id bigint primary key references public.orders(id) on delete cascade,
  receipt_number text not null unique,
  receipt_data jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.eyumi_receipts enable row level security;
revoke all on table public.eyumi_receipts from public, anon, authenticated;

create or replace function public.eyumi_make_receipt_after_order()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.eyumi_receipts (order_id, receipt_number, receipt_data)
  values (
    new.id,
    'EY-' || to_char(coalesce(new.created_at, now()), 'YYYY') || '-' || lpad(new.id::text, 6, '0'),
    jsonb_build_object(
      'order_id', new.id,
      'created_at', new.created_at,
      'customer_name', new.name,
      'customer_phone', new.phone,
      'items', new.items,
      'total', new.total,
      'order_status', new.status,
      'payment_method', new.payment_method,
      'town', new.town
    )
  )
  on conflict (order_id) do nothing;
  return new;
end;
$$;

revoke all on function public.eyumi_make_receipt_after_order() from public, anon, authenticated;

drop trigger if exists eyumi_orders_create_receipt on public.orders;
create trigger eyumi_orders_create_receipt
after insert on public.orders
for each row execute function public.eyumi_make_receipt_after_order();

-- Create receipt records for existing orders as well (including the orders already in the table).
insert into public.eyumi_receipts (order_id, receipt_number, receipt_data)
select
  o.id,
  'EY-' || to_char(coalesce(o.created_at, now()), 'YYYY') || '-' || lpad(o.id::text, 6, '0'),
  jsonb_build_object(
    'order_id', o.id,
    'created_at', o.created_at,
    'customer_name', o.name,
    'customer_phone', o.phone,
    'items', o.items,
    'total', o.total,
    'order_status', o.status,
    'payment_method', o.payment_method,
    'town', o.town
  )
from public.orders o
on conflict (order_id) do nothing;

-- Customer can retrieve a receipt only with that order's private cancellation token.
create or replace function public.get_eyumi_receipt(
  p_order_id bigint,
  p_cancel_token uuid
)
returns table(receipt_number text, receipt_data jsonb)
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_order_id is null or p_cancel_token is null then
    return;
  end if;

  return query
  select r.receipt_number,
         r.receipt_data || jsonb_build_object(
           'order_status', o.status,
           'payment_method', o.payment_method,
           'total', o.total,
           'town', o.town
         )
  from public.eyumi_receipts r
  join public.orders o on o.id = r.order_id
  where o.id = p_order_id
    and o.cancel_token = p_cancel_token;
end;
$$;

revoke all on function public.get_eyumi_receipt(bigint, uuid) from public;
grant execute on function public.get_eyumi_receipt(bigint, uuid) to anon, authenticated;
