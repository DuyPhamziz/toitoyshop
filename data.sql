--
-- PostgreSQL database dump
--

-- Dumped from database version 17.5
-- Dumped by pg_dump version 17.5

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: pgcrypto; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA public;


--
-- Name: EXTENSION pgcrypto; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION pgcrypto IS 'cryptographic functions';


--
-- Name: user_role; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.user_role AS ENUM (
    'ADMIN',
    'STAFF',
    'CUSTOMER'
);


ALTER TYPE public.user_role OWNER TO postgres;

--
-- Name: userrole; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.userrole AS ENUM (
    'ADMIN',
    'STAFF',
    'CUSTOMER'
);


ALTER TYPE public.userrole OWNER TO postgres;

--
-- Name: CAST (public.userrole AS character varying); Type: CAST; Schema: -; Owner: -
--

CREATE CAST (public.userrole AS character varying) WITH INOUT AS IMPLICIT;


--
-- Name: CAST (character varying AS public.userrole); Type: CAST; Schema: -; Owner: -
--

CREATE CAST (character varying AS public.userrole) WITH INOUT AS IMPLICIT;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: address; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.address (
    address_id uuid DEFAULT gen_random_uuid() NOT NULL,
    province character varying(100),
    ward character varying(100),
    street text,
    zip_code character varying(10),
    user_id uuid,
    created_at timestamp with time zone DEFAULT now(),
    district character varying(100),
    is_default boolean,
    phone character varying(20),
    recipient_name character varying(100)
);


ALTER TABLE public.address OWNER TO postgres;

--
-- Name: banner_targets; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.banner_targets (
    bt_id uuid NOT NULL,
    target_id uuid,
    target_type character varying(20),
    b_id uuid NOT NULL
);


ALTER TABLE public.banner_targets OWNER TO postgres;

--
-- Name: banners; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.banners (
    b_id uuid NOT NULL,
    b_created_at timestamp(6) with time zone,
    b_end_time timestamp(6) with time zone,
    b_image_url text NOT NULL,
    b_link_url text,
    b_position character varying(50),
    b_priority integer,
    b_start_time timestamp(6) with time zone,
    b_status character varying(20),
    b_title character varying(150),
    b_created_by uuid,
    b_cta_link text,
    b_cta_text character varying(50),
    b_description text,
    b_subtitle character varying(100)
);


ALTER TABLE public.banners OWNER TO postgres;

--
-- Name: cart; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.cart (
    cart_id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid,
    created_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.cart OWNER TO postgres;

--
-- Name: category; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.category (
    category_id uuid DEFAULT gen_random_uuid() NOT NULL,
    name character varying(150),
    description text,
    parent_category_id uuid,
    slug character varying(150),
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone,
    display_order integer,
    image_url character varying(500),
    updated_at timestamp(6) without time zone
);


ALTER TABLE public.category OWNER TO postgres;

--
-- Name: comment; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.comment (
    comment_id uuid DEFAULT gen_random_uuid() NOT NULL,
    content text,
    created_at timestamp without time zone,
    user_id uuid,
    product_id uuid,
    is_read_by_staff boolean NOT NULL,
    rating integer DEFAULT 5 NOT NULL,
    staff_replied_at timestamp(6) with time zone,
    staff_replied_by character varying(150),
    staff_reply text,
    review_type character varying(20) DEFAULT 'COMMENT'::character varying NOT NULL
);


ALTER TABLE public.comment OWNER TO postgres;

--
-- Name: contact_messages; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.contact_messages (
    id uuid NOT NULL,
    created_at timestamp(6) with time zone,
    email character varying(150) NOT NULL,
    message text NOT NULL,
    name character varying(100) NOT NULL,
    phone character varying(20),
    replied_at timestamp(6) with time zone,
    replied_by uuid,
    reply text,
    status character varying(20) NOT NULL,
    subject character varying(200) NOT NULL,
    CONSTRAINT contact_messages_status_check CHECK (((status)::text = ANY ((ARRAY['NEW'::character varying, 'READ'::character varying, 'REPLIED'::character varying, 'CLOSED'::character varying])::text[])))
);


ALTER TABLE public.contact_messages OWNER TO postgres;

--
-- Name: conversations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.conversations (
    conv_id uuid NOT NULL,
    created_at timestamp(6) with time zone,
    updated_at timestamp(6) with time zone,
    user_1_id uuid,
    user_2_id uuid
);


ALTER TABLE public.conversations OWNER TO postgres;

--
-- Name: entry_detail; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.entry_detail (
    receipt_id uuid NOT NULL,
    variant_id uuid NOT NULL,
    quantity integer,
    unit_price numeric(12,2)
);


ALTER TABLE public.entry_detail OWNER TO postgres;

--
-- Name: flyway_schema_history; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.flyway_schema_history (
    installed_rank integer NOT NULL,
    version character varying(50),
    description character varying(200) NOT NULL,
    type character varying(20) NOT NULL,
    script character varying(1000) NOT NULL,
    checksum integer,
    installed_by character varying(100) NOT NULL,
    installed_on timestamp without time zone DEFAULT now() NOT NULL,
    execution_time integer NOT NULL,
    success boolean NOT NULL
);


ALTER TABLE public.flyway_schema_history OWNER TO postgres;

--
-- Name: fraud_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.fraud_logs (
    f_id uuid NOT NULL,
    f_created_at timestamp(6) with time zone,
    f_description text,
    f_score real,
    f_type character varying(50),
    u_id uuid
);


ALTER TABLE public.fraud_logs OWNER TO postgres;

--
-- Name: image_product; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.image_product (
    image_product_id uuid DEFAULT gen_random_uuid() NOT NULL,
    url text,
    variant_id uuid,
    is_main boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.image_product OWNER TO postgres;

--
-- Name: in_the_cart; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.in_the_cart (
    cart_id uuid NOT NULL,
    variant_id uuid NOT NULL,
    quantity integer,
    added_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.in_the_cart OWNER TO postgres;

--
-- Name: inventory; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.inventory (
    warehouse_id uuid NOT NULL,
    variant_id uuid NOT NULL,
    quantity integer,
    reserved_quantity integer DEFAULT 0 NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT inventory_quantity_non_negative CHECK ((quantity >= 0)),
    CONSTRAINT inventory_reserved_quantity_non_negative CHECK ((reserved_quantity >= 0))
);


ALTER TABLE public.inventory OWNER TO postgres;

--
-- Name: likes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.likes (
    user_id uuid NOT NULL,
    product_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.likes OWNER TO postgres;

--
-- Name: messages; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.messages (
    msg_id uuid NOT NULL,
    content text,
    created_at timestamp(6) with time zone,
    is_read boolean,
    conv_id uuid NOT NULL,
    sender_id uuid NOT NULL
);


ALTER TABLE public.messages OWNER TO postgres;

--
-- Name: notifications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.notifications (
    noti_id uuid NOT NULL,
    noti_content text,
    created_at timestamp(6) with time zone,
    noti_is_read boolean,
    reference_id uuid,
    noti_title character varying(255),
    noti_type character varying(50),
    u_id uuid NOT NULL
);


ALTER TABLE public.notifications OWNER TO postgres;

--
-- Name: order_detail; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.order_detail (
    order_id uuid NOT NULL,
    variant_id uuid NOT NULL,
    quantity integer,
    unit_price numeric(12,2),
    CONSTRAINT order_detail_quantity_positive CHECK ((quantity > 0)),
    CONSTRAINT order_detail_unit_price_non_negative CHECK ((unit_price >= (0)::numeric))
);


ALTER TABLE public.order_detail OWNER TO postgres;

--
-- Name: orders; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.orders (
    order_id uuid DEFAULT gen_random_uuid() NOT NULL,
    order_date timestamp without time zone,
    status character varying(50),
    total_amount numeric(12,2),
    payment_method_id uuid,
    user_id uuid,
    note text,
    shipping_fee numeric(12,2) DEFAULT 0 NOT NULL,
    shipping_address text,
    shipping_name character varying(100),
    shipping_phone character varying(20),
    discount_amount numeric(15,2),
    voucher_code character varying(50),
    updated_at timestamp(6) with time zone,
    CONSTRAINT orders_discount_amount_non_negative CHECK ((discount_amount >= (0)::numeric)),
    CONSTRAINT orders_shipping_fee_non_negative CHECK ((shipping_fee >= (0)::numeric)),
    CONSTRAINT orders_total_amount_non_negative CHECK ((total_amount >= (0)::numeric))
);


ALTER TABLE public.orders OWNER TO postgres;

--
-- Name: COLUMN orders.updated_at; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.orders.updated_at IS 'Auto-updated on every row change for audit trail';


--
-- Name: payment_method; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.payment_method (
    payment_method_id uuid DEFAULT gen_random_uuid() NOT NULL,
    name character varying(100),
    description text
);


ALTER TABLE public.payment_method OWNER TO postgres;

--
-- Name: payments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.payments (
    pay_id uuid NOT NULL,
    pay_method character varying(50),
    pay_time timestamp(6) with time zone,
    pay_status character varying(20),
    transaction_ref character varying(100),
    o_id uuid NOT NULL,
    amount numeric(15,2),
    created_at timestamp(6) with time zone
);


ALTER TABLE public.payments OWNER TO postgres;

--
-- Name: price; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.price (
    price_id uuid DEFAULT gen_random_uuid() NOT NULL,
    import_price numeric(12,2),
    created_at timestamp without time zone,
    sale_price numeric(12,2),
    variant_id uuid
);


ALTER TABLE public.price OWNER TO postgres;

--
-- Name: product; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.product (
    product_id uuid DEFAULT gen_random_uuid() NOT NULL,
    name character varying(255),
    description text,
    category_id uuid,
    promotion_id uuid,
    slug character varying(255),
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone,
    deleted_at timestamp with time zone,
    updated_at timestamp(6) with time zone
);


ALTER TABLE public.product OWNER TO postgres;

--
-- Name: product_recommendation; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.product_recommendation (
    id uuid NOT NULL,
    confidence double precision NOT NULL,
    product_id uuid NOT NULL,
    recommended_product_id uuid NOT NULL,
    source character varying(20),
    lift double precision,
    created_at timestamp(6) without time zone
);


ALTER TABLE public.product_recommendation OWNER TO postgres;

--
-- Name: product_variant; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.product_variant (
    variant_id uuid DEFAULT gen_random_uuid() NOT NULL,
    color character varying(50),
    size character varying(50),
    version character varying(50),
    product_id uuid,
    sku character varying(100),
    price numeric(12,2),
    sale_price numeric(12,2),
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone,
    deleted_at timestamp with time zone,
    updated_at timestamp(6) with time zone
);


ALTER TABLE public.product_variant OWNER TO postgres;

--
-- Name: product_view; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.product_view (
    user_id uuid NOT NULL,
    product_id uuid NOT NULL,
    view_time timestamp without time zone NOT NULL
);


ALTER TABLE public.product_view OWNER TO postgres;

--
-- Name: promotion; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.promotion (
    promotion_id uuid DEFAULT gen_random_uuid() NOT NULL,
    name character varying(150),
    percent integer,
    description text,
    start_time timestamp without time zone,
    end_time timestamp without time zone,
    is_active boolean DEFAULT true NOT NULL,
    code character varying(50),
    max_discount_amount numeric(15,2),
    max_usage integer,
    min_order_amount numeric(15,2),
    type character varying(30) DEFAULT 'PERCENT'::character varying NOT NULL,
    current_usage integer DEFAULT 0 NOT NULL,
    is_public boolean DEFAULT false NOT NULL,
    planned_reopen_at timestamp(6) without time zone
);


ALTER TABLE public.promotion OWNER TO postgres;

--
-- Name: COLUMN promotion.planned_reopen_at; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.promotion.planned_reopen_at IS 'Dự kiến mở lại khuyến mãi. Hiển thị cho khách khi khuyến mãi hết hạn hoặc bị tắt.';


--
-- Name: promotion_products; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.promotion_products (
    pp_id uuid NOT NULL,
    p_id uuid NOT NULL,
    promo_id uuid NOT NULL
);


ALTER TABLE public.promotion_products OWNER TO postgres;

--
-- Name: receipt; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.receipt (
    receipt_id uuid DEFAULT gen_random_uuid() NOT NULL,
    receipt_date timestamp without time zone,
    total_amount numeric(12,2),
    supplier_id uuid,
    note text
);


ALTER TABLE public.receipt OWNER TO postgres;

--
-- Name: refresh_tokens; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.refresh_tokens (
    id uuid NOT NULL,
    created_at timestamp(6) without time zone NOT NULL,
    expiry_date timestamp(6) without time zone NOT NULL,
    revoked boolean NOT NULL,
    token character varying(500) NOT NULL,
    user_id uuid NOT NULL
);


ALTER TABLE public.refresh_tokens OWNER TO postgres;

--
-- Name: roles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.roles (
    role_id uuid NOT NULL,
    role_name character varying(40) NOT NULL,
    role_note character varying(100),
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT roles_name_whitelist_chk CHECK ((lower((role_name)::text) = ANY (ARRAY['admin'::text, 'staff'::text, 'customer'::text])))
);


ALTER TABLE public.roles OWNER TO postgres;

--
-- Name: supplier; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.supplier (
    supplier_id uuid DEFAULT gen_random_uuid() NOT NULL,
    name character varying(150),
    phone character varying(20),
    address_id uuid,
    email character varying(100),
    created_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.supplier OWNER TO postgres;

--
-- Name: user_profiles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.user_profiles (
    id uuid NOT NULL,
    address character varying(255),
    bio text,
    city character varying(255),
    country character varying(255),
    created_at timestamp(6) with time zone NOT NULL,
    postal_code character varying(255),
    updated_at timestamp(6) with time zone,
    user_id uuid NOT NULL
);


ALTER TABLE public.user_profiles OWNER TO postgres;

--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    user_id uuid DEFAULT gen_random_uuid() NOT NULL,
    username character varying(100),
    email character varying(150),
    password character varying(255),
    phone character varying(20),
    avt text,
    role_id uuid NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: wallet_transactions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.wallet_transactions (
    wt_id uuid NOT NULL,
    amount numeric(15,2) NOT NULL,
    created_at timestamp(6) with time zone,
    description text,
    reference_id uuid,
    type character varying(30),
    w_id uuid NOT NULL
);


ALTER TABLE public.wallet_transactions OWNER TO postgres;

--
-- Name: wallets; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.wallets (
    w_id uuid NOT NULL,
    balance numeric(15,2),
    frozen_balance numeric(15,2),
    updated_at timestamp(6) with time zone,
    u_id uuid NOT NULL
);


ALTER TABLE public.wallets OWNER TO postgres;

--
-- Name: warehouse; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.warehouse (
    warehouse_id uuid DEFAULT gen_random_uuid() NOT NULL,
    name character varying(150),
    location text,
    created_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.warehouse OWNER TO postgres;

--
-- Data for Name: address; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.address (address_id, province, ward, street, zip_code, user_id, created_at, district, is_default, phone, recipient_name) FROM stdin;
1d527aef-9cfe-4031-84cc-38831f4c84e5	Can Tho	Tân An	3/2	\N	e7e79c91-5aa9-498a-851d-051ee0161056	2026-03-22 15:47:42.682583+07	\N	\N	\N	\N
cb8c4a97-4369-4979-a95c-478fc9c4b2d1	An Giang	Xã Mỹ Sơn	123	\N	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e	2026-04-04 11:17:49.594857+07	Thành phố Long Xuyên	f	0969696969	Nguyễn Hoàng Hào
\.


--
-- Data for Name: banner_targets; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.banner_targets (bt_id, target_id, target_type, b_id) FROM stdin;
\.


--
-- Data for Name: banners; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.banners (b_id, b_created_at, b_end_time, b_image_url, b_link_url, b_position, b_priority, b_start_time, b_status, b_title, b_created_by, b_cta_link, b_cta_text, b_description, b_subtitle) FROM stdin;
d07b37c2-0e0c-47d9-9c0b-007f223c0ef3	2026-04-07 16:46:56.535894+07	\N	/api/banners/images/91c4813b-49eb-4d53-89cb-622a389e1e7e.png	/products?tag=combo	grid	40	\N	active	Combo quà tặng – Tiết kiệm đến 30%	\N	/products?tag=combo	Khám phá	\N	Gift set
4be28c47-2164-451c-af1a-06d81e1fff88	2026-04-07 16:46:56.535894+07	\N	/api/banners/images/5bba7c01-27eb-4f6a-9378-81ee80327cb3.png	/products	grid	50	\N	active	Freeship đơn từ 500K	\N	/products	Xem sản phẩm	\N	Miễn phí vận chuyển
7b9b7b73-f548-4c79-9c1d-ad7d9a902b07	2026-04-07 16:46:56.535894+07	\N	/api/banners/images/a9760b91-d9da-4a36-9fb6-fe03aa96df87.png	/products	hero	100	\N	active	Summer Sale – Giảm đến 50%	\N	/products	Mua ngay	Chương trình khuyến mãi mùa hè 2026. Hàng ngàn sản phẩm anime chính hãng giảm giá sốc. Nhanh tay để nhận ưu đãi tốt nhất!	Ưu đãi mùa hè
3d4a5bf6-4419-48c9-b05f-b04eb6b4709b	2026-04-07 16:46:56.535894+07	\N	/api/banners/images/00724bd7-fb1a-4c2b-ae03-816639003486.png	/products?category=figure	section	60	\N	active	Figure cao cấp – Trưng bày sang trọng	\N	/products?category=figure	Xem collection	Figure 1/7, 1/8 từ các thương hiệu Alter, GSC, Aniplex. Hoàn thiện sắc nét, base đẹp.	\N
411adebe-a5e4-49ae-afaa-306681eafa0e	2026-04-07 16:46:56.535894+07	\N	/api/banners/images/a967b3ee-0712-49f6-be40-f7ef81c442a3.png	/products?category=one-piece	hero	80	\N	active	One Piece Collection – The Grand Line beckons	\N	/products?category=one-piece	Khám phá ngay	Cập nhật bộ sưu tập One Piece mới nhất. Từ figure Luffy đến gear 5 – tất cả đều có tại ToyToi.	Mùa mới đã về
b0df5b9a-f076-4c55-8a77-b76a3eca6fbf	2026-04-07 16:46:56.535894+07	\N	/api/banners/images/13438a9f-172b-471e-b166-8bd0bfafcf68.png	/products?category=nendoroid	section	70	\N	active	Nendoroid – Nhỏ nhưng đầy cá tính	\N	/products?category=nendoroid	Mua Nendoroid	Búp bê Nendoroid chính hãng từ Nhật Bản. Đủ các fandom: Genshin, JJK, Demon Slayer...	\N
a4ef2a7d-b067-43f9-96ef-a766e55513d4	2026-04-07 16:46:56.535894+07	\N	https://images.unsplash.com/photo-1613771404784-3a5686aa2be3?w=1600&q=80	/products?category=pokemon	hero	90	\N	active	Pokémon Squad – Yêu từng centimet	\N	/products?category=pokemon	Xem ngay	Bộ sưu tập Pokémon mới về. Áo thun, móc khóa, figure – tất cả đều có mặt tại ToyToi. Đặt hàng ngay hôm nay!	Hot nhất tuần
\.


--
-- Data for Name: cart; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.cart (cart_id, user_id, created_at) FROM stdin;
8a528f7e-7c50-4bd3-a035-76ebf66fe0a7	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e	2026-03-20 21:36:59.423107+07
\.


--
-- Data for Name: category; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.category (category_id, name, description, parent_category_id, slug, is_active, created_at, display_order, image_url, updated_at) FROM stdin;
d24c0bec-47fe-4ac2-97e7-02d50427bd8a	Manga	Truyện tranh	\N	manga	t	2026-03-15 13:58:21.397206	2	/api/products/images/846744b8-ed7b-415c-ba83-340f5987cc2b.webp	2026-03-21 18:43:50.374103
bbe5c05e-fb21-4a64-b071-ee78df7d3bb7	Giáo dục	Đồ chơi giáo dục trẻ em	\N	giao-duc	t	2026-03-21 18:04:08.707133	4	/api/products/images/b923b578-81d5-4877-9426-42fbe86a2685.webp	2026-03-21 18:44:22.413113
4152600e-72c0-423c-8045-81bbf5b4d5f3	Ghép hình	Đồ chơi ghép hình	\N	ghep-hinh	t	2026-03-21 15:37:00.948668	3	/api/products/images/35258d04-4a15-40f3-bd7a-64c9ba5c9544.webp	2026-03-21 18:44:52.070796
203c2e06-8a4b-48fa-9807-0c498c8c4408	Mô hình	Mô hình anime	\N	figure	t	2026-03-15 13:58:21.397206	1	/api/products/images/2e7f75b7-0334-4c99-9668-f12e036b5cd0.jpg	2026-04-07 16:45:36.308
d800a701-2584-4124-9442-02f42b482a0d	Nendoroid	Chibi line for collectors who prefer poseable cute figures	\N	nendoroid	t	2026-04-07 16:45:36.174957	2	\N	2026-04-07 16:45:36.308
1c2aea7d-cd70-4493-af8b-552789c3112d	Figma	Action figure line with articulation for dynamic display	\N	figma	t	2026-04-07 16:45:36.174957	3	\N	2026-04-07 16:45:36.308
7fd37984-b1e8-4109-9b98-3604ac4ffccc	Model Kit	Gunpla and mecha model kits with strong fandom demand	\N	model-kit	t	2026-04-07 16:45:36.174957	4	\N	2026-04-07 16:45:36.308
2f0ffac6-d5a4-44ce-b19b-93c499d3d8c4	Merchandise	Anime lifestyle goods and display accessories	\N	merchandise	t	2026-04-07 16:45:36.174957	5	\N	2026-04-07 16:45:36.308
7c8a5727-5030-4408-a546-2d522eff492b	Plush Toy	Character mascot plush from top anime licenses	\N	plush	t	2026-04-07 16:45:36.174957	6	\N	2026-04-07 16:45:36.308
\.


--
-- Data for Name: comment; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.comment (comment_id, content, created_at, user_id, product_id, is_read_by_staff, rating, staff_replied_at, staff_replied_by, staff_reply, review_type) FROM stdin;
a90948ca-0716-4674-ae8f-b4aafc71d8da	Sản phẩm rất đẹp	2026-03-22 08:37:38.391526	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e	b399cef0-9653-4674-88d8-6146755779d2	t	3	2026-03-22 17:58:44.453538+07	NV Dubai	shop cảm ơn bạn nhiều <3	COMMENT
7fe8b6ed-9832-41d9-bd2f-43f6917a117e	alu alu	2026-04-05 01:48:44.068252	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e	de2a6f71-9bd0-4739-871a-4884f0e89216	f	5	\N	\N	\N	COMMENT
ca80fdb1-8b0a-48cf-9ff3-f2e26a179557	đẹp quá đi <3	2026-04-07 13:23:52.752507	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e	51be70ea-bb16-413d-abd0-f45b814c2fb6	f	5	\N	\N	\N	COMMENT
\.


--
-- Data for Name: contact_messages; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.contact_messages (id, created_at, email, message, name, phone, replied_at, replied_by, reply, status, subject) FROM stdin;
\.


--
-- Data for Name: conversations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.conversations (conv_id, created_at, updated_at, user_1_id, user_2_id) FROM stdin;
\.


--
-- Data for Name: entry_detail; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.entry_detail (receipt_id, variant_id, quantity, unit_price) FROM stdin;
293b0747-a76b-4866-ae0f-c1759c2cc8f1	57c26a3c-fa6c-4b7d-a70f-f67d1df587aa	20	50000.00
\.


--
-- Data for Name: flyway_schema_history; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.flyway_schema_history (installed_rank, version, description, type, script, checksum, installed_by, installed_on, execution_time, success) FROM stdin;
1	1	<< Flyway Baseline >>	BASELINE	<< Flyway Baseline >>	\N	postgres	2026-03-15 13:58:21.245158	0	t
2	2	product category variant persistence refactor	SQL	V2__product_category_variant_persistence_refactor.sql	-791405833	postgres	2026-03-15 13:58:21.357518	65	t
3	3	link users roles and seed default roles	SQL	V3__link_users_roles_and_seed_default_roles.sql	-893217745	postgres	2026-03-15 14:42:59.911955	77	t
4	4	backfill inventory from variant stock	SQL	V4__backfill_inventory_from_variant_stock.sql	1977755810	postgres	2026-03-15 15:01:05.427759	59	t
5	5	align inventory order and variant architecture	SQL	V5__align_inventory_order_and_variant_architecture.sql	1655797047	postgres	2026-03-15 17:18:15.974203	94	t
6	6	align schema with dn md	SQL	V6__align_schema_with_dn_md.sql	-775404004	postgres	2026-03-15 17:20:17.626638	137	t
7	7	security fixes and recommendations improvements	SQL	V7__security_fixes_and_recommendations_improvements.sql	-2043309977	postgres	2026-04-07 16:44:33.065611	77	t
8	8	add shipping fields	SQL	V8__add_shipping_fields.sql	1990417456	postgres	2026-04-07 16:45:35.920364	33	t
9	9	create banners table	SQL	V9__create_banners_table.sql	22849285	postgres	2026-04-07 16:45:36.047114	14	t
10	12	add banner content fields	SQL	V12__add_banner_content_fields.sql	1759680054	postgres	2026-04-07 16:45:36.072773	5	t
11	13	promotion voucher and usage limit	SQL	V13__promotion_voucher_and_usage_limit.sql	-987539863	postgres	2026-04-07 16:45:36.086863	6	t
12	14	add order discount fields	SQL	V14__add_order_discount_fields.sql	2091954507	postgres	2026-04-07 16:45:36.10182	5	t
13	15	add promotion current usage column	SQL	V15__add_promotion_current_usage_column.sql	743870747	postgres	2026-04-07 16:45:36.117436	4	t
14	16	add promotion missing columns	SQL	V16__add_promotion_missing_columns.sql	-1738826889	postgres	2026-04-07 16:45:36.131077	10	t
15	17	create contact messages	SQL	V17__create_contact_messages.sql	-1452071945	postgres	2026-04-07 16:45:36.150259	7	t
16	18	refresh anime collections catalog	SQL	V18__refresh_anime_collections_catalog.sql	1604449383	postgres	2026-04-07 16:45:36.165288	117	t
17	19	replace with realistic anime catalog	SQL	V19__replace_with_realistic_anime_catalog.sql	637904197	postgres	2026-04-07 16:45:36.295241	16	t
18	20	seed best seller orders for home	SQL	V20__seed_best_seller_orders_for_home.sql	71109510	postgres	2026-04-07 16:45:36.330579	31	t
19	21	ensure promotion public columns	SQL	V21__ensure_promotion_public_columns.sql	1929196968	postgres	2026-04-07 16:45:36.374011	7	t
20	22	replace missing premium images with placeholder	SQL	V22__replace_missing_premium_images_with_placeholder.sql	-595884679	postgres	2026-04-07 16:46:56.422618	29	t
21	23	seed sample banners	SQL	V23__seed_sample_banners.sql	-1852609204	postgres	2026-04-07 16:46:56.530376	5	t
22	24	enforce business constraints	SQL	V24__enforce_business_constraints.sql	-1322661500	postgres	2026-04-07 16:49:07.249769	32	t
23	25	add review type	SQL	V25__add_review_type.sql	2008838509	postgres	2026-04-07 16:49:07.36637	7	t
24	26	add promotion planned reopen at	SQL	V26__add_promotion_planned_reopen_at.sql	-1204026555	postgres	2026-04-07 16:50:55.66478	8	t
25	27	realistic catalog and fp growth orders	SQL	V27__realistic_catalog_and_fp_growth_orders.sql	-1412416639	postgres	2026-04-07 16:54:02.997774	55	t
26	28	vietnamese market catalog and realistic orders	SQL	V28__vietnamese_market_catalog_and_realistic_orders.sql	1679650653	postgres	2026-04-07 17:54:12.655891	115	t
\.


--
-- Data for Name: fraud_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.fraud_logs (f_id, f_created_at, f_description, f_score, f_type, u_id) FROM stdin;
\.


--
-- Data for Name: image_product; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.image_product (image_product_id, url, variant_id, is_main, created_at) FROM stdin;
d2b57648-1fb3-4e63-b141-b709acfd2f0d	/images/placeholder.svg	c8eef3d5-efbc-4c4e-9614-98102c9b9f1f	t	2026-04-07 16:45:36.174957+07
c4273ae5-3658-4450-83fe-729a928de54f	/images/placeholder.svg	440d29b7-d4d3-4ab1-96fe-2a25ab38a9c7	t	2026-04-07 16:45:36.174957+07
c82d9b9c-4d79-4a23-9dd8-9fcaa56fc653	/images/placeholder.svg	c9db5130-b10a-4c2d-8184-c946f8f4cb1e	t	2026-04-07 16:45:36.174957+07
124781f0-c81b-44f5-b649-cff84d13bbbb	/images/placeholder.svg	46e3f593-e16c-4770-a46b-9d838e3e0f7d	t	2026-04-07 16:45:36.174957+07
6d87e756-9384-435b-9bf0-35c0f1efe695	/images/placeholder.svg	bd03f6cb-77ab-41f6-920d-9a51f2081e1a	t	2026-04-07 16:45:36.174957+07
63a947e0-9661-4638-9682-9f25effd5673	/images/placeholder.svg	0160453f-f876-42c7-92e1-e9d129b174d5	t	2026-04-07 16:45:36.174957+07
536198b5-be74-4c32-a1a8-66c186073d6f	/images/placeholder.svg	2e924dd6-30a3-4989-80ee-eb62c10ca8a2	t	2026-04-07 16:45:36.174957+07
76279a30-8297-457e-9f9b-8313a12ae48c	/images/placeholder.svg	9ce61a8c-041a-4a16-bbb5-222e25dc2808	t	2026-04-07 16:45:36.174957+07
5fb6c915-df33-4d3b-bf84-8937ea759ce2	/images/placeholder.svg	47418ad9-c9ad-431d-b21f-ff93255193c7	t	2026-04-07 16:45:36.174957+07
db426671-8ebe-43fa-833c-ef215343654b	/images/placeholder.svg	a40b3932-4fe1-4a38-84b3-05b73ae997ba	t	2026-04-07 16:45:36.174957+07
5b1121c4-69be-4080-bf0e-c34347de585b	/images/placeholder.svg	1672ac6a-f514-4e24-be95-dd4abfda49e9	t	2026-04-07 16:45:36.174957+07
ba909c5b-1130-458a-8280-75fcf4c32f57	/images/placeholder.svg	3c1d3396-bb80-4f86-a1cb-33ede2c9b777	t	2026-04-07 16:45:36.174957+07
89381597-dc40-494e-a52f-7009b2d7f644	/images/placeholder.svg	56ec6a54-1d33-40e4-a6e2-2e4bc791ee5d	t	2026-04-07 16:45:36.174957+07
ea0cf4f0-78b5-44d1-867f-d277b4654f31	/images/placeholder.svg	5b84a996-7bf5-455b-8bdc-132ee75875ad	t	2026-04-07 16:45:36.174957+07
f512b883-c90e-4b05-ba1e-b350b939210a	/images/placeholder.svg	93f6a531-aeaa-40f8-ba64-2d70ff8bac25	t	2026-04-07 16:45:36.174957+07
019a8fcc-149c-4a70-a33d-a63f2a3bec21	/images/placeholder.svg	d47fdf2e-1808-40ce-9695-b25dbc0b0988	t	2026-04-07 16:45:36.174957+07
3f608a7a-c7ed-4358-8287-5a4da3022a7d	/images/placeholder.svg	f137e14b-32d3-4d40-acbc-c75ae284bd1e	t	2026-04-07 16:45:36.308+07
e43900f4-8619-4382-80dc-5f57e6c468ee	/images/placeholder.svg	d3355036-48a0-4303-a20d-389537296c99	t	2026-04-07 16:45:36.308+07
b4782c7e-229b-4f20-8ffd-03a1ad6ccebf	/images/placeholder.svg	48643376-ef82-4387-b658-02af91413814	t	2026-04-07 16:45:36.308+07
c25bdf9f-ab4d-4dee-b7eb-3b05593f5b01	/images/placeholder.svg	c41e88c2-23ba-4b9d-8377-037163bb120c	t	2026-04-07 16:45:36.308+07
9df50eaf-99ab-4c02-854c-080bdbbe18b9	/images/placeholder.svg	8bd2735c-18b0-4df3-973b-10bc5d7efc27	t	2026-04-07 16:45:36.308+07
c55ee785-217f-4af7-8f6e-06ce824eb694	/images/placeholder.svg	0ec961f0-84f8-43c4-b5e0-16ec0a429f47	t	2026-04-07 16:45:36.308+07
60b0e862-55fc-471d-ba1e-e54f1e327296	/images/placeholder.svg	24137df7-0296-42b9-af6c-e17dc6f35137	t	2026-04-07 16:45:36.308+07
9953b368-7eba-4545-8dce-514b6663e08b	/images/placeholder.svg	0bfecf9b-c224-4afa-9a2f-299fd21af7ca	t	2026-04-07 16:45:36.308+07
8099f737-c3d7-493a-9176-5e8f6f95e198	/images/placeholder.svg	85e56dc3-79f1-43a9-96e6-4852c3f8394b	t	2026-04-07 16:45:36.308+07
a471def2-78eb-4d01-90fb-7d0b5e40924b	/images/placeholder.svg	f17ac642-42c7-4337-90f7-706889e2f736	t	2026-04-07 16:45:36.308+07
5eaa5bd2-81d7-4456-b0f4-54204101a848	/images/placeholder.svg	5e8a193d-fe1f-435c-8a0d-117eea8508f3	t	2026-04-07 16:45:36.308+07
77222242-f8b1-4c25-b534-f266de781534	/images/placeholder.svg	3627d773-cd0e-4991-a25d-29781e39054f	t	2026-04-07 16:45:36.308+07
bc10c71b-fcaf-4ac4-b5a2-590b54386c1f	/images/placeholder.svg	9a0711ff-f624-4305-8b4a-29bf01141f37	t	2026-04-07 16:45:36.308+07
e2a4aeae-f7b6-4651-b7b6-8a50189e88dd	/images/placeholder.svg	60ace33c-fe3f-4a36-b9c1-7e88bf31346d	t	2026-04-07 16:45:36.308+07
93d8f058-c53f-4c13-bbb3-d8d0b9dd4200	/images/placeholder.svg	e5501501-1929-47da-b321-c4c88c132fa0	t	2026-04-07 16:45:36.308+07
ec34adf2-a53f-4497-9f11-600d040ef796	/images/placeholder.svg	25f48e46-0503-4f4f-b1cb-01a9a004f477	t	2026-04-07 16:45:36.308+07
fd4bc147-41cd-4a10-8442-885c5cf6e6ef	/images/placeholder.svg	c8a32e65-ebad-4ca1-91e3-2f60e966de26	t	2026-04-07 16:45:36.308+07
5ec4a07c-d1d2-4f32-bed2-141fe91c4c70	/images/placeholder.svg	94eae60f-6514-4389-981d-bb760926b5d0	t	2026-04-07 16:45:36.308+07
d8e0ecf9-f42a-4d41-bc71-d1ff95ec0202	/images/placeholder.svg	7f23b138-14a8-48dc-be91-a792023773ff	t	2026-04-07 16:45:36.308+07
da18c961-9c29-4a14-be35-886583018f6f	/images/placeholder.svg	7731ec9c-b10e-42b6-9811-5b545e4ed917	t	2026-04-07 16:45:36.308+07
a0c03847-0d5f-4451-b9db-dd0f060b8584	/images/placeholder.svg	37197671-84d9-438e-8d8b-02466afc60ab	t	2026-03-20 13:27:05.626547+07
759f1156-8cf6-45a1-bafa-b9705c1a5e6d	/images/placeholder.svg	7fb21fdc-a17f-461c-bb4f-613697566da0	t	2026-03-20 13:27:05.626547+07
e72c15e2-50d1-4c72-b0af-538197a7dabc	/images/placeholder.svg	0acede22-8fa2-4b4e-afdf-56c9c1a29f4f	t	2026-03-20 13:27:05.626547+07
835a2c08-e73c-45a9-a170-91ce3557940e	/images/placeholder.svg	4e52ad35-f40f-4b81-82ba-a0d8f00b0d36	t	2026-03-20 13:27:05.626547+07
08917275-a676-4802-a2f6-88977c6a2695	/images/placeholder.svg	e4810a92-fd91-45e0-b84d-8e12eb2cdfea	t	2026-03-20 13:27:05.626547+07
82a6f036-7182-4f7c-9365-c17d85e6f295	/images/placeholder.svg	1db81531-3664-436d-9e4c-62147cd67002	t	2026-03-20 13:27:05.626547+07
69a4d122-8b24-410a-b7be-ad03234f6ec1	/images/placeholder.svg	16b879a3-988d-4d68-b92a-ee564339b3be	t	2026-03-20 13:27:05.626547+07
87facc42-5e80-4bf7-a4ec-7af55f6f041c	/images/placeholder.svg	bafff7b3-6957-40f8-a569-f5439996444b	t	2026-03-20 13:27:05.626547+07
ad2c2bce-e657-49f2-9fdd-4fa015ddc619	/images/placeholder.svg	97aa5a6b-d279-40b5-989a-7bf38f1e7b5e	t	2026-03-20 13:27:05.626547+07
5a6b3c9c-afc0-4261-b1cf-50f9083f8228	/images/placeholder.svg	5ff930ee-05e5-42b0-b220-996b00153ad3	t	2026-03-20 13:27:05.626547+07
eda4643c-f4eb-4682-8859-4d2c2aecbcb0	/images/placeholder.svg	44c51975-e9d8-49ba-bb98-9bcc86e2ca31	t	2026-03-20 13:27:05.626547+07
119f80f9-3fad-4f4d-9764-69afb267eee1	/images/placeholder.svg	37197671-84d9-438e-8d8b-02466afc60ab	t	2026-03-20 13:27:05.626547+07
edce5cc1-2252-40d9-b4c4-6436a3668de0	/images/placeholder.svg	7fb21fdc-a17f-461c-bb4f-613697566da0	t	2026-03-20 13:27:05.626547+07
58174deb-90f6-42b1-8ba2-957a42142ecd	/images/placeholder.svg	0acede22-8fa2-4b4e-afdf-56c9c1a29f4f	t	2026-03-20 13:27:05.626547+07
cae8c875-5ce7-46b0-b08f-00002c80db88	/images/placeholder.svg	4e52ad35-f40f-4b81-82ba-a0d8f00b0d36	t	2026-03-20 13:27:05.626547+07
4ac502f5-a2ea-4d8a-b6cb-0daeae33c572	/images/placeholder.svg	e4810a92-fd91-45e0-b84d-8e12eb2cdfea	t	2026-03-20 13:27:05.626547+07
b4da19d7-b86e-40d3-8e77-7f66b18a3b71	/images/placeholder.svg	1db81531-3664-436d-9e4c-62147cd67002	t	2026-03-20 13:27:05.626547+07
6e1207e0-fea5-4527-9baf-98f7e6471f73	/images/placeholder.svg	16b879a3-988d-4d68-b92a-ee564339b3be	t	2026-03-20 13:27:05.626547+07
90900854-0df5-4780-8ae1-fe143a3511bf	/images/placeholder.svg	bafff7b3-6957-40f8-a569-f5439996444b	t	2026-03-20 13:27:05.626547+07
24587166-e0e1-40a5-825f-c35501848acf	/images/placeholder.svg	97aa5a6b-d279-40b5-989a-7bf38f1e7b5e	t	2026-03-20 13:27:05.626547+07
735e58af-39bb-4e7f-ab0f-6133d922f901	/images/placeholder.svg	5ff930ee-05e5-42b0-b220-996b00153ad3	t	2026-03-20 13:27:05.626547+07
d01a454b-d53c-4b60-a93c-a66fcf51b12e	/images/placeholder.svg	44c51975-e9d8-49ba-bb98-9bcc86e2ca31	t	2026-03-20 13:27:05.626547+07
708dd8ba-1fdc-468e-8d06-5b6c5c41c34f	/images/products/demon-slayer-logo.svg	65381df2-adca-4db6-a8ff-4bcbd2d51ad5	t	2026-04-07 16:45:36.308+07
906cacea-7fbd-45ce-ba73-2d7ce107d5b2	/images/products/naruto-cosplay.jpg	8ff3716d-9512-4cfc-9710-68b87837f12a	t	2026-04-07 17:54:12.737973+07
bf7d7630-dc38-4cd0-af31-e46bfe9d8295	/images/products/naruto-logo.svg	6440c20a-8135-42b3-90df-5dbe0804b25f	t	2026-04-07 17:54:12.737973+07
0485a420-2ffa-4152-a681-4578074df27b	/images/products/naruto-logo.svg	3902ec14-e45b-4533-8847-a5693c41f0b0	t	2026-04-07 17:54:12.737973+07
7d1a9e03-aea1-4206-8a9b-e04bb0f929a8	/images/products/naruto-logo.svg	40124946-1b48-4de7-8f93-f004755dcdb8	t	2026-04-07 17:54:12.737973+07
62022e58-4835-40ec-b33e-8f5ab07f60c4	/images/products/blue-lock-logo.svg	41832f0e-bdcb-4548-a9df-3a4cc2447ad5	t	2026-04-07 17:54:12.737973+07
ca97ad96-e609-4fca-beac-d25f5a4c76bc	/images/products/haikyuu-logo.png	8a109e82-db20-424f-bd8f-1e46ec11e53b	t	2026-04-07 17:54:12.737973+07
a9d063ae-45df-4e75-8701-9b6ac2f35207	/images/products/haikyuu-logo.png	c6f118b3-1682-410d-975e-df9dedc475ca	t	2026-04-07 17:54:12.737973+07
114ba2d6-2c76-40be-b278-4309cda9fe3a	/images/products/studio-ghibli.jpg	f6da8989-3f34-4d17-b52a-a401afce0bd0	t	2026-04-07 17:54:12.737973+07
e2980d8b-1d83-44a4-8f36-35a28fc6cbdc	/images/products/studio-ghibli.jpg	8ff148db-3aaa-4d22-9c2f-93b976bcb167	t	2026-04-07 17:54:12.737973+07
8358b66e-b916-4e92-b8e1-f1b6e11a0517	/images/placeholder.svg	fd0f7d46-ad25-4336-9a2f-cd184c3aad00	t	2026-03-20 13:27:05.626547+07
9c60a076-51e6-437b-b861-4721e88b433c	/images/placeholder.svg	5760ce96-0f28-4afe-95dc-81ac6371befc	t	2026-03-20 13:27:05.626547+07
716366de-1ca5-4c7f-83a7-2879ad9d91c8	/images/placeholder.svg	1f2a9cdd-9b90-43a2-ae8d-523020fbf3c3	t	2026-03-20 13:27:05.626547+07
13009029-7255-4042-ab13-daf03a806d28	/images/placeholder.svg	da734349-1397-4d54-89ca-98e044107c49	t	2026-03-21 19:01:31.383297+07
d03f0e87-befc-453c-bd0b-cfd1566dad57	/images/products/studio-ghibli.jpg	02fac1e3-b4d8-4518-83d8-60e06a9be604	t	2026-04-07 17:54:12.737973+07
49f107da-90d2-40bc-9490-e37f7c4b6623	/images/products/blue-lock-logo.svg	d85b1699-c7c9-42b5-b160-61c8c038733c	t	2026-04-07 17:54:12.737973+07
7f13dd4c-5fcc-40b0-beb6-736417e66c20	/images/products/haikyuu-logo.png	29dbd43b-e280-43d4-8a57-a596d65080ad	t	2026-04-07 17:54:12.737973+07
df487a8a-a389-4b12-8084-2fcb48da3339	/images/products/naruto-logo.svg	adac33d9-8686-4350-be32-d06a4b0fc02d	t	2026-04-07 17:54:12.737973+07
3dad1d2c-a899-4557-9d4a-4663ee51dbec	/api/products/images/57fb328f-6ffb-4816-aedd-e16669fff718.webp	3b1bbd8f-9cca-4c0d-86d5-b295aee2d382	t	2026-04-07 19:23:20.733869+07
5ac13e69-d92e-4a6a-bc23-b57ed3a758da	/api/products/images/2e947e55-868b-46b0-acf4-f1f72be8094b.webp	8d9f2847-f47b-4c27-8d7d-ee37275f39d0	t	2026-04-07 19:40:57.748673+07
70173a82-03cf-4bcb-a67c-ca87f0620bea	/api/products/images/29064fb8-8caa-4f36-8333-80313437670c.webp	e67d1049-837f-482a-8a8f-6dd74fc1b9ab	t	2026-04-07 19:43:16.393166+07
f964644c-47da-4b8b-9a58-2176ea1ae2e9	/api/products/images/d6216e6b-5fe5-41a3-bb6c-4efd40732375.webp	bfea94f0-7c97-49da-917d-eb78e291c41c	t	2026-04-07 19:43:39.145805+07
c5112db8-c2be-4575-9fac-a93c4f7267b5	/images/placeholder.svg	fd0f7d46-ad25-4336-9a2f-cd184c3aad00	t	2026-03-20 13:27:05.626547+07
481c0faa-1ce2-4a75-a002-6ccd280deb4a	/images/placeholder.svg	5760ce96-0f28-4afe-95dc-81ac6371befc	t	2026-03-20 13:27:05.626547+07
4db4d0df-3500-4150-91e6-d90c0848fb21	/images/placeholder.svg	1f2a9cdd-9b90-43a2-ae8d-523020fbf3c3	t	2026-03-20 13:27:05.626547+07
8b1658cb-85db-4ca7-9012-5920508acced	/images/placeholder.svg	ee380d79-fc13-4109-80a5-065d5b12572f	t	2026-03-21 18:51:04.941959+07
031fa8bf-8196-4513-8885-87908b9b0050	/images/placeholder.svg	7c89bd5f-b7af-4feb-899a-6ac9730c1649	t	2026-03-21 19:06:15.986494+07
5d91e50b-43a6-4a62-bafa-de3090c45297	/images/placeholder.svg	c90ecad0-2ec4-42a3-b09d-27a58da7e91d	t	2026-03-21 19:06:39.052497+07
d4ec4761-dfe0-4c38-9795-ee94b216dff3	/images/placeholder.svg	f4d2741c-a845-4eff-ba1c-04f065d49783	t	2026-03-21 21:31:28.013994+07
1780fdd5-4166-4167-a2a2-02de11e45761	/images/products/oshi-no-ko-logo.svg	c691d67b-373e-4835-b2de-6d65435f02e2	t	2026-04-07 16:54:03.070133+07
58c82508-695c-4776-bfdf-82f708d2f7b9	/images/products/demon-slayer-logo.svg	539fd4ac-5df0-4216-b81e-40029722a8f3	t	2026-04-07 16:54:03.070133+07
8888ec91-6645-4d86-a345-5f4c21993ee2	/images/products/jujutsu-kaisen-logo.png	27dc3d09-22ad-4ead-a2aa-ee1f1fc824e9	t	2026-04-07 16:54:03.070133+07
d32bbb74-f51c-4428-9e4f-820ca29f034e	/images/products/chainsaw-man-figurine.jpg	efd9b939-f054-42f1-b9c8-b7bda83f4278	t	2026-04-07 16:54:03.070133+07
0b3f81f7-c066-4691-9804-0585f697e7cb	/images/products/spy-x-family-logo.svg	2938ca33-a653-4c27-b343-6a3ce0c36240	t	2026-04-07 16:54:03.070133+07
d18d9249-787d-4b91-9ef9-dead2e6bc7d5	/images/products/chainsaw-man-figurine.jpg	00d57775-6b04-412b-8eca-bed1dd70938e	t	2026-04-07 16:54:03.070133+07
711bdd0e-8387-4003-bc24-637f0f8f104a	/images/products/jujutsu-kaisen-logo.png	a1d6f538-53c2-4b36-b011-bf4dfac08b6e	t	2026-04-07 16:54:03.070133+07
b3b18f17-4f47-4f97-9f3e-cf9afb9ce384	/images/products/demon-slayer-logo.svg	632e7ed4-43d2-465e-985e-c82416e8404f	t	2026-04-07 16:54:03.070133+07
e605e3de-b98a-4db8-b7e7-63f1227c4194	/images/placeholder.svg	57c26a3c-fa6c-4b7d-a70f-f67d1df587aa	t	2026-03-20 13:44:51.735191+07
6bb9268b-f4ce-4d3e-a204-10d8f4887af2	/images/placeholder.svg	7018ac18-bdfb-4df4-a4ea-e076818f27dd	t	2026-03-21 17:55:08.25279+07
af9e2565-0a20-4a77-8630-abdeed9dca0a	/images/placeholder.svg	57b8cc0e-bdd5-4a04-a709-bac8dacdb281	t	2026-03-21 18:03:04.832425+07
7f8de012-a92f-4576-ab93-3133c155ee5e	/images/placeholder.svg	772a6851-14aa-4ddc-9bc7-53ccc56853b3	t	2026-03-21 18:11:29.731089+07
221a05e0-5640-4a36-ba1b-24e097746f04	/images/placeholder.svg	78ead939-5e52-4cda-909b-a86b8ac5bc82	t	2026-03-21 18:12:09.565005+07
474d9241-ac68-49a3-b9b8-4ccdb12c3c96	/images/placeholder.svg	b589a919-9bd9-4a6b-aa66-8d208a08cd60	t	2026-03-21 18:40:46.53161+07
fd216864-0bad-4b1b-8f8c-e2ee20f972a2	/images/placeholder.svg	3d3cf50d-375f-4fd5-bce4-aaf3db448bef	t	2026-03-21 18:51:13.788464+07
91463fcb-e43d-416e-be76-65881ef28901	/images/placeholder.svg	40ced3eb-7954-4495-a9e8-82658d007f04	t	2026-03-21 18:51:23.521386+07
8d6396ff-4235-4142-8c66-71bf4a94070c	/images/placeholder.svg	0d3b5315-2242-43cd-8e48-2ce422505f37	t	2026-03-21 21:33:10.036658+07
0f7ed0c9-617f-471d-9745-739a7aae02e8	/images/placeholder.svg	b3615229-5f37-471a-a2b5-c9cea0f3754c	t	2026-04-07 16:54:03.070133+07
6e7b3f23-c166-4000-ad3e-537696a671dd	/images/placeholder.svg	ad0342b7-af76-406e-9023-3786cb0db302	t	2026-04-07 16:54:03.070133+07
a78f68a3-06e6-49cb-a6f7-681ce48ba4bb	/images/placeholder.svg	c2b27648-5364-40b0-8cbc-bfd56211cc51	t	2026-04-07 16:54:03.070133+07
baa4f92b-29bb-4f5a-b0c9-12d6643af16d	/images/placeholder.svg	57607e9d-c6ff-483a-bba4-3e386f425f9b	t	2026-04-07 16:54:03.070133+07
b7c2e351-e8e3-46ac-85e8-0a4fc912f166	/images/placeholder.svg	fb019c8c-bed6-4e77-bc97-dddb78295b5e	t	2026-04-07 16:54:03.070133+07
2cedc8a4-cc25-4da6-8d7a-c9ca27825f14	https://picsum.photos/400?random=208	fbe00ade-baf8-43de-802e-5548fd01ed59	f	2026-03-15 17:20:17.649874+07
804f882b-124f-4c17-a0e3-c95ab369fb69	https://picsum.photos/400?random=476	3c2cc0b1-ea8c-4fad-b20e-9b6a52b51cdf	f	2026-03-15 17:20:17.649874+07
d55badcb-c7b6-4333-8cdb-914aa606f46e	https://picsum.photos/400?random=708	fa293e7d-4b84-4f3a-9e07-d06c2d9b4360	f	2026-03-15 17:20:17.649874+07
6c6a90d3-5f9f-44d3-a243-72a5e84e8c63	https://picsum.photos/400?random=17	43713ea8-6d09-48a4-957b-604b51cbe701	f	2026-03-15 17:20:17.649874+07
44425d93-5c35-4cb1-8b95-c81b260a0506	https://picsum.photos/400?random=673	95e95e03-06b3-4ca4-a771-7dd1b6bcbdbf	f	2026-03-15 17:20:17.649874+07
2ef42cd9-8c71-4514-aafb-2b6398806d4e	https://picsum.photos/400?random=824	edfb149e-2821-4c65-a91d-f95c6429523f	f	2026-03-15 17:20:17.649874+07
5d0f3d4f-f81c-4134-b18b-c8d8c93b5d72	https://picsum.photos/400?random=371	df21b452-f53e-4581-b236-caabd125ad3b	f	2026-03-15 17:20:17.649874+07
c1395bbe-63d7-4e92-9502-6da0f807d810	https://picsum.photos/400?random=713	c054f7b7-40c6-479f-9443-093cc73c1a99	f	2026-03-15 17:20:17.649874+07
5325b1e0-5dcc-4e8e-bb2c-971e5b3d3226	https://picsum.photos/400?random=339	1515295a-69bf-4a99-ac60-2f080d767aba	f	2026-03-15 17:20:17.649874+07
83fceb11-839e-47d2-8692-f9d04c200e4d	/images/placeholder.svg	7af2d7a6-8f5b-4a88-a4fb-1cc2aa11081d	t	2026-04-07 16:54:03.070133+07
fe2e5542-ab13-4189-b215-0c2820c2c298	https://picsum.photos/400?random=299	0f4a28fb-a8c8-46ce-8d1f-f0a0c8e3a6ad	f	2026-03-15 17:20:17.649874+07
ec709e3e-f993-4773-ad58-1cc625490074	/images/products/jujutsu-kaisen-logo.png	f1f6f638-0b9c-49c8-9471-fdb7fc628ffb	t	2026-04-07 16:54:03.070133+07
fa47d4db-985e-4859-983d-b5cd99c06bbe	https://picsum.photos/400?random=207	e04a22a7-1083-4e00-9037-79887f1bc84a	f	2026-03-15 17:20:17.649874+07
f22be6b8-96a6-42d6-bf7e-7ed3457d1956	https://picsum.photos/400?random=948	bbbed396-5c36-43c3-b96c-d3cffed837db	f	2026-03-15 17:20:17.649874+07
8f012f7e-4ec6-4f7e-a15a-1a43721d8d1b	/images/products/one-piece-logo.svg	eeeea11b-b76c-4d1a-a6c3-d1fd179343f7	t	2026-04-07 16:54:03.070133+07
f08dfe1a-035c-41bd-b11c-03629e1b9118	/images/products/one-piece-logo.svg	df4f10ba-f683-4c88-b0e5-44949ef7e3a3	t	2026-04-07 16:54:03.070133+07
f5f193af-dae7-4c7e-898d-72413766a4f5	/images/products/frieren-logo.png	a8d0f99c-4abe-4897-9152-f1c59e7bd768	t	2026-04-07 16:54:03.070133+07
2a36fdd8-23f3-4d21-a6b3-fc2f03bcfae1	https://picsum.photos/400?random=751	b74de5c3-4768-46ff-a613-cfa5478bc483	f	2026-03-15 17:20:17.649874+07
978b9755-160c-422f-8a0d-f1e3938fa2e1	https://picsum.photos/400?random=621	a993cb80-13a7-44c7-b063-cb63e980a6f0	f	2026-03-15 17:20:17.649874+07
2b685c45-7f70-4f12-a021-d5ce90935e1a	https://picsum.photos/400?random=122	d13a077b-f982-43c2-897b-d6ac2f69e757	f	2026-03-15 17:20:17.649874+07
9566c284-65c0-46bd-be06-c05b614bf7b5	https://picsum.photos/400?random=375	437865cc-cf0e-4750-a6a4-ff01a25dbaf7	f	2026-03-15 17:20:17.649874+07
60a376c9-ae98-4f49-916d-1e2e78a5488a	https://picsum.photos/400?random=625	d9a8f0ba-66ad-4395-8f0e-d3cd5b0fb0dd	f	2026-03-15 17:20:17.649874+07
21b18695-65cb-4176-882f-a223f514332b	https://picsum.photos/400?random=990	2fa4ec9b-336e-4ec7-ad99-bbc5e563a968	f	2026-03-15 17:20:17.649874+07
823a35af-df14-451e-9bf9-8e0fb7458a6b	/images/products/oshi-no-ko-logo.svg	1151f958-10d9-4226-8b01-404210185485	t	2026-04-07 16:54:03.070133+07
64654dae-5c47-44fc-9310-3379ac1613b0	/images/products/chainsaw-man-logo.png	526e1518-a169-4f00-bfc7-48e72c6fbc57	t	2026-04-07 16:54:03.070133+07
6bd9d1a1-68f9-4f6a-b55f-914b2924f4ee	/images/products/spy-x-family-logo.svg	3f52d263-d117-433e-ad7f-938c09491d8c	t	2026-04-07 16:54:03.070133+07
f9f9eefe-9c7c-4a70-9314-8e1aeee27261	/images/products/spy-x-family-logo.svg	c7433915-bae8-4dd2-a3fa-3c642849d401	t	2026-04-07 16:54:03.070133+07
19d8807c-8579-46f6-af7b-8e2c61fe3e0a	/images/products/spy-x-family-logo.svg	02d6b5a9-4e37-487d-bae7-9c0817f9de37	t	2026-04-07 16:54:03.070133+07
bc36af56-9ee3-41f1-a0b6-74c67457904d	/images/products/one-piece-logo.svg	d5dcc443-9d1f-4008-ad9f-74de23dfaf51	t	2026-04-07 16:54:03.070133+07
dba3618e-544c-45c2-a704-343fe8cf3c34	/api/products/images/afa314be-76ad-4d33-a648-f335d1b11737.webp	280c76a6-2271-485d-959d-e3ee90737d49	t	2026-04-07 19:10:29.710176+07
56a524c5-00f4-47b2-88a0-667fb85ede4e	/api/products/images/c2fb7d33-4e51-42a1-966f-ed801ee7a698.webp	a7f9c893-2416-4b69-8226-8d78280271fb	t	2026-04-07 19:24:04.835718+07
69e61303-970c-4e9b-9fda-8609fed561a7	/api/products/images/158c80be-b4b2-4114-a55e-d5dc0f6b8fa2.webp	02313e63-8ed6-416b-bc05-914dd682be23	t	2026-04-07 19:44:24.330934+07
98f0373c-8ce8-4b55-9247-ef51b19c456c	https://picsum.photos/400?random=445	a7ccfa68-49be-428c-a306-1edd193274ca	f	2026-03-15 17:20:17.649874+07
12d851e9-bcbe-4dbb-a2de-94a6e9f14da4	/api/products/images/56cda3f1-8d34-4cdb-8001-1547113af2f9.jpg	918f1e9b-9e56-43f4-878d-75d024370260	t	2026-04-07 19:11:38.262672+07
c88c6618-3c3d-4931-a8be-8f9d14ebc3b0	https://picsum.photos/400?random=663	d765e18e-915e-41de-a90b-07eeec825f46	f	2026-03-15 17:20:17.649874+07
71ec45e6-2e56-4042-b82c-0f46607781d4	https://picsum.photos/400?random=790	77b2e657-4740-4822-b833-5122e9e769c9	f	2026-03-15 17:20:17.649874+07
6a1814a5-a22a-416c-a260-714ec84c7013	https://picsum.photos/400?random=121	29bea581-3283-4db7-ab44-7f3a52927ba5	f	2026-03-15 17:20:17.649874+07
0ad7c8f4-fc50-429f-bc51-dc350c6d3653	https://picsum.photos/400?random=664	cadcc13e-585f-4462-86c4-37cb7fd87381	f	2026-03-15 17:20:17.649874+07
e1308960-9cde-44ac-9a16-c22a30865add	https://picsum.photos/400?random=278	8374071d-32a7-449b-9a91-91fa2100daa5	f	2026-03-15 17:20:17.649874+07
2846254f-367d-489f-9fcf-4a2f98b6cdc0	https://picsum.photos/400?random=815	11000ffd-b2f2-4bd2-85c7-2f71d451d48a	f	2026-03-15 17:20:17.649874+07
91d8cc63-46b2-495b-b4c8-ffa17ad4a724	https://picsum.photos/400?random=248	6a774ac4-537d-435d-b5e1-d0745b360fe7	f	2026-03-15 17:20:17.649874+07
123f2de7-3f77-4a75-8692-7df5cee8e164	https://picsum.photos/400?random=727	3c62f773-7dd1-4321-874c-a6512d18498d	f	2026-03-15 17:20:17.649874+07
409baa36-599a-4291-82e3-6d3212da4b0c	https://picsum.photos/400?random=890	8a0d0611-4b73-4505-a679-b8bc3ecccfc8	f	2026-03-15 17:20:17.649874+07
b550daa6-91c4-48f2-9b76-bf210bde52d0	https://picsum.photos/400?random=825	f48aacf4-e040-48d3-8c2d-e14cda388458	f	2026-03-15 17:20:17.649874+07
94ff2f16-e545-41ee-946d-009308cbb7c0	https://picsum.photos/400?random=622	54e9b8f5-6b60-458d-a213-2319ab8b03b2	f	2026-03-15 17:20:17.649874+07
75d36af5-25c3-4e5f-8ade-6169b0596568	https://picsum.photos/400?random=306	c530f6d7-1dd2-440d-9d3b-b3e3040a3f86	f	2026-03-15 17:20:17.649874+07
6be7b06b-48c9-463d-b45b-ef7b610d0deb	https://picsum.photos/400?random=533	7b7d17d4-bb59-4752-b29d-30b510f4de74	f	2026-03-15 17:20:17.649874+07
2755ae83-42e9-4249-b8b2-69086682a1a4	https://picsum.photos/400?random=602	409c1121-66d9-4aa4-90ab-5ddd29d9f463	f	2026-03-15 17:20:17.649874+07
7508a346-7085-47a7-9ea0-abe2df9ea844	https://picsum.photos/400?random=967	40d78ab5-b065-4ea4-81e8-0e0353e69257	f	2026-03-15 17:20:17.649874+07
ab392b73-3854-4d2e-b9f5-95d64a280cec	https://picsum.photos/400?random=854	d99e5eb5-7bfb-46a6-970c-69024e5e056c	f	2026-03-15 17:20:17.649874+07
81a0b0b2-ddd4-480d-80ba-df1364fbf82a	https://picsum.photos/400?random=836	cca1f6bf-84bc-4a4b-845b-2671b24bb2eb	f	2026-03-15 17:20:17.649874+07
c6234702-e830-4c02-aa90-8ca9c524034c	https://picsum.photos/400?random=835	7e938650-bd15-4e1f-aad1-0fd95ee6c493	f	2026-03-15 17:20:17.649874+07
c4e5e6d6-dc17-46d1-a31a-453e1d369534	https://picsum.photos/400?random=371	5daceb3d-b512-44b1-9a16-0ca60f85d136	f	2026-03-15 17:20:17.649874+07
0c297bc5-7115-48b7-bb4f-3234770c4c06	https://picsum.photos/400?random=27	f3079360-0d81-4035-b13b-80a0697e2c0a	f	2026-03-15 17:20:17.649874+07
f7b982b9-0901-4d3a-9ade-34d33cc89af8	https://picsum.photos/400?random=772	00339d98-a6cb-497a-b968-e66a257c6e6b	f	2026-03-15 17:20:17.649874+07
9d141349-74a7-4c63-8b79-145b32e6e0cc	https://picsum.photos/400?random=777	4f211868-2a6f-4a39-8869-5f67b45a8dbd	f	2026-03-15 17:20:17.649874+07
6cfb3bff-ceea-4091-8635-6ddaf6a1d113	https://picsum.photos/400?random=102	ef044bc6-40cd-4ade-876f-54b28c0ebd46	f	2026-03-15 17:20:17.649874+07
d5cd687d-a72d-43fa-be5f-11cec8957751	https://picsum.photos/400?random=809	8c88c060-6cbf-4f66-a7f3-7987d687b6fb	f	2026-03-15 17:20:17.649874+07
a896480d-83da-4d77-ba56-a59aa843d465	https://picsum.photos/400?random=260	f2efba3c-9f34-4510-9dca-ce9d61eb7d30	f	2026-03-15 17:20:17.649874+07
8c9d3746-fcec-4c2d-97fe-fae31dea8678	https://picsum.photos/400?random=436	66c554cb-f242-45a8-9e60-595536e16a78	f	2026-03-15 17:20:17.649874+07
7d28a3d2-6292-4f47-9a64-50269bf9f8e3	https://picsum.photos/400?random=360	6ae0506b-8420-468d-baa0-969b262c4502	f	2026-03-15 17:20:17.649874+07
1c50dceb-168e-4d1f-9a20-851bcbdab4f3	https://picsum.photos/400?random=829	70e26a07-0753-4e22-b61a-0efb5a9bfba6	f	2026-03-15 17:20:17.649874+07
220d521e-e4e2-4272-bdc0-5a0cebe9f678	https://picsum.photos/400?random=567	2374b409-ff5a-424c-bc00-c8feaae7f792	f	2026-03-15 17:20:17.649874+07
0d4d633d-d52e-4908-8daf-a0411b952e71	https://picsum.photos/400?random=95	fde03300-ef8a-4714-b0eb-08665e562abc	f	2026-03-15 17:20:17.649874+07
a100a92d-353c-457c-876f-2d00a42903bd	https://picsum.photos/400?random=157	59e2f555-c052-4340-b069-b86ca6481a1a	f	2026-03-15 17:20:17.649874+07
dfbff94d-61f5-4cb1-b63c-8298cf8ecc3e	https://picsum.photos/400?random=747	94e81218-47b1-423e-af83-ad937b3ecb7f	f	2026-03-15 17:20:17.649874+07
b6e517ba-de36-48d3-beb5-396403d58f27	https://picsum.photos/400?random=828	b4a0f400-1871-4e07-8a51-5028456ac0fc	f	2026-03-15 17:20:17.649874+07
f8db4c12-8ea2-4cad-8b03-7d8646f74891	https://picsum.photos/400?random=65	fd38072a-6c8f-4680-8b6a-fa034e8ff3f3	f	2026-03-15 17:20:17.649874+07
1e515c05-8b3a-4b6e-91ce-ee4691df60ef	https://picsum.photos/400?random=360	21439295-4ef1-4f1e-9023-9174ddc42ca5	f	2026-03-15 17:20:17.649874+07
f568fb1c-a45c-4daa-aec7-8043f9f69d1d	https://picsum.photos/400?random=486	f42959ee-0bc5-470a-9c44-0f7bdad21d75	f	2026-03-15 17:20:17.649874+07
c000fdea-23d2-4178-a150-a6d10e2f36bb	https://picsum.photos/400?random=338	552c93e3-c721-449c-9abf-0f9286c1267f	f	2026-03-15 17:20:17.649874+07
69c7f90e-7bae-49a6-9c42-51b7bc295127	https://picsum.photos/400?random=59	0391be65-5d8e-4239-b35c-5952f8e51f19	f	2026-03-15 17:20:17.649874+07
a680a293-fda4-4aee-86a1-f1ad435797eb	https://picsum.photos/400?random=173	e6d7b85a-f464-43b1-b03c-0692b0c83193	f	2026-03-15 17:20:17.649874+07
f37eb9ce-49cd-44bd-b062-08349751107a	https://picsum.photos/400?random=360	d7ca1e5c-9e82-4f07-9adc-f9ba67663efd	f	2026-03-15 17:20:17.649874+07
792601de-07b2-4ff3-80c5-c0229f581156	https://picsum.photos/400?random=732	eeb598a6-b6cf-4c97-b86f-a6c4002314ba	f	2026-03-15 17:20:17.649874+07
30072db8-c4f6-468b-b3a5-17d0bea8c3a8	https://picsum.photos/400?random=824	1045468b-6b3b-4d86-ae32-545041de8574	f	2026-03-15 17:20:17.649874+07
9c12246c-6b78-4c69-909d-1aabec013d5f	https://picsum.photos/400?random=647	5b867a0c-4118-4d0d-b1e4-8e0f273b7235	f	2026-03-15 17:20:17.649874+07
f49a5126-9d8a-45f7-a96a-dc9537a1ea43	https://picsum.photos/400?random=163	4283e14d-959c-4f31-b6b8-11128a79b8b1	f	2026-03-15 17:20:17.649874+07
1da7c65b-a3cb-48ff-a1c9-97e219ee1a08	/api/products/images/d05043ad-b91d-4c83-b695-8119acc6cd7b.webp	9f2aed92-80a4-4177-a8f7-77e5068ba41a	t	2026-04-07 20:36:08.348372+07
32993c39-e55c-472f-abd6-b2ca2f420333	https://picsum.photos/400?random=879	b16f7a4e-b740-4ed8-89ca-4ef8196db0b0	f	2026-03-15 17:20:17.649874+07
1e529a7f-b378-4caa-9960-ffff8fde4909	https://picsum.photos/400?random=950	cd022e02-8e4a-4e4c-b7a8-21da037f0ca5	f	2026-03-15 17:20:17.649874+07
5144eee4-d073-4fda-ab07-98c97a291bb7	https://picsum.photos/400?random=879	33661100-4065-4c77-885e-d8d3a17fcc60	f	2026-03-15 17:20:17.649874+07
55112bb5-9b10-4fc2-896b-b457ed3937a5	https://picsum.photos/400?random=468	94202306-fe02-4f1a-94a3-355604eff6c8	f	2026-03-15 17:20:17.649874+07
a6507672-caed-438c-bb98-2406f2efde10	https://picsum.photos/400?random=773	428cfefa-72f6-41f7-bf6a-b2b5fa9c6935	f	2026-03-15 17:20:17.649874+07
09bf2304-96f9-46d5-91e5-ff82bda70298	https://picsum.photos/400?random=470	56895e37-50aa-4202-8d55-d4963073ff17	f	2026-03-15 17:20:17.649874+07
8dbca292-eccd-4389-bd74-a7aaf73b64bd	https://picsum.photos/400?random=216	0aa6587e-0b17-45e0-b094-8c74ab215f38	f	2026-03-15 17:20:17.649874+07
f2e6a355-9694-4eec-9891-5d1662a8179f	https://picsum.photos/400?random=242	0835d0c2-0c53-4f97-a743-656886b1baf2	f	2026-03-15 17:20:17.649874+07
44d704b2-5793-484d-ad95-e8ea7fb9fcd5	https://picsum.photos/400?random=920	cc819a9e-14f6-4582-ba70-ff32dcc3f900	f	2026-03-15 17:20:17.649874+07
a4f7bef8-d62b-45a9-83b6-393ab1a0b535	https://picsum.photos/400?random=847	cb69b678-6abd-48d8-8e29-cf8bc3325fb7	f	2026-03-15 17:20:17.649874+07
4d0176f5-4eee-4b93-a813-edbcbf039321	https://picsum.photos/400?random=214	515fc782-8b12-4ef7-984a-cfc02fd41967	f	2026-03-15 17:20:17.649874+07
4ea8106b-2ad4-47af-8c15-831bd466e43c	https://picsum.photos/400?random=714	37156072-66c8-4c79-9a3d-bde166652c04	f	2026-03-15 17:20:17.649874+07
b581df20-2079-4fd4-9b57-750eec1cf09a	https://picsum.photos/400?random=827	6e8be8e6-fe96-446e-8ac9-da64838b142b	f	2026-03-15 17:20:17.649874+07
14df060a-67e3-43ab-9615-97ef04add2fd	https://picsum.photos/400?random=42	583146f8-816b-465b-bbcd-edc2f436277a	f	2026-03-15 17:20:17.649874+07
f524315a-d2ff-4bfc-8eff-e7f150e6e04f	https://picsum.photos/400?random=597	86a7101b-070c-4db3-af23-6b1afa085ba2	f	2026-03-15 17:20:17.649874+07
63a15aec-9b6b-42dc-9be7-8e57bf325b6e	https://picsum.photos/400?random=422	b5b701d8-0a84-463b-9957-72f6751c4cb6	f	2026-03-15 17:20:17.649874+07
6d03cef0-8f3e-42bd-bc32-d4f34b954434	https://picsum.photos/400?random=630	24dadfab-3c71-41de-bf1d-533408873aa9	f	2026-03-15 17:20:17.649874+07
3134053b-daf1-4f81-9c63-7da3b3a643ef	https://picsum.photos/400?random=868	b6f37da9-f5b9-4e0c-886a-f35c39a0a5b8	f	2026-03-15 17:20:17.649874+07
eebec597-623f-4325-90ab-67bc4af79336	https://picsum.photos/400?random=667	994741ff-7274-4a92-96a5-badfd9e59583	f	2026-03-15 17:20:17.649874+07
36d55af3-1068-450e-b548-a78360b0593c	https://picsum.photos/400?random=327	50d4b00a-59c0-4aa8-a4a1-d9ab6147f2ca	f	2026-03-15 17:20:17.649874+07
7f40837b-30e9-45d9-bf28-a4642ef4dec0	https://picsum.photos/400?random=919	bccd4e17-b3e3-45a6-a714-d6a65c3f05fb	f	2026-03-15 17:20:17.649874+07
62bd8667-5a05-4bfe-abc5-2cd45c755ad8	https://picsum.photos/400?random=344	fa266696-db9b-4c50-94a0-58e68f720e0a	f	2026-03-15 17:20:17.649874+07
ec43cb09-4e8c-4e1a-ba12-fb4eeb4ac94a	https://picsum.photos/400?random=889	9201ab8a-2b60-400b-8e9d-9c60a92313ff	f	2026-03-15 17:20:17.649874+07
a6594c16-2d01-426e-bbce-8bb5fed556b5	https://picsum.photos/400?random=354	779b3d58-3803-44a7-bb65-46c8aaceb8b7	f	2026-03-15 17:20:17.649874+07
9417604c-22bc-4e60-a096-9d2c0084f26b	https://picsum.photos/400?random=367	cd5315a7-ed62-4b6c-ab64-befbecf21aa0	f	2026-03-15 17:20:17.649874+07
91286bf4-8988-4701-ba70-a46896183225	https://picsum.photos/400?random=499	9be6ed6e-ec58-418b-9b22-bd1672c5bcdb	f	2026-03-15 17:20:17.649874+07
dabf7460-2693-4733-8c86-2040a68b9742	https://picsum.photos/400?random=493	0f7390a1-a224-4a9e-b894-65de18a22c02	f	2026-03-15 17:20:17.649874+07
157a1888-9b8b-4b49-bc12-69eb65d79813	https://picsum.photos/400?random=993	bb41209e-1642-4af9-9ef5-7b2cd15de11a	f	2026-03-15 17:20:17.649874+07
7a3fb605-6b88-4286-b1f2-05d19fcbe0b4	https://picsum.photos/400?random=945	d5ba4b1c-f064-4633-96bf-d54abadb4803	f	2026-03-15 17:20:17.649874+07
9f0aec25-e57d-447b-8771-cdab32e6ec9a	https://picsum.photos/400?random=362	57faff73-17c6-4d01-9564-c54e0d3ac937	f	2026-03-15 17:20:17.649874+07
ed717a93-8068-4202-9a1d-0f0fd26055b6	https://picsum.photos/400?random=449	49b5e200-981f-464f-a771-ae9e0632cec8	f	2026-03-15 17:20:17.649874+07
1f5b1c04-073e-402a-ba9e-0fa8d6e4a452	https://picsum.photos/400?random=565	da573ba1-9178-49f9-b860-b801860dceba	f	2026-03-15 17:20:17.649874+07
6704c20b-d1b6-4156-9693-e99eda047778	https://picsum.photos/400?random=156	3deec92c-3adf-4747-81e7-a0ff51fa3888	f	2026-03-15 17:20:17.649874+07
f942767f-5ce6-413c-8258-62f3773a0447	https://picsum.photos/400?random=840	2e7f9489-6eb6-4a4a-a6fb-641bd7601c97	f	2026-03-15 17:20:17.649874+07
9ab0295e-7f69-41cb-9da0-16e2ac4393ca	/api/products/images/541a4ede-733b-4af2-b839-758586c80819.webp	d078b33b-61ea-4816-9568-c2cb6715cd2c	t	2026-04-07 19:22:28.257112+07
0a5136e0-ff9a-4da2-bf7a-6e34abdeb0ca	https://picsum.photos/400?random=446	e9af50ad-2d33-4c20-ae9f-2bf1795480ab	f	2026-03-15 17:20:17.649874+07
a6d7dcfe-8379-41cc-8b8d-2ee37fd0aab6	/api/products/images/445ee60f-38ac-43d1-8618-3bc65da0268a.webp	eec953c6-9c71-46c7-9c18-64d3ce655208	t	2026-04-07 19:39:25.513514+07
1d3fa857-62ef-4d9c-9aeb-e5206e43faa2	/api/products/images/1cbba7e0-11d9-4166-a235-575c5ed76ba6.webp	a135f7d0-56cb-4fc3-a45d-5fd4ffd38abc	t	2026-04-07 19:41:54.430886+07
090fa034-9b99-4f30-86fe-894c6b49b993	https://picsum.photos/400?random=927	eb92066b-e4a6-44f4-88c1-a3fb7639d8b6	f	2026-03-15 17:20:17.649874+07
3c55c638-2258-4f44-b80c-1c4d39787ab9	https://picsum.photos/400?random=282	8dfd9649-05d2-440d-8f2f-8d0cc3d13e2d	f	2026-03-15 17:20:17.649874+07
b7d7ad90-d9fb-4c02-a84c-abfd85ae1f47	https://picsum.photos/400?random=62	7787b613-be77-4700-8c6b-3a84701723a0	f	2026-03-15 17:20:17.649874+07
4e3413db-6f8d-4c28-9d93-c70bc89caa79	https://picsum.photos/400?random=333	8ee83952-4171-4bd4-a316-1fa72d52fa2e	f	2026-03-15 17:20:17.649874+07
cb4456b4-26e0-407b-bc66-8f649bd35937	https://picsum.photos/400?random=43	c6485813-e74b-4490-a400-f3ad1898a3dc	f	2026-03-15 17:20:17.649874+07
3265ca07-c1d8-45fd-8ac7-ce06228c20d6	/images/placeholder.svg	d1be2cc5-ed0d-430a-94b7-f2702ef395c4	t	2026-03-21 17:59:19.611872+07
83c06aa4-2159-4531-a7e2-36d99ae55ba2	https://picsum.photos/400?random=921	2f9015b1-de6f-49f1-b562-d22f28055dfc	f	2026-03-15 17:20:17.649874+07
cd91d0e8-d260-4ad0-bfb6-a6748fd61de9	/images/placeholder.svg	babbd105-b124-46c8-ba22-c6d1396dec9e	t	2026-03-21 18:36:46.391941+07
41a3c157-e01c-4b9c-b249-66d416bf3dd0	/images/placeholder.svg	3d80a940-3e68-4892-b810-726495ec048e	t	2026-03-21 18:38:02.186666+07
2f5b1ee5-65d7-4374-8868-7561e9de0582	https://picsum.photos/400?random=340	063223e4-013e-411f-bd1d-a5b9d6ccb153	f	2026-03-15 17:20:17.649874+07
837f8cf6-fb59-4e7b-967d-aed616eb1591	https://picsum.photos/400?random=508	7f477040-1378-4467-8f8e-e3ee16fad46f	f	2026-03-15 17:20:17.649874+07
47760818-2fb8-4041-b983-905c0ccda5ee	/images/placeholder.svg	f5ab592d-8dd5-497d-bf10-925575f3ff92	t	2026-03-21 18:53:11.932408+07
1a4dffbd-7a48-4835-9b59-1f52cb06cd72	https://picsum.photos/400?random=412	2ce22332-1596-4769-a4cb-7475eac37ab1	f	2026-03-15 17:20:17.649874+07
fbd993f0-95b1-4b55-b4c0-e88bc6b84da4	https://picsum.photos/400?random=495	4ff821d1-bc0f-4b69-a04c-cea855d18a17	f	2026-03-15 17:20:17.649874+07
02b3f91f-ec04-40b0-869b-687e1c825240	/images/placeholder.svg	a8c90e63-286d-4c06-85fe-5fddc9caf1fa	t	2026-03-21 18:54:02.431813+07
c8e0d4ab-47e8-4c97-9939-49afe2bb8f75	/images/placeholder.svg	20417896-938a-4e77-9539-599a15cf60f5	t	2026-03-21 18:58:24.004999+07
5096e662-5188-4d62-a21f-06ce5e7831a1	/images/placeholder.svg	5969560a-bbea-40d8-97dc-6b8cb02d7f9a	t	2026-03-21 19:03:48.747131+07
d873c1e1-7f12-40e2-b783-472123841a00	/images/placeholder.svg	1008411d-157f-402e-9e74-b0b043b7b5a5	t	2026-03-21 19:04:58.40614+07
f3b4d43d-8252-4582-a23b-f361a647d17f	/images/placeholder.svg	ba08ee43-be8d-4766-869a-fa5ac15e048c	t	2026-03-21 19:05:26.939184+07
2670e20f-0120-4b23-80e5-929758e417a5	/images/placeholder.svg	f7575fe0-51da-4b50-a6f7-aacb25b7ff2d	t	2026-03-21 19:05:52.154412+07
eba4a3a5-0030-4bee-a05d-02cf5f244562	/images/placeholder.svg	fc00e43b-feed-481a-b80a-3022d97dc816	t	2026-03-21 21:32:07.177854+07
\.


--
-- Data for Name: in_the_cart; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.in_the_cart (cart_id, variant_id, quantity, added_at) FROM stdin;
\.


--
-- Data for Name: inventory; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.inventory (warehouse_id, variant_id, quantity, reserved_quantity, updated_at) FROM stdin;
c7c2085a-d886-40a3-abc5-5265e4c81472	c8eef3d5-efbc-4c4e-9614-98102c9b9f1f	30	0	2026-04-07 16:45:36.174957+07
c7c2085a-d886-40a3-abc5-5265e4c81472	440d29b7-d4d3-4ab1-96fe-2a25ab38a9c7	28	0	2026-04-07 16:45:36.174957+07
c7c2085a-d886-40a3-abc5-5265e4c81472	c9db5130-b10a-4c2d-8184-c946f8f4cb1e	34	0	2026-04-07 16:45:36.174957+07
c7c2085a-d886-40a3-abc5-5265e4c81472	46e3f593-e16c-4770-a46b-9d838e3e0f7d	32	0	2026-04-07 16:45:36.174957+07
c7c2085a-d886-40a3-abc5-5265e4c81472	bd03f6cb-77ab-41f6-920d-9a51f2081e1a	36	0	2026-04-07 16:45:36.174957+07
c7c2085a-d886-40a3-abc5-5265e4c81472	0160453f-f876-42c7-92e1-e9d129b174d5	30	0	2026-04-07 16:45:36.174957+07
c7c2085a-d886-40a3-abc5-5265e4c81472	2e924dd6-30a3-4989-80ee-eb62c10ca8a2	45	0	2026-04-07 16:45:36.174957+07
c7c2085a-d886-40a3-abc5-5265e4c81472	9ce61a8c-041a-4a16-bbb5-222e25dc2808	40	0	2026-04-07 16:45:36.174957+07
c7c2085a-d886-40a3-abc5-5265e4c81472	47418ad9-c9ad-431d-b21f-ff93255193c7	42	0	2026-04-07 16:45:36.174957+07
c7c2085a-d886-40a3-abc5-5265e4c81472	a40b3932-4fe1-4a38-84b3-05b73ae997ba	24	0	2026-04-07 16:45:36.174957+07
c7c2085a-d886-40a3-abc5-5265e4c81472	1672ac6a-f514-4e24-be95-dd4abfda49e9	26	0	2026-04-07 16:45:36.174957+07
c7c2085a-d886-40a3-abc5-5265e4c81472	3c1d3396-bb80-4f86-a1cb-33ede2c9b777	38	0	2026-04-07 16:45:36.174957+07
c7c2085a-d886-40a3-abc5-5265e4c81472	56ec6a54-1d33-40e4-a6e2-2e4bc791ee5d	18	0	2026-04-07 16:45:36.174957+07
c7c2085a-d886-40a3-abc5-5265e4c81472	6e8be8e6-fe96-446e-8ac9-da64838b142b	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	5b84a996-7bf5-455b-8bdc-132ee75875ad	64	0	2026-04-07 16:45:36.174957+07
c7c2085a-d886-40a3-abc5-5265e4c81472	583146f8-816b-465b-bbcd-edc2f436277a	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	86a7101b-070c-4db3-af23-6b1afa085ba2	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	b5b701d8-0a84-463b-9957-72f6751c4cb6	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	24dadfab-3c71-41de-bf1d-533408873aa9	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	b6f37da9-f5b9-4e0c-886a-f35c39a0a5b8	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	994741ff-7274-4a92-96a5-badfd9e59583	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	50d4b00a-59c0-4aa8-a4a1-d9ab6147f2ca	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	bccd4e17-b3e3-45a6-a714-d6a65c3f05fb	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	93f6a531-aeaa-40f8-ba64-2d70ff8bac25	70	0	2026-04-07 16:45:36.174957+07
c7c2085a-d886-40a3-abc5-5265e4c81472	d47fdf2e-1808-40ce-9695-b25dbc0b0988	48	0	2026-04-07 16:45:36.174957+07
c7c2085a-d886-40a3-abc5-5265e4c81472	7018ac18-bdfb-4df4-a4ea-e076818f27dd	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	f137e14b-32d3-4d40-acbc-c75ae284bd1e	34	0	2026-04-07 16:45:36.308+07
c7c2085a-d886-40a3-abc5-5265e4c81472	85cc69e8-eb46-4ae4-9242-da59d51b5de4	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	d3355036-48a0-4303-a20d-389537296c99	52	0	2026-04-07 16:45:36.308+07
c7c2085a-d886-40a3-abc5-5265e4c81472	a8c90e63-286d-4c06-85fe-5fddc9caf1fa	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	ba08ee43-be8d-4766-869a-fa5ac15e048c	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	c90ecad0-2ec4-42a3-b09d-27a58da7e91d	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	7c89bd5f-b7af-4feb-899a-6ac9730c1649	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	fa266696-db9b-4c50-94a0-58e68f720e0a	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	48643376-ef82-4387-b658-02af91413814	50	0	2026-04-07 16:45:36.308+07
c7c2085a-d886-40a3-abc5-5265e4c81472	9201ab8a-2b60-400b-8e9d-9c60a92313ff	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	779b3d58-3803-44a7-bb65-46c8aaceb8b7	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	cd5315a7-ed62-4b6c-ab64-befbecf21aa0	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	c41e88c2-23ba-4b9d-8377-037163bb120c	54	0	2026-04-07 16:45:36.308+07
c7c2085a-d886-40a3-abc5-5265e4c81472	8bd2735c-18b0-4df3-973b-10bc5d7efc27	23	0	2026-04-07 16:45:36.308+07
c7c2085a-d886-40a3-abc5-5265e4c81472	0ec961f0-84f8-43c4-b5e0-16ec0a429f47	95	0	2026-04-07 16:45:36.308+07
c7c2085a-d886-40a3-abc5-5265e4c81472	24137df7-0296-42b9-af6c-e17dc6f35137	20	0	2026-04-07 16:45:36.308+07
c7c2085a-d886-40a3-abc5-5265e4c81472	9be6ed6e-ec58-418b-9b22-bd1672c5bcdb	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	0bfecf9b-c224-4afa-9a2f-299fd21af7ca	22	0	2026-04-07 16:45:36.308+07
c7c2085a-d886-40a3-abc5-5265e4c81472	85e56dc3-79f1-43a9-96e6-4852c3f8394b	24	0	2026-04-07 16:45:36.308+07
c7c2085a-d886-40a3-abc5-5265e4c81472	f17ac642-42c7-4337-90f7-706889e2f736	32	0	2026-04-07 16:45:36.308+07
c7c2085a-d886-40a3-abc5-5265e4c81472	0f7390a1-a224-4a9e-b894-65de18a22c02	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	5e8a193d-fe1f-435c-8a0d-117eea8508f3	35	0	2026-04-07 16:45:36.308+07
c7c2085a-d886-40a3-abc5-5265e4c81472	bb41209e-1642-4af9-9ef5-7b2cd15de11a	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	d5ba4b1c-f064-4633-96bf-d54abadb4803	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	57faff73-17c6-4d01-9564-c54e0d3ac937	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	8d9f2847-f47b-4c27-8d7d-ee37275f39d0	30	0	2026-04-07 16:45:36.308+07
c7c2085a-d886-40a3-abc5-5265e4c81472	49b5e200-981f-464f-a771-ae9e0632cec8	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	3627d773-cd0e-4991-a25d-29781e39054f	48	0	2026-04-07 16:45:36.308+07
c7c2085a-d886-40a3-abc5-5265e4c81472	9a0711ff-f624-4305-8b4a-29bf01141f37	27	0	2026-04-07 16:45:36.308+07
c7c2085a-d886-40a3-abc5-5265e4c81472	60ace33c-fe3f-4a36-b9c1-7e88bf31346d	29	0	2026-04-07 16:45:36.308+07
c7c2085a-d886-40a3-abc5-5265e4c81472	e5501501-1929-47da-b321-c4c88c132fa0	58	0	2026-04-07 16:45:36.308+07
c7c2085a-d886-40a3-abc5-5265e4c81472	da573ba1-9178-49f9-b860-b801860dceba	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	3deec92c-3adf-4747-81e7-a0ff51fa3888	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	2e7f9489-6eb6-4a4a-a6fb-641bd7601c97	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	e9af50ad-2d33-4c20-ae9f-2bf1795480ab	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	c8a32e65-ebad-4ca1-91e3-2f60e966de26	44	0	2026-04-07 16:45:36.308+07
c7c2085a-d886-40a3-abc5-5265e4c81472	94eae60f-6514-4389-981d-bb760926b5d0	28	0	2026-04-07 16:45:36.308+07
c7c2085a-d886-40a3-abc5-5265e4c81472	eb92066b-e4a6-44f4-88c1-a3fb7639d8b6	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	8dfd9649-05d2-440d-8f2f-8d0cc3d13e2d	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	7f23b138-14a8-48dc-be91-a792023773ff	26	0	2026-04-07 16:45:36.308+07
c7c2085a-d886-40a3-abc5-5265e4c81472	7731ec9c-b10e-42b6-9811-5b545e4ed917	42	0	2026-04-07 16:45:36.308+07
c7c2085a-d886-40a3-abc5-5265e4c81472	7787b613-be77-4700-8c6b-3a84701723a0	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	8ee83952-4171-4bd4-a316-1fa72d52fa2e	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	c6485813-e74b-4490-a400-f3ad1898a3dc	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	25f48e46-0503-4f4f-b1cb-01a9a004f477	16	0	2026-04-07 16:54:03.070133+07
c7c2085a-d886-40a3-abc5-5265e4c81472	a135f7d0-56cb-4fc3-a45d-5fd4ffd38abc	5	0	2026-04-07 19:41:54.41172+07
c7c2085a-d886-40a3-abc5-5265e4c81472	2f9015b1-de6f-49f1-b562-d22f28055dfc	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	02313e63-8ed6-416b-bc05-914dd682be23	36	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	65381df2-adca-4db6-a8ff-4bcbd2d51ad5	32	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	063223e4-013e-411f-bd1d-a5b9d6ccb153	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	7f477040-1378-4467-8f8e-e3ee16fad46f	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	d078b33b-61ea-4816-9568-c2cb6715cd2c	120	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	2ce22332-1596-4769-a4cb-7475eac37ab1	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	4ff821d1-bc0f-4b69-a04c-cea855d18a17	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	3b1bbd8f-9cca-4c0d-86d5-b295aee2d382	79	0	2026-04-07 20:28:26.101357+07
c7c2085a-d886-40a3-abc5-5265e4c81472	eec953c6-9c71-46c7-9c18-64d3ce655208	89	0	2026-04-07 20:28:26.164426+07
c7c2085a-d886-40a3-abc5-5265e4c81472	772a6851-14aa-4ddc-9bc7-53ccc56853b3	35	0	2026-03-20 13:27:05.626547+07
c7c2085a-d886-40a3-abc5-5265e4c81472	babbd105-b124-46c8-ba22-c6d1396dec9e	36	0	2026-03-20 13:27:05.626547+07
c7c2085a-d886-40a3-abc5-5265e4c81472	3d80a940-3e68-4892-b810-726495ec048e	37	0	2026-03-20 13:27:05.626547+07
c7c2085a-d886-40a3-abc5-5265e4c81472	3d3cf50d-375f-4fd5-bce4-aaf3db448bef	40	0	2026-03-20 13:27:05.626547+07
c7c2085a-d886-40a3-abc5-5265e4c81472	40ced3eb-7954-4495-a9e8-82658d007f04	30	0	2026-03-20 13:27:05.626547+07
c7c2085a-d886-40a3-abc5-5265e4c81472	f5ab592d-8dd5-497d-bf10-925575f3ff92	33	0	2026-03-20 13:27:05.626547+07
c7c2085a-d886-40a3-abc5-5265e4c81472	da734349-1397-4d54-89ca-98e044107c49	35	0	2026-03-20 13:27:05.626547+07
c7c2085a-d886-40a3-abc5-5265e4c81472	37197671-84d9-438e-8d8b-02466afc60ab	39	0	2026-03-20 13:27:05.626547+07
c7c2085a-d886-40a3-abc5-5265e4c81472	7fb21fdc-a17f-461c-bb4f-613697566da0	31	0	2026-03-20 13:27:05.626547+07
c7c2085a-d886-40a3-abc5-5265e4c81472	0acede22-8fa2-4b4e-afdf-56c9c1a29f4f	32	0	2026-03-20 13:27:05.626547+07
c7c2085a-d886-40a3-abc5-5265e4c81472	4e52ad35-f40f-4b81-82ba-a0d8f00b0d36	34	0	2026-03-20 13:27:05.626547+07
c7c2085a-d886-40a3-abc5-5265e4c81472	cccec0f6-df4e-4bcc-80b7-122777fdfb85	10	0	2026-03-21 19:03:36.246348+07
c7c2085a-d886-40a3-abc5-5265e4c81472	5969560a-bbea-40d8-97dc-6b8cb02d7f9a	31	0	2026-03-21 19:03:48.754123+07
c7c2085a-d886-40a3-abc5-5265e4c81472	20417896-938a-4e77-9539-599a15cf60f5	33	0	2026-03-21 20:35:58.628105+07
c7c2085a-d886-40a3-abc5-5265e4c81472	ee380d79-fc13-4109-80a5-065d5b12572f	38	0	2026-03-21 22:20:16.257278+07
c7c2085a-d886-40a3-abc5-5265e4c81472	b589a919-9bd9-4a6b-aa66-8d208a08cd60	18	0	2026-03-21 22:21:03.463768+07
c7c2085a-d886-40a3-abc5-5265e4c81472	78ead939-5e52-4cda-909b-a86b8ac5bc82	33	1	2026-03-22 14:42:10.679252+07
c7c2085a-d886-40a3-abc5-5265e4c81472	95e95e03-06b3-4ca4-a771-7dd1b6bcbdbf	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	c054f7b7-40c6-479f-9443-093cc73c1a99	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	1515295a-69bf-4a99-ac60-2f080d767aba	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	0f4a28fb-a8c8-46ce-8d1f-f0a0c8e3a6ad	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	e04a22a7-1083-4e00-9037-79887f1bc84a	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	a993cb80-13a7-44c7-b063-cb63e980a6f0	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	437865cc-cf0e-4750-a6a4-ff01a25dbaf7	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	d9a8f0ba-66ad-4395-8f0e-d3cd5b0fb0dd	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	2fa4ec9b-336e-4ec7-ad99-bbc5e563a968	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	a7ccfa68-49be-428c-a306-1edd193274ca	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	d765e18e-915e-41de-a90b-07eeec825f46	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	77b2e657-4740-4822-b833-5122e9e769c9	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	29bea581-3283-4db7-ab44-7f3a52927ba5	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	11000ffd-b2f2-4bd2-85c7-2f71d451d48a	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	6a774ac4-537d-435d-b5e1-d0745b360fe7	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	3c62f773-7dd1-4321-874c-a6512d18498d	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	8a0d0611-4b73-4505-a679-b8bc3ecccfc8	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	f48aacf4-e040-48d3-8c2d-e14cda388458	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	54e9b8f5-6b60-458d-a213-2319ab8b03b2	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	409c1121-66d9-4aa4-90ab-5ddd29d9f463	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	40d78ab5-b065-4ea4-81e8-0e0353e69257	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	d99e5eb5-7bfb-46a6-970c-69024e5e056c	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	cca1f6bf-84bc-4a4b-845b-2671b24bb2eb	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	7e938650-bd15-4e1f-aad1-0fd95ee6c493	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	5daceb3d-b512-44b1-9a16-0ca60f85d136	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	f3079360-0d81-4035-b13b-80a0697e2c0a	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	00339d98-a6cb-497a-b968-e66a257c6e6b	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	4f211868-2a6f-4a39-8869-5f67b45a8dbd	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	ef044bc6-40cd-4ade-876f-54b28c0ebd46	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	f2efba3c-9f34-4510-9dca-ce9d61eb7d30	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	70e26a07-0753-4e22-b61a-0efb5a9bfba6	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	2374b409-ff5a-424c-bc00-c8feaae7f792	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	fde03300-ef8a-4714-b0eb-08665e562abc	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	59e2f555-c052-4340-b069-b86ca6481a1a	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	94e81218-47b1-423e-af83-ad937b3ecb7f	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	fd38072a-6c8f-4680-8b6a-fa034e8ff3f3	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	21439295-4ef1-4f1e-9023-9174ddc42ca5	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	f42959ee-0bc5-470a-9c44-0f7bdad21d75	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	0391be65-5d8e-4239-b35c-5952f8e51f19	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	e6d7b85a-f464-43b1-b03c-0692b0c83193	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	d7ca1e5c-9e82-4f07-9adc-f9ba67663efd	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	eeb598a6-b6cf-4c97-b86f-a6c4002314ba	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	5b867a0c-4118-4d0d-b1e4-8e0f273b7235	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	4283e14d-959c-4f31-b6b8-11128a79b8b1	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	b16f7a4e-b740-4ed8-89ca-4ef8196db0b0	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	33661100-4065-4c77-885e-d8d3a17fcc60	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	428cfefa-72f6-41f7-bf6a-b2b5fa9c6935	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	56895e37-50aa-4202-8d55-d4963073ff17	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	0835d0c2-0c53-4f97-a743-656886b1baf2	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	cc819a9e-14f6-4582-ba70-ff32dcc3f900	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	cb69b678-6abd-48d8-8e29-cf8bc3325fb7	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	515fc782-8b12-4ef7-984a-cfc02fd41967	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	37156072-66c8-4c79-9a3d-bde166652c04	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	e4810a92-fd91-45e0-b84d-8e12eb2cdfea	35	0	2026-03-20 13:27:05.626547+07
c7c2085a-d886-40a3-abc5-5265e4c81472	1db81531-3664-436d-9e4c-62147cd67002	36	0	2026-03-20 13:27:05.626547+07
c7c2085a-d886-40a3-abc5-5265e4c81472	16b879a3-988d-4d68-b92a-ee564339b3be	38	0	2026-03-20 13:27:05.626547+07
c7c2085a-d886-40a3-abc5-5265e4c81472	9f2aed92-80a4-4177-a8f7-77e5068ba41a	20	0	2026-04-07 20:36:08.339327+07
c7c2085a-d886-40a3-abc5-5265e4c81472	bafff7b3-6957-40f8-a569-f5439996444b	40	0	2026-03-20 13:27:05.626547+07
c7c2085a-d886-40a3-abc5-5265e4c81472	97aa5a6b-d279-40b5-989a-7bf38f1e7b5e	30	0	2026-03-20 13:27:05.626547+07
c7c2085a-d886-40a3-abc5-5265e4c81472	5ff930ee-05e5-42b0-b220-996b00153ad3	31	0	2026-03-20 13:27:05.626547+07
c7c2085a-d886-40a3-abc5-5265e4c81472	44c51975-e9d8-49ba-bb98-9bcc86e2ca31	32	0	2026-03-20 13:27:05.626547+07
c7c2085a-d886-40a3-abc5-5265e4c81472	fd0f7d46-ad25-4336-9a2f-cd184c3aad00	34	0	2026-03-20 13:27:05.626547+07
c7c2085a-d886-40a3-abc5-5265e4c81472	5760ce96-0f28-4afe-95dc-81ac6371befc	36	0	2026-03-20 13:27:05.626547+07
c7c2085a-d886-40a3-abc5-5265e4c81472	1f2a9cdd-9b90-43a2-ae8d-523020fbf3c3	37	0	2026-03-20 13:27:05.626547+07
c7c2085a-d886-40a3-abc5-5265e4c81472	f4d2741c-a845-4eff-ba1c-04f065d49783	35	0	2026-03-21 22:07:02.548224+07
c7c2085a-d886-40a3-abc5-5265e4c81472	d1be2cc5-ed0d-430a-94b7-f2702ef395c4	31	0	2026-03-20 23:06:12.562512+07
c7c2085a-d886-40a3-abc5-5265e4c81472	57b8cc0e-bdd5-4a04-a709-bac8dacdb281	30	0	2026-03-20 23:06:12.609605+07
c7c2085a-d886-40a3-abc5-5265e4c81472	57c26a3c-fa6c-4b7d-a70f-f67d1df587aa	28	0	2026-03-21 01:08:06.741116+07
c7c2085a-d886-40a3-abc5-5265e4c81472	f7575fe0-51da-4b50-a6f7-aacb25b7ff2d	19	0	2026-03-21 20:35:58.57228+07
c7c2085a-d886-40a3-abc5-5265e4c81472	1008411d-157f-402e-9e74-b0b043b7b5a5	19	0	2026-03-21 20:35:58.652462+07
c7c2085a-d886-40a3-abc5-5265e4c81472	fc00e43b-feed-481a-b80a-3022d97dc816	5	0	2026-03-21 21:32:07.16212+07
c7c2085a-d886-40a3-abc5-5265e4c81472	7af2d7a6-8f5b-4a88-a4fb-1cc2aa11081d	44	0	2026-04-07 16:54:03.070133+07
c7c2085a-d886-40a3-abc5-5265e4c81472	b3615229-5f37-471a-a2b5-c9cea0f3754c	24	0	2026-04-07 16:54:03.070133+07
c7c2085a-d886-40a3-abc5-5265e4c81472	fb019c8c-bed6-4e77-bc97-dddb78295b5e	20	0	2026-04-07 16:54:03.070133+07
c7c2085a-d886-40a3-abc5-5265e4c81472	c2b27648-5364-40b0-8cbc-bfd56211cc51	34	0	2026-04-07 16:54:03.070133+07
c7c2085a-d886-40a3-abc5-5265e4c81472	57607e9d-c6ff-483a-bba4-3e386f425f9b	38	0	2026-04-07 16:54:03.070133+07
c7c2085a-d886-40a3-abc5-5265e4c81472	ad0342b7-af76-406e-9023-3786cb0db302	30	0	2026-04-07 16:54:03.070133+07
c7c2085a-d886-40a3-abc5-5265e4c81472	c691d67b-373e-4835-b2de-6d65435f02e2	80	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	539fd4ac-5df0-4216-b81e-40029722a8f3	95	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	27dc3d09-22ad-4ead-a2aa-ee1f1fc824e9	90	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	2938ca33-a653-4c27-b343-6a3ce0c36240	58	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	00d57775-6b04-412b-8eca-bed1dd70938e	20	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	a1d6f538-53c2-4b36-b011-bf4dfac08b6e	24	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	632e7ed4-43d2-465e-985e-c82416e8404f	26	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	f1f6f638-0b9c-49c8-9471-fdb7fc628ffb	28	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	e67d1049-837f-482a-8a8f-6dd74fc1b9ab	22	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	eeeea11b-b76c-4d1a-a6c3-d1fd179343f7	30	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	df4f10ba-f683-4c88-b0e5-44949ef7e3a3	26	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	a8d0f99c-4abe-4897-9152-f1c59e7bd768	24	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	1151f958-10d9-4226-8b01-404210185485	20	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	526e1518-a169-4f00-bfc7-48e72c6fbc57	18	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	3f52d263-d117-433e-ad7f-938c09491d8c	42	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	c7433915-bae8-4dd2-a3fa-3c642849d401	48	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	02d6b5a9-4e37-487d-bae7-9c0817f9de37	22	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	d5dcc443-9d1f-4008-ad9f-74de23dfaf51	92	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	a7f9c893-2416-4b69-8226-8d78280271fb	49	0	2026-04-07 20:28:26.139361+07
c7c2085a-d886-40a3-abc5-5265e4c81472	efd9b939-f054-42f1-b9c8-b7bda83f4278	53	0	2026-04-07 20:29:32.132815+07
c7c2085a-d886-40a3-abc5-5265e4c81472	fbe00ade-baf8-43de-802e-5548fd01ed59	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	3c2cc0b1-ea8c-4fad-b20e-9b6a52b51cdf	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	fa293e7d-4b84-4f3a-9e07-d06c2d9b4360	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	43713ea8-6d09-48a4-957b-604b51cbe701	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	edfb149e-2821-4c65-a91d-f95c6429523f	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	df21b452-f53e-4581-b236-caabd125ad3b	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	40124946-1b48-4de7-8f93-f004755dcdb8	26	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	280c76a6-2271-485d-959d-e3ee90737d49	40	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	6440c20a-8135-42b3-90df-5dbe0804b25f	30	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	8a109e82-db20-424f-bd8f-1e46ec11e53b	40	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	0d3b5315-2242-43cd-8e48-2ce422505f37	30	0	2026-03-21 21:33:10.032656+07
c7c2085a-d886-40a3-abc5-5265e4c81472	bfea94f0-7c97-49da-917d-eb78e291c41c	42	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	3902ec14-e45b-4533-8847-a5693c41f0b0	28	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	918f1e9b-9e56-43f4-878d-75d024370260	34	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	41832f0e-bdcb-4548-a9df-3a4cc2447ad5	36	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	c6f118b3-1682-410d-975e-df9dedc475ca	24	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	d85b1699-c7c9-42b5-b160-61c8c038733c	80	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	adac33d9-8686-4350-be32-d06a4b0fc02d	82	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	29dbd43b-e280-43d4-8a57-a596d65080ad	84	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	02fac1e3-b4d8-4518-83d8-60e06a9be604	100	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	8ff148db-3aaa-4d22-9c2f-93b976bcb167	42	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	f6da8989-3f34-4d17-b52a-a401afce0bd0	44	0	2026-04-07 17:54:12.737973+07
c7c2085a-d886-40a3-abc5-5265e4c81472	8ff3716d-9512-4cfc-9710-68b87837f12a	33	0	2026-04-07 20:29:32.151785+07
c7c2085a-d886-40a3-abc5-5265e4c81472	bbbed396-5c36-43c3-b96c-d3cffed837db	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	b74de5c3-4768-46ff-a613-cfa5478bc483	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	d13a077b-f982-43c2-897b-d6ac2f69e757	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	cadcc13e-585f-4462-86c4-37cb7fd87381	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	8374071d-32a7-449b-9a91-91fa2100daa5	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	c530f6d7-1dd2-440d-9d3b-b3e3040a3f86	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	7b7d17d4-bb59-4752-b29d-30b510f4de74	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	8c88c060-6cbf-4f66-a7f3-7987d687b6fb	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	66c554cb-f242-45a8-9e60-595536e16a78	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	6ae0506b-8420-468d-baa0-969b262c4502	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	b4a0f400-1871-4e07-8a51-5028456ac0fc	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	552c93e3-c721-449c-9abf-0f9286c1267f	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	1045468b-6b3b-4d86-ae32-545041de8574	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	cd022e02-8e4a-4e4c-b7a8-21da037f0ca5	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	94202306-fe02-4f1a-94a3-355604eff6c8	20	0	2026-03-20 13:24:17.83932+07
c7c2085a-d886-40a3-abc5-5265e4c81472	0aa6587e-0b17-45e0-b094-8c74ab215f38	20	0	2026-03-20 13:24:17.83932+07
\.


--
-- Data for Name: likes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.likes (user_id, product_id, created_at) FROM stdin;
38c710b0-d95b-4ccd-8ff1-3f38bddfd99e	cb567ca4-8841-49d0-aae4-0dbcc3616a2e	2026-04-04 23:20:51.068945+07
38c710b0-d95b-4ccd-8ff1-3f38bddfd99e	91683c3b-b743-45b1-af6e-d99d5420c5ce	2026-04-04 23:42:48.438704+07
38c710b0-d95b-4ccd-8ff1-3f38bddfd99e	de2a6f71-9bd0-4739-871a-4884f0e89216	2026-04-05 08:48:27.851128+07
\.


--
-- Data for Name: messages; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.messages (msg_id, content, created_at, is_read, conv_id, sender_id) FROM stdin;
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.notifications (noti_id, noti_content, created_at, noti_is_read, reference_id, noti_title, noti_type, u_id) FROM stdin;
\.


--
-- Data for Name: order_detail; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.order_detail (order_id, variant_id, quantity, unit_price) FROM stdin;
e8feb6b6-a525-47a5-ac69-5090b955b5de	7018ac18-bdfb-4df4-a4ea-e076818f27dd	1	150000.00
e8feb6b6-a525-47a5-ac69-5090b955b5de	cccec0f6-df4e-4bcc-80b7-122777fdfb85	1	150000.00
e8feb6b6-a525-47a5-ac69-5090b955b5de	a8c90e63-286d-4c06-85fe-5fddc9caf1fa	1	50000.00
8fbc301d-4e80-4852-a4ae-a06207fcd3b8	7018ac18-bdfb-4df4-a4ea-e076818f27dd	1	150000.00
8fbc301d-4e80-4852-a4ae-a06207fcd3b8	cccec0f6-df4e-4bcc-80b7-122777fdfb85	1	150000.00
8fbc301d-4e80-4852-a4ae-a06207fcd3b8	a8c90e63-286d-4c06-85fe-5fddc9caf1fa	1	50000.00
08ea4d66-0356-4b23-ae3c-dcf6cd0642cd	7018ac18-bdfb-4df4-a4ea-e076818f27dd	1	150000.00
08ea4d66-0356-4b23-ae3c-dcf6cd0642cd	cccec0f6-df4e-4bcc-80b7-122777fdfb85	1	150000.00
08ea4d66-0356-4b23-ae3c-dcf6cd0642cd	a8c90e63-286d-4c06-85fe-5fddc9caf1fa	1	50000.00
6f9d2ad1-c5ba-4dac-93cc-1315e663391b	7018ac18-bdfb-4df4-a4ea-e076818f27dd	1	150000.00
6f9d2ad1-c5ba-4dac-93cc-1315e663391b	cccec0f6-df4e-4bcc-80b7-122777fdfb85	1	150000.00
6f9d2ad1-c5ba-4dac-93cc-1315e663391b	a8c90e63-286d-4c06-85fe-5fddc9caf1fa	1	50000.00
7a9d362a-3dae-4565-86f6-f533b50705ae	7018ac18-bdfb-4df4-a4ea-e076818f27dd	1	150000.00
7a9d362a-3dae-4565-86f6-f533b50705ae	cccec0f6-df4e-4bcc-80b7-122777fdfb85	1	150000.00
7a9d362a-3dae-4565-86f6-f533b50705ae	a8c90e63-286d-4c06-85fe-5fddc9caf1fa	1	50000.00
6fb05d42-83e7-4930-b9c5-492c61a16a37	ba08ee43-be8d-4766-869a-fa5ac15e048c	1	150000.00
6fb05d42-83e7-4930-b9c5-492c61a16a37	c90ecad0-2ec4-42a3-b09d-27a58da7e91d	1	150000.00
9a646e09-f908-4401-b3cc-af1bb0627fb6	ba08ee43-be8d-4766-869a-fa5ac15e048c	1	150000.00
9a646e09-f908-4401-b3cc-af1bb0627fb6	c90ecad0-2ec4-42a3-b09d-27a58da7e91d	1	150000.00
330c554f-8cf8-4f89-b885-3f0fa0d6501d	ba08ee43-be8d-4766-869a-fa5ac15e048c	1	150000.00
330c554f-8cf8-4f89-b885-3f0fa0d6501d	c90ecad0-2ec4-42a3-b09d-27a58da7e91d	1	150000.00
0baf47c1-ef27-4559-b687-fa17bf6a6000	ba08ee43-be8d-4766-869a-fa5ac15e048c	1	150000.00
0baf47c1-ef27-4559-b687-fa17bf6a6000	c90ecad0-2ec4-42a3-b09d-27a58da7e91d	1	150000.00
d5b85cc5-1043-43f7-aa35-c996edf00884	7c89bd5f-b7af-4feb-899a-6ac9730c1649	1	150000.00
d5b85cc5-1043-43f7-aa35-c996edf00884	f7575fe0-51da-4b50-a6f7-aacb25b7ff2d	1	150000.00
d5b85cc5-1043-43f7-aa35-c996edf00884	1008411d-157f-402e-9e74-b0b043b7b5a5	1	150000.00
5ed8b04f-8e0e-4b4f-a809-7c508c74dd2d	7c89bd5f-b7af-4feb-899a-6ac9730c1649	1	150000.00
5ed8b04f-8e0e-4b4f-a809-7c508c74dd2d	f7575fe0-51da-4b50-a6f7-aacb25b7ff2d	1	150000.00
5ed8b04f-8e0e-4b4f-a809-7c508c74dd2d	1008411d-157f-402e-9e74-b0b043b7b5a5	1	150000.00
c898763c-b388-4715-b006-cea3b66f8573	7c89bd5f-b7af-4feb-899a-6ac9730c1649	1	150000.00
c898763c-b388-4715-b006-cea3b66f8573	f7575fe0-51da-4b50-a6f7-aacb25b7ff2d	1	150000.00
c898763c-b388-4715-b006-cea3b66f8573	1008411d-157f-402e-9e74-b0b043b7b5a5	1	150000.00
b7d2b62b-1f08-4ae1-a4b6-2d224947d35f	7c89bd5f-b7af-4feb-899a-6ac9730c1649	1	150000.00
b7d2b62b-1f08-4ae1-a4b6-2d224947d35f	f7575fe0-51da-4b50-a6f7-aacb25b7ff2d	1	150000.00
b7d2b62b-1f08-4ae1-a4b6-2d224947d35f	1008411d-157f-402e-9e74-b0b043b7b5a5	1	150000.00
7a079390-5b7f-4b4c-a086-d7dccee5d2b0	7018ac18-bdfb-4df4-a4ea-e076818f27dd	1	150000.00
7a079390-5b7f-4b4c-a086-d7dccee5d2b0	ba08ee43-be8d-4766-869a-fa5ac15e048c	1	150000.00
1e1adc75-8135-4ed7-ae72-a6d14f329225	7018ac18-bdfb-4df4-a4ea-e076818f27dd	1	150000.00
1e1adc75-8135-4ed7-ae72-a6d14f329225	ba08ee43-be8d-4766-869a-fa5ac15e048c	1	150000.00
47237f38-5292-487c-b6c3-87ad155b957c	7018ac18-bdfb-4df4-a4ea-e076818f27dd	1	150000.00
47237f38-5292-487c-b6c3-87ad155b957c	ba08ee43-be8d-4766-869a-fa5ac15e048c	1	150000.00
e55a9226-d849-4632-a92a-c0a84bfaf5bd	f7575fe0-51da-4b50-a6f7-aacb25b7ff2d	1	150000.00
e55a9226-d849-4632-a92a-c0a84bfaf5bd	fbe00ade-baf8-43de-802e-5548fd01ed59	1	150000.00
18910585-379a-4365-a3c1-6781016994a1	f7575fe0-51da-4b50-a6f7-aacb25b7ff2d	1	150000.00
18910585-379a-4365-a3c1-6781016994a1	fbe00ade-baf8-43de-802e-5548fd01ed59	1	150000.00
49871388-a744-438f-98f2-44465f02f265	f7575fe0-51da-4b50-a6f7-aacb25b7ff2d	1	150000.00
49871388-a744-438f-98f2-44465f02f265	fbe00ade-baf8-43de-802e-5548fd01ed59	1	150000.00
ccd2eb5d-3c8f-4371-971a-78935e673c0f	7018ac18-bdfb-4df4-a4ea-e076818f27dd	1	150000.00
ccd2eb5d-3c8f-4371-971a-78935e673c0f	1008411d-157f-402e-9e74-b0b043b7b5a5	1	150000.00
a4ef9ebe-7050-4d01-8bd0-55e583db37a3	7018ac18-bdfb-4df4-a4ea-e076818f27dd	1	150000.00
a4ef9ebe-7050-4d01-8bd0-55e583db37a3	1008411d-157f-402e-9e74-b0b043b7b5a5	1	150000.00
395e43db-c5c0-4cc0-89cc-95a8b9dbd061	7018ac18-bdfb-4df4-a4ea-e076818f27dd	1	150000.00
395e43db-c5c0-4cc0-89cc-95a8b9dbd061	1008411d-157f-402e-9e74-b0b043b7b5a5	1	150000.00
6f3b8e44-74b6-46dc-8bb5-4031d1f52ac5	d1be2cc5-ed0d-430a-94b7-f2702ef395c4	1	319000.00
6f3b8e44-74b6-46dc-8bb5-4031d1f52ac5	57b8cc0e-bdd5-4a04-a709-bac8dacdb281	3	329000.00
bd989f12-6a80-4cba-bf9b-5fd1d1ab5593	f7575fe0-51da-4b50-a6f7-aacb25b7ff2d	1	0.00
bd989f12-6a80-4cba-bf9b-5fd1d1ab5593	20417896-938a-4e77-9539-599a15cf60f5	1	0.00
bd989f12-6a80-4cba-bf9b-5fd1d1ab5593	f4d2741c-a845-4eff-ba1c-04f065d49783	2	0.00
bd989f12-6a80-4cba-bf9b-5fd1d1ab5593	1008411d-157f-402e-9e74-b0b043b7b5a5	1	0.00
df4e5910-7df2-43a7-a6b6-7ced883d9eec	f4d2741c-a845-4eff-ba1c-04f065d49783	1	380000.00
df4e5910-7df2-43a7-a6b6-7ced883d9eec	b589a919-9bd9-4a6b-aa66-8d208a08cd60	1	0.00
31d75f0e-a2ed-416b-bf33-d625c952f67a	ee380d79-fc13-4109-80a5-065d5b12572f	1	389000.00
26cd4e79-4a64-4fbc-b5e0-39f238b8c512	b589a919-9bd9-4a6b-aa66-8d208a08cd60	1	99736.58
f6a17bc8-fead-4598-8474-5f664c10abef	78ead939-5e52-4cda-909b-a86b8ac5bc82	1	339000.00
8cb6b4c6-62fe-459d-8e35-0631743a5aeb	78ead939-5e52-4cda-909b-a86b8ac5bc82	1	339000.00
01dfa25d-9361-451f-b25b-c935f5781b77	f137e14b-32d3-4d40-acbc-c75ae284bd1e	1	1210000.00
14943a66-55f4-4e42-b610-fb6d7e68bfe0	d3355036-48a0-4303-a20d-389537296c99	2	760000.00
2f36e17e-eb5e-496d-8b24-15fa5caea56d	48643376-ef82-4387-b658-02af91413814	2	390000.00
2f36e17e-eb5e-496d-8b24-15fa5caea56d	c41e88c2-23ba-4b9d-8377-037163bb120c	2	340000.00
822d8446-2f42-440d-8d97-67330f8d86f8	0ec961f0-84f8-43c4-b5e0-16ec0a429f47	2	210000.00
6e94e858-4f12-498c-878b-c3703068250e	0ec961f0-84f8-43c4-b5e0-16ec0a429f47	1	210000.00
822d8446-2f42-440d-8d97-67330f8d86f8	65381df2-adca-4db6-a8ff-4bcbd2d51ad5	2	1450000.00
6e94e858-4f12-498c-878b-c3703068250e	65381df2-adca-4db6-a8ff-4bcbd2d51ad5	1	1450000.00
822d8446-2f42-440d-8d97-67330f8d86f8	85e56dc3-79f1-43a9-96e6-4852c3f8394b	1	1620000.00
3a536dd1-aeba-42e6-b456-90d95e8cb73e	f17ac642-42c7-4337-90f7-706889e2f736	2	1690000.00
5df67650-bf47-412d-9066-2d214138926c	f17ac642-42c7-4337-90f7-706889e2f736	1	1690000.00
bbbb9a2d-bad5-4472-87c7-0ced6edaa9d7	eec953c6-9c71-46c7-9c18-64d3ce655208	2	230000.00
03cbdc26-6561-4d61-acf4-da18297f4eef	eec953c6-9c71-46c7-9c18-64d3ce655208	2	230000.00
01dfa25d-9361-451f-b25b-c935f5781b77	d078b33b-61ea-4816-9568-c2cb6715cd2c	2	185000.00
137226a7-2277-46ed-9301-58898d22ae97	d078b33b-61ea-4816-9568-c2cb6715cd2c	1	185000.00
bbbb9a2d-bad5-4472-87c7-0ced6edaa9d7	8d9f2847-f47b-4c27-8d7d-ee37275f39d0	2	1920000.00
03cbdc26-6561-4d61-acf4-da18297f4eef	8d9f2847-f47b-4c27-8d7d-ee37275f39d0	1	1920000.00
6e94e858-4f12-498c-878b-c3703068250e	3627d773-cd0e-4991-a25d-29781e39054f	2	740000.00
bbbb9a2d-bad5-4472-87c7-0ced6edaa9d7	9a0711ff-f624-4305-8b4a-29bf01141f37	1	1780000.00
03cbdc26-6561-4d61-acf4-da18297f4eef	9a0711ff-f624-4305-8b4a-29bf01141f37	2	1780000.00
5df67650-bf47-412d-9066-2d214138926c	02313e63-8ed6-416b-bc05-914dd682be23	2	1320000.00
137226a7-2277-46ed-9301-58898d22ae97	60ace33c-fe3f-4a36-b9c1-7e88bf31346d	1	1290000.00
14943a66-55f4-4e42-b610-fb6d7e68bfe0	e5501501-1929-47da-b321-c4c88c132fa0	2	360000.00
2f36e17e-eb5e-496d-8b24-15fa5caea56d	e5501501-1929-47da-b321-c4c88c132fa0	2	360000.00
3a536dd1-aeba-42e6-b456-90d95e8cb73e	3b1bbd8f-9cca-4c0d-86d5-b295aee2d382	3	280000.00
5df67650-bf47-412d-9066-2d214138926c	3b1bbd8f-9cca-4c0d-86d5-b295aee2d382	2	280000.00
137226a7-2277-46ed-9301-58898d22ae97	25f48e46-0503-4f4f-b1cb-01a9a004f477	1	2860000.00
14943a66-55f4-4e42-b610-fb6d7e68bfe0	c8a32e65-ebad-4ca1-91e3-2f60e966de26	1	790000.00
3a536dd1-aeba-42e6-b456-90d95e8cb73e	94eae60f-6514-4389-981d-bb760926b5d0	1	1790000.00
01dfa25d-9361-451f-b25b-c935f5781b77	7731ec9c-b10e-42b6-9811-5b545e4ed917	2	1020000.00
a649e82d-e2f0-4d6b-a54b-9ceb5a59c01f	27dc3d09-22ad-4ead-a2aa-ee1f1fc824e9	2	280000.00
a649e82d-e2f0-4d6b-a54b-9ceb5a59c01f	a1d6f538-53c2-4b36-b011-bf4dfac08b6e	1	1790000.00
a649e82d-e2f0-4d6b-a54b-9ceb5a59c01f	f1f6f638-0b9c-49c8-9471-fdb7fc628ffb	1	1690000.00
6e21daf5-d9e7-4d7c-af36-253979181990	27dc3d09-22ad-4ead-a2aa-ee1f1fc824e9	1	280000.00
6e21daf5-d9e7-4d7c-af36-253979181990	02313e63-8ed6-416b-bc05-914dd682be23	2	1320000.00
6e21daf5-d9e7-4d7c-af36-253979181990	f1f6f638-0b9c-49c8-9471-fdb7fc628ffb	1	1690000.00
d66f6b82-627c-4336-9aa7-0c591725b961	539fd4ac-5df0-4216-b81e-40029722a8f3	2	210000.00
d66f6b82-627c-4336-9aa7-0c591725b961	632e7ed4-43d2-465e-985e-c82416e8404f	1	1620000.00
d66f6b82-627c-4336-9aa7-0c591725b961	65381df2-adca-4db6-a8ff-4bcbd2d51ad5	1	1450000.00
60553154-be98-448a-af11-a8bee3bf0a14	d078b33b-61ea-4816-9568-c2cb6715cd2c	1	185000.00
60553154-be98-448a-af11-a8bee3bf0a14	7af2d7a6-8f5b-4a88-a4fb-1cc2aa11081d	1	740000.00
60553154-be98-448a-af11-a8bee3bf0a14	65381df2-adca-4db6-a8ff-4bcbd2d51ad5	1	1450000.00
b3faffe0-3608-4655-b2d3-2371f5f065cb	d5dcc443-9d1f-4008-ad9f-74de23dfaf51	2	230000.00
b3faffe0-3608-4655-b2d3-2371f5f065cb	df4f10ba-f683-4c88-b0e5-44949ef7e3a3	1	1780000.00
b3faffe0-3608-4655-b2d3-2371f5f065cb	eeeea11b-b76c-4d1a-a6c3-d1fd179343f7	1	1920000.00
76c24c1c-54c6-4bcb-9a35-bd2057b112cd	d078b33b-61ea-4816-9568-c2cb6715cd2c	1	185000.00
76c24c1c-54c6-4bcb-9a35-bd2057b112cd	df4f10ba-f683-4c88-b0e5-44949ef7e3a3	1	1780000.00
76c24c1c-54c6-4bcb-9a35-bd2057b112cd	eeeea11b-b76c-4d1a-a6c3-d1fd179343f7	1	1920000.00
3f08b484-b185-4c87-8a92-f12271ae54d9	2938ca33-a653-4c27-b343-6a3ce0c36240	2	360000.00
3f08b484-b185-4c87-8a92-f12271ae54d9	3f52d263-d117-433e-ad7f-938c09491d8c	1	790000.00
3f08b484-b185-4c87-8a92-f12271ae54d9	c7433915-bae8-4dd2-a3fa-3c642849d401	1	760000.00
8f48b3d7-b211-47d7-80fd-cbcf08dd0e84	c691d67b-373e-4835-b2de-6d65435f02e2	1	250000.00
8f48b3d7-b211-47d7-80fd-cbcf08dd0e84	3f52d263-d117-433e-ad7f-938c09491d8c	1	790000.00
8f48b3d7-b211-47d7-80fd-cbcf08dd0e84	c7433915-bae8-4dd2-a3fa-3c642849d401	1	760000.00
87891051-a581-40c8-9484-1e1c09c15a99	d078b33b-61ea-4816-9568-c2cb6715cd2c	2	185000.00
87891051-a581-40c8-9484-1e1c09c15a99	c2b27648-5364-40b0-8cbc-bfd56211cc51	1	1210000.00
87891051-a581-40c8-9484-1e1c09c15a99	57607e9d-c6ff-483a-bba4-3e386f425f9b	1	1020000.00
52e74cc7-bbe3-40f8-9fad-04a91efcf106	d078b33b-61ea-4816-9568-c2cb6715cd2c	1	185000.00
52e74cc7-bbe3-40f8-9fad-04a91efcf106	25f48e46-0503-4f4f-b1cb-01a9a004f477	1	2860000.00
52e74cc7-bbe3-40f8-9fad-04a91efcf106	ad0342b7-af76-406e-9023-3786cb0db302	1	1290000.00
624755ad-7da5-4a63-9864-103684b66c83	a7f9c893-2416-4b69-8226-8d78280271fb	1	390000.00
624755ad-7da5-4a63-9864-103684b66c83	a8d0f99c-4abe-4897-9152-f1c59e7bd768	1	1470000.00
624755ad-7da5-4a63-9864-103684b66c83	e67d1049-837f-482a-8a8f-6dd74fc1b9ab	1	1560000.00
ec3a2632-a620-4f97-a9c1-2ccf067d764a	efd9b939-f054-42f1-b9c8-b7bda83f4278	2	340000.00
ec3a2632-a620-4f97-a9c1-2ccf067d764a	526e1518-a169-4f00-bfc7-48e72c6fbc57	1	1510000.00
ec3a2632-a620-4f97-a9c1-2ccf067d764a	00d57775-6b04-412b-8eca-bed1dd70938e	1	1540000.00
0cb09a88-4f36-4903-abe8-87bd3d38edff	27dc3d09-22ad-4ead-a2aa-ee1f1fc824e9	2	280000.00
0cb09a88-4f36-4903-abe8-87bd3d38edff	02313e63-8ed6-416b-bc05-914dd682be23	1	1320000.00
0cb09a88-4f36-4903-abe8-87bd3d38edff	f1f6f638-0b9c-49c8-9471-fdb7fc628ffb	1	1690000.00
497f4c70-846c-4506-b671-9ccde54774bc	539fd4ac-5df0-4216-b81e-40029722a8f3	2	210000.00
497f4c70-846c-4506-b671-9ccde54774bc	632e7ed4-43d2-465e-985e-c82416e8404f	1	1620000.00
497f4c70-846c-4506-b671-9ccde54774bc	65381df2-adca-4db6-a8ff-4bcbd2d51ad5	1	1450000.00
31c33215-34d4-44ee-8d07-f62e61f4841b	adac33d9-8686-4350-be32-d06a4b0fc02d	1	225000.00
31c33215-34d4-44ee-8d07-f62e61f4841b	6440c20a-8135-42b3-90df-5dbe0804b25f	1	1580000.00
31c33215-34d4-44ee-8d07-f62e61f4841b	8ff3716d-9512-4cfc-9710-68b87837f12a	1	1540000.00
a877af92-fc67-4639-83c8-2907ac2418a5	adac33d9-8686-4350-be32-d06a4b0fc02d	2	225000.00
a877af92-fc67-4639-83c8-2907ac2418a5	40124946-1b48-4de7-8f93-f004755dcdb8	1	1600000.00
a877af92-fc67-4639-83c8-2907ac2418a5	3902ec14-e45b-4533-8847-a5693c41f0b0	1	1440000.00
9933bc81-eb29-4755-acab-e1d803122572	d85b1699-c7c9-42b5-b160-61c8c038733c	2	225000.00
9933bc81-eb29-4755-acab-e1d803122572	41832f0e-bdcb-4548-a9df-3a4cc2447ad5	1	1340000.00
9933bc81-eb29-4755-acab-e1d803122572	280c76a6-2271-485d-959d-e3ee90737d49	1	1330000.00
0c11f4f9-3216-48a4-b303-24d927e7ad52	d85b1699-c7c9-42b5-b160-61c8c038733c	1	225000.00
0c11f4f9-3216-48a4-b303-24d927e7ad52	918f1e9b-9e56-43f4-878d-75d024370260	1	1350000.00
0c11f4f9-3216-48a4-b303-24d927e7ad52	280c76a6-2271-485d-959d-e3ee90737d49	1	1330000.00
45e2d96a-ce9b-42e7-a72d-b73d697934c6	29dbd43b-e280-43d4-8a57-a596d65080ad	2	225000.00
45e2d96a-ce9b-42e7-a72d-b73d697934c6	8a109e82-db20-424f-bd8f-1e46ec11e53b	1	1290000.00
45e2d96a-ce9b-42e7-a72d-b73d697934c6	bfea94f0-7c97-49da-917d-eb78e291c41c	1	1290000.00
de8ed7a8-6b2b-4bcf-a191-feddf0324bf0	29dbd43b-e280-43d4-8a57-a596d65080ad	1	225000.00
de8ed7a8-6b2b-4bcf-a191-feddf0324bf0	c6f118b3-1682-410d-975e-df9dedc475ca	1	1300000.00
de8ed7a8-6b2b-4bcf-a191-feddf0324bf0	bfea94f0-7c97-49da-917d-eb78e291c41c	1	1290000.00
83a72112-e83a-4fd0-913c-83b0ba6f15d2	02d6b5a9-4e37-487d-bae7-9c0817f9de37	1	1360000.00
83a72112-e83a-4fd0-913c-83b0ba6f15d2	3f52d263-d117-433e-ad7f-938c09491d8c	1	790000.00
83a72112-e83a-4fd0-913c-83b0ba6f15d2	c7433915-bae8-4dd2-a3fa-3c642849d401	1	760000.00
de589022-31f5-48e7-a294-73fee17632f6	d5dcc443-9d1f-4008-ad9f-74de23dfaf51	2	230000.00
de589022-31f5-48e7-a294-73fee17632f6	df4f10ba-f683-4c88-b0e5-44949ef7e3a3	1	1780000.00
de589022-31f5-48e7-a294-73fee17632f6	eeeea11b-b76c-4d1a-a6c3-d1fd179343f7	1	1920000.00
dd3d3934-ea41-48a8-bad7-91913371ad80	a7f9c893-2416-4b69-8226-8d78280271fb	1	390000.00
dd3d3934-ea41-48a8-bad7-91913371ad80	a8d0f99c-4abe-4897-9152-f1c59e7bd768	1	1470000.00
dd3d3934-ea41-48a8-bad7-91913371ad80	e67d1049-837f-482a-8a8f-6dd74fc1b9ab	1	1560000.00
1fbfa2a5-429e-4831-81eb-db1d476b8fc8	efd9b939-f054-42f1-b9c8-b7bda83f4278	2	340000.00
1fbfa2a5-429e-4831-81eb-db1d476b8fc8	526e1518-a169-4f00-bfc7-48e72c6fbc57	1	1510000.00
1fbfa2a5-429e-4831-81eb-db1d476b8fc8	00d57775-6b04-412b-8eca-bed1dd70938e	1	1540000.00
17c6f8a1-7ff2-475a-836c-0a099cf8c7f6	3b1bbd8f-9cca-4c0d-86d5-b295aee2d382	1	280000.00
17c6f8a1-7ff2-475a-836c-0a099cf8c7f6	a7f9c893-2416-4b69-8226-8d78280271fb	1	390000.00
17c6f8a1-7ff2-475a-836c-0a099cf8c7f6	eec953c6-9c71-46c7-9c18-64d3ce655208	1	230000.00
fc84ba4d-3be3-4892-973d-bc801c27102e	efd9b939-f054-42f1-b9c8-b7bda83f4278	1	340000.00
fc84ba4d-3be3-4892-973d-bc801c27102e	8ff3716d-9512-4cfc-9710-68b87837f12a	1	1540000.00
\.


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.orders (order_id, order_date, status, total_amount, payment_method_id, user_id, note, shipping_fee, shipping_address, shipping_name, shipping_phone, discount_amount, voucher_code, updated_at) FROM stdin;
e8feb6b6-a525-47a5-ac69-5090b955b5de	2026-03-16 02:58:46.844072	DELIVERED	350000.00	3d9f35d7-c4a7-46c5-b67d-1fefe09e2c16	ee057613-3358-4a02-92b6-ba0a32e996e6	\N	0.00	\N	\N	\N	\N	\N	\N
8fbc301d-4e80-4852-a4ae-a06207fcd3b8	2026-03-15 02:58:46.844072	DELIVERED	350000.00	3d9f35d7-c4a7-46c5-b67d-1fefe09e2c16	ee057613-3358-4a02-92b6-ba0a32e996e6	\N	0.00	\N	\N	\N	\N	\N	\N
08ea4d66-0356-4b23-ae3c-dcf6cd0642cd	2026-03-14 02:58:46.844072	DELIVERED	350000.00	3d9f35d7-c4a7-46c5-b67d-1fefe09e2c16	ee057613-3358-4a02-92b6-ba0a32e996e6	\N	0.00	\N	\N	\N	\N	\N	\N
6f9d2ad1-c5ba-4dac-93cc-1315e663391b	2026-03-13 02:58:46.844072	DELIVERED	350000.00	3d9f35d7-c4a7-46c5-b67d-1fefe09e2c16	ee057613-3358-4a02-92b6-ba0a32e996e6	\N	0.00	\N	\N	\N	\N	\N	\N
7a9d362a-3dae-4565-86f6-f533b50705ae	2026-03-12 02:58:46.844072	DELIVERED	350000.00	3d9f35d7-c4a7-46c5-b67d-1fefe09e2c16	ee057613-3358-4a02-92b6-ba0a32e996e6	\N	0.00	\N	\N	\N	\N	\N	\N
6fb05d42-83e7-4930-b9c5-492c61a16a37	2026-03-11 02:58:46.844072	PAID	300000.00	3d9f35d7-c4a7-46c5-b67d-1fefe09e2c16	40615aac-c494-48af-b768-c81d727e9947	\N	0.00	\N	\N	\N	\N	\N	\N
9a646e09-f908-4401-b3cc-af1bb0627fb6	2026-03-10 02:58:46.844072	PAID	300000.00	3d9f35d7-c4a7-46c5-b67d-1fefe09e2c16	40615aac-c494-48af-b768-c81d727e9947	\N	0.00	\N	\N	\N	\N	\N	\N
330c554f-8cf8-4f89-b885-3f0fa0d6501d	2026-03-09 02:58:46.844072	PAID	300000.00	3d9f35d7-c4a7-46c5-b67d-1fefe09e2c16	40615aac-c494-48af-b768-c81d727e9947	\N	0.00	\N	\N	\N	\N	\N	\N
0baf47c1-ef27-4559-b687-fa17bf6a6000	2026-03-08 02:58:46.844072	PAID	300000.00	3d9f35d7-c4a7-46c5-b67d-1fefe09e2c16	40615aac-c494-48af-b768-c81d727e9947	\N	0.00	\N	\N	\N	\N	\N	\N
d5b85cc5-1043-43f7-aa35-c996edf00884	2026-03-06 02:58:46.844072	DELIVERED	450000.00	3d9f35d7-c4a7-46c5-b67d-1fefe09e2c16	5a3ffc44-5fd4-4558-a456-18a87ca3b49d	\N	0.00	\N	\N	\N	\N	\N	\N
5ed8b04f-8e0e-4b4f-a809-7c508c74dd2d	2026-03-05 02:58:46.844072	DELIVERED	450000.00	3d9f35d7-c4a7-46c5-b67d-1fefe09e2c16	5a3ffc44-5fd4-4558-a456-18a87ca3b49d	\N	0.00	\N	\N	\N	\N	\N	\N
c898763c-b388-4715-b006-cea3b66f8573	2026-03-04 02:58:46.844072	DELIVERED	450000.00	3d9f35d7-c4a7-46c5-b67d-1fefe09e2c16	5a3ffc44-5fd4-4558-a456-18a87ca3b49d	\N	0.00	\N	\N	\N	\N	\N	\N
b7d2b62b-1f08-4ae1-a4b6-2d224947d35f	2026-03-03 02:58:46.844072	DELIVERED	450000.00	3d9f35d7-c4a7-46c5-b67d-1fefe09e2c16	5a3ffc44-5fd4-4558-a456-18a87ca3b49d	\N	0.00	\N	\N	\N	\N	\N	\N
7a079390-5b7f-4b4c-a086-d7dccee5d2b0	2026-03-01 02:58:46.844072	SHIPPED	300000.00	3d9f35d7-c4a7-46c5-b67d-1fefe09e2c16	ee057613-3358-4a02-92b6-ba0a32e996e6	\N	0.00	\N	\N	\N	\N	\N	\N
1e1adc75-8135-4ed7-ae72-a6d14f329225	2026-02-28 02:58:46.844072	SHIPPED	300000.00	3d9f35d7-c4a7-46c5-b67d-1fefe09e2c16	ee057613-3358-4a02-92b6-ba0a32e996e6	\N	0.00	\N	\N	\N	\N	\N	\N
47237f38-5292-487c-b6c3-87ad155b957c	2026-02-27 02:58:46.844072	SHIPPED	300000.00	3d9f35d7-c4a7-46c5-b67d-1fefe09e2c16	ee057613-3358-4a02-92b6-ba0a32e996e6	\N	0.00	\N	\N	\N	\N	\N	\N
ccd2eb5d-3c8f-4371-971a-78935e673c0f	2026-02-19 02:58:46.844072	CANCELLED	300000.00	3d9f35d7-c4a7-46c5-b67d-1fefe09e2c16	5a3ffc44-5fd4-4558-a456-18a87ca3b49d	\N	0.00	\N	\N	\N	\N	\N	\N
a4ef9ebe-7050-4d01-8bd0-55e583db37a3	2026-02-18 02:58:46.844072	CANCELLED	300000.00	3d9f35d7-c4a7-46c5-b67d-1fefe09e2c16	5a3ffc44-5fd4-4558-a456-18a87ca3b49d	\N	0.00	\N	\N	\N	\N	\N	\N
395e43db-c5c0-4cc0-89cc-95a8b9dbd061	2026-02-17 02:58:46.844072	CANCELLED	300000.00	3d9f35d7-c4a7-46c5-b67d-1fefe09e2c16	5a3ffc44-5fd4-4558-a456-18a87ca3b49d	\N	0.00	\N	\N	\N	\N	\N	\N
e55a9226-d849-4632-a92a-c0a84bfaf5bd	2026-02-24 02:58:46.844072	SHIPPED	300000.00	3d9f35d7-c4a7-46c5-b67d-1fefe09e2c16	40615aac-c494-48af-b768-c81d727e9947	\N	0.00	\N	\N	\N	\N	\N	\N
18910585-379a-4365-a3c1-6781016994a1	2026-02-23 02:58:46.844072	SHIPPED	300000.00	3d9f35d7-c4a7-46c5-b67d-1fefe09e2c16	40615aac-c494-48af-b768-c81d727e9947	\N	0.00	\N	\N	\N	\N	\N	\N
49871388-a744-438f-98f2-44465f02f265	2026-02-22 02:58:46.844072	SHIPPED	300000.00	3d9f35d7-c4a7-46c5-b67d-1fefe09e2c16	40615aac-c494-48af-b768-c81d727e9947	\N	0.00	\N	\N	\N	\N	\N	\N
6f3b8e44-74b6-46dc-8bb5-4031d1f52ac5	2026-03-20 16:06:12.503078	SHIPPED	1306000.00	3d9f35d7-c4a7-46c5-b67d-1fefe09e2c16	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e	\N	0.00	222, 1, 1, hcm	hau05_ruan User	0969513657	\N	\N	\N
bd989f12-6a80-4cba-bf9b-5fd1d1ab5593	2026-03-21 13:35:58.532659	DELIVERED	0.00	3d9f35d7-c4a7-46c5-b67d-1fefe09e2c16	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e	\N	0.00	3/2, Tân An, Ninh Kiều, Can Tho	Nguyễn Hoàng Hào	0969513657	0.00	\N	\N
df4e5910-7df2-43a7-a6b6-7ced883d9eec	2026-03-21 15:07:02.497259	PENDING	380000.00	3d9f35d7-c4a7-46c5-b67d-1fefe09e2c16	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e	\N	0.00	3/2, Hưng Lợi, Ninh Kiều, Can Tho	Nguyễn Hoàng Hào	0969513657	0.00	\N	\N
31d75f0e-a2ed-416b-bf33-d625c952f67a	2026-03-21 15:20:16.191298	PENDING	389000.00	3d9f35d7-c4a7-46c5-b67d-1fefe09e2c16	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e	\N	0.00	q, q, q, An Giang	Nguyễn Hoàng Hào	0969513657	0.00	\N	\N
26cd4e79-4a64-4fbc-b5e0-39f238b8c512	2026-03-21 15:21:03.448563	PENDING	99736.58	3d9f35d7-c4a7-46c5-b67d-1fefe09e2c16	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e	\N	0.00	2, 2, 2, Dien Bien	Nguyễn Hoàng Hào	0969513657	0.00	\N	\N
f6a17bc8-fead-4598-8474-5f664c10abef	2026-03-22 07:41:54.539316	PENDING_PAYMENT	339000.00	94dfa544-0751-4e18-a2df-646b68012a3a	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e	\N	0.00	ư, ư, ư, Dak Nong	Nguyễn Hoàng Hào	0969513657	0.00	\N	\N
8cb6b4c6-62fe-459d-8e35-0631743a5aeb	2026-03-22 07:42:10.654308	PENDING	339000.00	3d9f35d7-c4a7-46c5-b67d-1fefe09e2c16	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e	\N	0.00	ư, ư, ư, Dak Nong	Nguyễn Hoàng Hào	0969513657	0.00	\N	\N
3a536dd1-aeba-42e6-b456-90d95e8cb73e	2026-04-06 16:45:36.338604	COMPLETED	6040000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-best-seller-2026-01	30000.00	123 Anime Street, Ho Chi Minh City	user2	0900000004	\N	\N	\N
bbbb9a2d-bad5-4472-87c7-0ced6edaa9d7	2026-04-05 16:45:36.338604	COMPLETED	6110000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-best-seller-2026-02	30000.00	123 Anime Street, Ho Chi Minh City	user2	0900000004	\N	\N	\N
822d8446-2f42-440d-8d97-67330f8d86f8	2026-04-04 16:45:36.338604	DELIVERED	4970000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-best-seller-2026-03	30000.00	123 Anime Street, Ho Chi Minh City	user2	0900000004	\N	\N	\N
14943a66-55f4-4e42-b610-fb6d7e68bfe0	2026-04-03 16:45:36.338604	PAID	3060000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-best-seller-2026-04	30000.00	123 Anime Street, Ho Chi Minh City	user2	0900000004	\N	\N	\N
01dfa25d-9361-451f-b25b-c935f5781b77	2026-04-02 16:45:36.338604	SHIPPED	3650000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-best-seller-2026-05	30000.00	123 Anime Street, Ho Chi Minh City	user2	0900000004	\N	\N	\N
137226a7-2277-46ed-9301-58898d22ae97	2026-04-01 16:45:36.338604	COMPLETED	4365000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-best-seller-2026-06	30000.00	123 Anime Street, Ho Chi Minh City	user2	0900000004	\N	\N	\N
5df67650-bf47-412d-9066-2d214138926c	2026-03-31 16:45:36.338604	DELIVERED	4920000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-best-seller-2026-07	30000.00	123 Anime Street, Ho Chi Minh City	user2	0900000004	\N	\N	\N
6e94e858-4f12-498c-878b-c3703068250e	2026-03-30 16:45:36.338604	PAID	3170000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-best-seller-2026-08	30000.00	123 Anime Street, Ho Chi Minh City	user2	0900000004	\N	\N	\N
03cbdc26-6561-4d61-acf4-da18297f4eef	2026-03-29 16:45:36.338604	COMPLETED	5970000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-best-seller-2026-09	30000.00	123 Anime Street, Ho Chi Minh City	user2	0900000004	\N	\N	\N
2f36e17e-eb5e-496d-8b24-15fa5caea56d	2026-03-28 16:45:36.338604	SHIPPED	2210000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-best-seller-2026-10	30000.00	123 Anime Street, Ho Chi Minh City	user2	0900000004	\N	\N	\N
a649e82d-e2f0-4d6b-a54b-9ceb5a59c01f	2026-04-06 16:54:03.070133	COMPLETED	4070000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-realistic-fp-2026-01	30000.00	123 Anime Street, Ho Chi Minh City	Ngo Minh Anh	0909009009	\N	\N	\N
6e21daf5-d9e7-4d7c-af36-253979181990	2026-04-05 16:54:03.070133	DELIVERED	4640000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-realistic-fp-2026-02	30000.00	123 Anime Street, Ho Chi Minh City	Tran Quynh Chi	0909009009	\N	\N	\N
d66f6b82-627c-4336-9aa7-0c591725b961	2026-04-04 16:54:03.070133	SHIPPED	3520000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-realistic-fp-2026-03	30000.00	123 Anime Street, Ho Chi Minh City	Le Duc Huy	0909009009	\N	\N	\N
60553154-be98-448a-af11-a8bee3bf0a14	2026-04-03 16:54:03.070133	PAID	2405000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-realistic-fp-2026-04	30000.00	123 Anime Street, Ho Chi Minh City	Pham Bao Ngoc	0909009009	\N	\N	\N
b3faffe0-3608-4655-b2d3-2371f5f065cb	2026-04-02 16:54:03.070133	COMPLETED	4190000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-realistic-fp-2026-05	30000.00	123 Anime Street, Ho Chi Minh City	Nguyen Minh Khoa	0909009009	\N	\N	\N
76c24c1c-54c6-4bcb-9a35-bd2057b112cd	2026-04-01 16:54:03.070133	DELIVERED	3915000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-realistic-fp-2026-06	30000.00	123 Anime Street, Ho Chi Minh City	Vo Thuy Linh	0909009009	\N	\N	\N
3f08b484-b185-4c87-8a92-f12271ae54d9	2026-03-31 16:54:03.070133	SHIPPED	2300000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-realistic-fp-2026-07	30000.00	123 Anime Street, Ho Chi Minh City	Doan Gia Bao	0909009009	\N	\N	\N
8f48b3d7-b211-47d7-80fd-cbcf08dd0e84	2026-03-30 16:54:03.070133	COMPLETED	1830000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-realistic-fp-2026-08	30000.00	123 Anime Street, Ho Chi Minh City	Bui Thanh Tung	0909009009	\N	\N	\N
87891051-a581-40c8-9484-1e1c09c15a99	2026-03-29 16:54:03.070133	DELIVERED	2630000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-realistic-fp-2026-09	30000.00	123 Anime Street, Ho Chi Minh City	Hoang Kim Ngan	0909009009	\N	\N	\N
52e74cc7-bbe3-40f8-9fad-04a91efcf106	2026-03-28 16:54:03.070133	PAID	4365000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-realistic-fp-2026-10	30000.00	123 Anime Street, Ho Chi Minh City	Pham Quoc Viet	0909009009	\N	\N	\N
624755ad-7da5-4a63-9864-103684b66c83	2026-03-27 16:54:03.070133	COMPLETED	3450000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-realistic-fp-2026-11	30000.00	123 Anime Street, Ho Chi Minh City	Nguyen Hoang Y	0909009009	\N	\N	\N
ec3a2632-a620-4f97-a9c1-2ccf067d764a	2026-03-26 16:54:03.070133	DELIVERED	3760000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-realistic-fp-2026-12	30000.00	123 Anime Street, Ho Chi Minh City	Tran Gia Han	0909009009	\N	\N	\N
0cb09a88-4f36-4903-abe8-87bd3d38edff	2026-04-06 17:54:12.737973	COMPLETED	3600000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-vn-market-2026-01	30000.00	123 Anime Street, Hồ Chí Minh	Nguyễn Minh Anh	0909009009	\N	\N	\N
497f4c70-846c-4506-b671-9ccde54774bc	2026-04-05 17:54:12.737973	DELIVERED	3520000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-vn-market-2026-02	30000.00	123 Anime Street, Hồ Chí Minh	Trần Quỳnh Chi	0909009009	\N	\N	\N
31c33215-34d4-44ee-8d07-f62e61f4841b	2026-04-04 17:54:12.737973	SHIPPED	3375000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-vn-market-2026-03	30000.00	123 Anime Street, Hồ Chí Minh	Lê Đức Huy	0909009009	\N	\N	\N
a877af92-fc67-4639-83c8-2907ac2418a5	2026-04-03 17:54:12.737973	PAID	3520000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-vn-market-2026-04	30000.00	123 Anime Street, Hồ Chí Minh	Phạm Bảo Ngọc	0909009009	\N	\N	\N
9933bc81-eb29-4755-acab-e1d803122572	2026-04-02 17:54:12.737973	COMPLETED	3150000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-vn-market-2026-05	30000.00	123 Anime Street, Hồ Chí Minh	Nguyễn Minh Khoa	0909009009	\N	\N	\N
0c11f4f9-3216-48a4-b303-24d927e7ad52	2026-04-01 17:54:12.737973	DELIVERED	2935000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-vn-market-2026-06	30000.00	123 Anime Street, Hồ Chí Minh	Võ Thùy Linh	0909009009	\N	\N	\N
45e2d96a-ce9b-42e7-a72d-b73d697934c6	2026-03-31 17:54:12.737973	SHIPPED	3060000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-vn-market-2026-07	30000.00	123 Anime Street, Hồ Chí Minh	Đoàn Gia Bảo	0909009009	\N	\N	\N
de8ed7a8-6b2b-4bcf-a191-feddf0324bf0	2026-03-30 17:54:12.737973	COMPLETED	2845000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-vn-market-2026-08	30000.00	123 Anime Street, Hồ Chí Minh	Bùi Thanh Tùng	0909009009	\N	\N	\N
83a72112-e83a-4fd0-913c-83b0ba6f15d2	2026-03-29 17:54:12.737973	DELIVERED	2940000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-vn-market-2026-09	30000.00	123 Anime Street, Hồ Chí Minh	Hoàng Kim Ngân	0909009009	\N	\N	\N
de589022-31f5-48e7-a294-73fee17632f6	2026-03-28 17:54:12.737973	PAID	4190000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-vn-market-2026-10	30000.00	123 Anime Street, Hồ Chí Minh	Phạm Quốc Việt	0909009009	\N	\N	\N
dd3d3934-ea41-48a8-bad7-91913371ad80	2026-03-27 17:54:12.737973	COMPLETED	3450000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-vn-market-2026-11	30000.00	123 Anime Street, Hồ Chí Minh	Nguyễn Hoàng Y	0909009009	\N	\N	\N
1fbfa2a5-429e-4831-81eb-db1d476b8fc8	2026-03-26 17:54:12.737973	DELIVERED	3760000.00	\N	40615aac-c494-48af-b768-c81d727e9947	seed-vn-market-2026-12	30000.00	123 Anime Street, Hồ Chí Minh	Trần Gia Hân	0909009009	\N	\N	\N
17c6f8a1-7ff2-475a-836c-0a099cf8c7f6	2026-04-07 13:28:26.022368	PENDING	880000.00	3d9f35d7-c4a7-46c5-b67d-1fefe09e2c16	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e	\N	0.00	123, Xã Mỹ Sơn, Thành phố Long Xuyên, An Giang	Nguyễn Hoàng Hào	0990909090	20000.00	ANIME15	\N
fc84ba4d-3be3-4892-973d-bc801c27102e	2026-04-07 13:29:32.119819	PENDING	1860000.00	3d9f35d7-c4a7-46c5-b67d-1fefe09e2c16	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e	\N	0.00	123, Xã Mỹ Sơn, Thành phố Long Xuyên, An Giang	Nguyễn Hoàng Hào	0990909090	20000.00	ANIME15	\N
\.


--
-- Data for Name: payment_method; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.payment_method (payment_method_id, name, description) FROM stdin;
3d9f35d7-c4a7-46c5-b67d-1fefe09e2c16	COD	\N
e43272ac-8e11-4c95-a971-6cb090df30dc	BANKING	\N
94dfa544-0751-4e18-a2df-646b68012a3a	VNPAY	\N
\.


--
-- Data for Name: payments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.payments (pay_id, pay_method, pay_time, pay_status, transaction_ref, o_id, amount, created_at) FROM stdin;
5b65c44e-9cf7-4c01-a394-ed888d7bc05e	COD	2026-03-20 23:06:12.514966+07	PENDING	\N	6f3b8e44-74b6-46dc-8bb5-4031d1f52ac5	\N	2026-03-20 23:06:12.515968+07
99e6bc85-b0f3-4551-b1a6-a8362013cbd3	COD	2026-03-21 20:35:58.54066+07	PENDING	\N	bd989f12-6a80-4cba-bf9b-5fd1d1ab5593	\N	2026-03-21 20:35:58.541647+07
51bb2040-5627-4cfb-b7a3-51e5619a68c4	COD	2026-03-21 22:07:02.50726+07	PENDING	\N	df4e5910-7df2-43a7-a6b6-7ced883d9eec	\N	2026-03-21 22:07:02.508257+07
4e69c2e6-812d-4f12-a063-13da3cc8ddff	COD	2026-03-21 22:20:16.208258+07	PENDING	\N	31d75f0e-a2ed-416b-bf33-d625c952f67a	\N	2026-03-21 22:20:16.209449+07
c4f2de66-0dd0-4a81-aea0-d194e4b3f9c4	COD	2026-03-21 22:21:03.453462+07	PENDING	\N	26cd4e79-4a64-4fbc-b5e0-39f238b8c512	\N	2026-03-21 22:21:03.453462+07
3ae1066f-5b88-435a-ae38-ad50ec497e3b	VNPAY	2026-03-22 14:41:54.548678+07	PENDING	\N	f6a17bc8-fead-4598-8474-5f664c10abef	\N	2026-03-22 14:41:54.549781+07
0ffb14f7-d089-408d-abf6-443f443e05c6	COD	2026-03-22 14:42:10.659296+07	PENDING	\N	8cb6b4c6-62fe-459d-8e35-0631743a5aeb	\N	2026-03-22 14:42:10.659296+07
eb3de4a2-a341-45c1-be92-b4285e3345b2	COD	2026-04-07 20:28:26.065369+07	PENDING	\N	17c6f8a1-7ff2-475a-836c-0a099cf8c7f6	\N	2026-04-07 20:28:26.066364+07
295415f6-59b8-47e4-bded-96a4e22cb20a	COD	2026-04-07 20:29:32.123825+07	PENDING	\N	fc84ba4d-3be3-4892-973d-bc801c27102e	\N	2026-04-07 20:29:32.124725+07
\.


--
-- Data for Name: price; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.price (price_id, import_price, created_at, sale_price, variant_id) FROM stdin;
5216c243-4f78-47c9-8b51-7b3bba1908b2	1150000.00	2026-04-07 16:45:36.174957	1490000.00	c8eef3d5-efbc-4c4e-9614-98102c9b9f1f
3425cb79-cc5f-4a14-9630-97d55dcd6145	238000.00	2026-03-20 13:27:05.626547	319000.00	d1be2cc5-ed0d-430a-94b7-f2702ef395c4
7ee0c9aa-2cd4-4910-aee2-47c1750c31a6	247000.00	2026-03-20 13:27:05.626547	329000.00	57b8cc0e-bdd5-4a04-a709-bac8dacdb281
de496aa9-7ab9-474a-997d-02dc8ec8ba31	256000.00	2026-03-20 13:27:05.626547	339000.00	78ead939-5e52-4cda-909b-a86b8ac5bc82
cae80448-ce20-45f5-ad80-d6695f09d252	265000.00	2026-03-20 13:27:05.626547	349000.00	772a6851-14aa-4ddc-9bc7-53ccc56853b3
a2431a78-32f2-43d9-9131-376cf0c7319d	274000.00	2026-03-20 13:27:05.626547	359000.00	babbd105-b124-46c8-ba22-c6d1396dec9e
4b92f2f6-e1ea-4aab-af56-1a98e1fdda22	283000.00	2026-03-20 13:27:05.626547	369000.00	3d80a940-3e68-4892-b810-726495ec048e
34446b8b-c261-430b-ad2f-e8edc30d0e8e	292000.00	2026-03-20 13:27:05.626547	379000.00	f4d2741c-a845-4eff-ba1c-04f065d49783
29066d3c-79d1-4312-ae91-5d6fed475ce2	301000.00	2026-03-20 13:27:05.626547	389000.00	ee380d79-fc13-4109-80a5-065d5b12572f
4f983efe-ef8d-43a2-92ee-23ca70e41201	310000.00	2026-03-20 13:27:05.626547	399000.00	3d3cf50d-375f-4fd5-bce4-aaf3db448bef
2bfcea5d-6791-4dbc-931d-697a07ce8639	319000.00	2026-03-20 13:27:05.626547	409000.00	40ced3eb-7954-4495-a9e8-82658d007f04
912c49b0-3887-4bbf-bce3-9db3134fe815	1220000.00	2026-04-07 16:45:36.174957	1590000.00	440d29b7-d4d3-4ab1-96fe-2a25ab38a9c7
24f99622-2702-4875-ac2d-43fddd9f1646	1280000.00	2026-04-07 16:45:36.174957	1690000.00	c9db5130-b10a-4c2d-8184-c946f8f4cb1e
60e48da3-c3a9-4454-8d9e-5a75c78115a2	346000.00	2026-03-20 13:27:05.626547	439000.00	f5ab592d-8dd5-497d-bf10-925575f3ff92
c1576f10-4cee-45a1-a809-8d2ee4f8f6cf	355000.00	2026-03-20 13:27:05.626547	449000.00	20417896-938a-4e77-9539-599a15cf60f5
99fa1160-1c65-415a-87c8-8ee3a5a9ee76	364000.00	2026-03-20 13:27:05.626547	459000.00	da734349-1397-4d54-89ca-98e044107c49
aba1ea54-0da1-4ad1-8195-7aece025fea3	1080000.00	2026-04-07 16:45:36.174957	1390000.00	46e3f593-e16c-4770-a46b-9d838e3e0f7d
7e7eac50-0cda-40e6-a2af-79e4679e359b	980000.00	2026-04-07 16:45:36.174957	1290000.00	bd03f6cb-77ab-41f6-920d-9a51f2081e1a
5b17fd22-c3bd-4ee3-94c1-b61dac7f4b30	1180000.00	2026-04-07 16:45:36.174957	1550000.00	0160453f-f876-42c7-92e1-e9d129b174d5
d40ed6bc-16cc-4cc5-b6fc-f526ed933f43	400000.00	2026-03-20 13:27:05.626547	499000.00	37197671-84d9-438e-8d8b-02466afc60ab
6555d48d-3fd1-460b-abe1-250c29df195a	520000.00	2026-04-07 16:45:36.174957	720000.00	2e924dd6-30a3-4989-80ee-eb62c10ca8a2
b0b32e82-832b-4aeb-ae12-b917a9a50802	540000.00	2026-04-07 16:45:36.174957	740000.00	9ce61a8c-041a-4a16-bbb5-222e25dc2808
500a58d0-35f3-4ce5-8d7c-dd68dd014e07	427000.00	2026-03-20 13:27:05.626547	529000.00	7fb21fdc-a17f-461c-bb4f-613697566da0
1ae3739e-929f-4217-bca7-f7d608b31a1d	436000.00	2026-03-20 13:27:05.626547	539000.00	0acede22-8fa2-4b4e-afdf-56c9c1a29f4f
597fa6c1-873d-42b1-9b3b-d85a58fbe1c4	500000.00	2026-04-07 16:45:36.174957	690000.00	47418ad9-c9ad-431d-b21f-ff93255193c7
d3d3894b-aa5a-47ee-8cb8-b222b5429185	454000.00	2026-03-20 13:27:05.626547	559000.00	4e52ad35-f40f-4b81-82ba-a0d8f00b0d36
96ab7440-b4f0-4273-8032-4df4c172a2ac	463000.00	2026-03-20 13:27:05.626547	569000.00	e4810a92-fd91-45e0-b84d-8e12eb2cdfea
45bada2b-cc14-456c-b471-bcd0bedab0dd	472000.00	2026-03-20 13:27:05.626547	579000.00	1db81531-3664-436d-9e4c-62147cd67002
322b2cc2-d730-4294-b32b-a7204d8eaeb6	1020000.00	2026-04-07 16:45:36.174957	1360000.00	a40b3932-4fe1-4a38-84b3-05b73ae997ba
f16132ea-9451-4bea-a45e-f573eaa7a865	490000.00	2026-03-20 13:27:05.626547	599000.00	16b879a3-988d-4d68-b92a-ee564339b3be
0f910f0f-0243-4d1c-97d5-7b149c0d46f8	980000.00	2026-04-07 16:45:36.174957	1320000.00	1672ac6a-f514-4e24-be95-dd4abfda49e9
758fe935-7ae2-471d-a988-28eec157aab5	508000.00	2026-03-20 13:27:05.626547	619000.00	bafff7b3-6957-40f8-a569-f5439996444b
9ad84cb2-259f-49ae-b3bc-33bad0c3dda2	517000.00	2026-03-20 13:27:05.626547	629000.00	97aa5a6b-d279-40b5-989a-7bf38f1e7b5e
6464898d-9c4a-4e9c-b882-be88f32bc4ce	526000.00	2026-03-20 13:27:05.626547	639000.00	5ff930ee-05e5-42b0-b220-996b00153ad3
02507943-e3b3-46e1-9b5f-22f0dd5994f4	535000.00	2026-03-20 13:27:05.626547	649000.00	44c51975-e9d8-49ba-bb98-9bcc86e2ca31
bf2395a2-d378-4230-b6fb-5dbfd250bc23	780000.00	2026-04-07 16:45:36.174957	990000.00	3c1d3396-bb80-4f86-a1cb-33ede2c9b777
973ee614-54f4-4a7a-aae9-ec04524037dd	553000.00	2026-03-20 13:27:05.626547	669000.00	fd0f7d46-ad25-4336-9a2f-cd184c3aad00
8fc9e676-8e91-43cc-aa66-0b0f1e85d676	2150000.00	2026-04-07 16:45:36.174957	2790000.00	56ec6a54-1d33-40e4-a6e2-2e4bc791ee5d
ecdfb479-10ac-4ffb-a171-34e49f139b56	571000.00	2026-03-20 13:27:05.626547	689000.00	5760ce96-0f28-4afe-95dc-81ac6371befc
c3234b43-d3f2-4744-92cb-44b282f0fdaa	580000.00	2026-03-20 13:27:05.626547	699000.00	1f2a9cdd-9b90-43a2-ae8d-523020fbf3c3
fc47b521-5b8d-4ee0-97c3-e33e0e463f3c	89363.71	2026-03-21 10:53:26.390869	89363.71	7018ac18-bdfb-4df4-a4ea-e076818f27dd
2cb50f33-ce13-42a4-932e-2f482fae46f0	89363.71	2026-03-21 10:55:08.25279	89363.71	7018ac18-bdfb-4df4-a4ea-e076818f27dd
7d820621-f836-4175-9da3-f2122ff98448	310000.00	2026-03-21 11:51:13.788464	399000.00	3d3cf50d-375f-4fd5-bce4-aaf3db448bef
d2f52b28-58a4-4a48-9c6b-96b7e2efa144	170000.00	2026-04-07 16:45:36.174957	260000.00	5b84a996-7bf5-455b-8bdc-132ee75875ad
7c1633c2-03a8-4d16-827b-2d4940354856	199999.97	2026-03-21 12:01:55.59731	199999.97	5969560a-bbea-40d8-97dc-6b8cb02d7f9a
f2bc7815-92de-4430-acd1-bc54207304d0	292000.00	2026-03-21 14:01:27.669061	379000.00	0d3b5315-2242-43cd-8e48-2ce422505f37
6c27ef70-fa71-47e6-8c8d-d52e4b0fa824	140000.00	2026-04-07 16:45:36.174957	220000.00	93f6a531-aeaa-40f8-ba64-2d70ff8bac25
54112998-3ba6-4d94-8c04-4063a01b1556	240000.00	2026-04-07 16:45:36.174957	360000.00	d47fdf2e-1808-40ce-9695-b25dbc0b0988
a4b4a449-ee58-4578-9743-a65301223059	920000.00	2026-04-07 16:45:36.308	1210000.00	f137e14b-32d3-4d40-acbc-c75ae284bd1e
f5ee79e6-7cbf-49b8-b313-eccc55e6cc46	520000.00	2026-04-07 16:45:36.308	760000.00	d3355036-48a0-4303-a20d-389537296c99
9b644168-f913-4976-a930-26eb17e70711	260000.00	2026-04-07 16:45:36.308	390000.00	48643376-ef82-4387-b658-02af91413814
5654dd7a-bea2-4dfd-b035-b940cfc81161	220000.00	2026-04-07 16:45:36.308	340000.00	c41e88c2-23ba-4b9d-8377-037163bb120c
24cbb3e1-183d-45f7-908b-dab8bb3d03fb	990000.00	2026-04-07 16:45:36.308	1360000.00	8bd2735c-18b0-4df3-973b-10bc5d7efc27
b49adb40-98db-411f-b6d9-7d554ee24947	140000.00	2026-04-07 16:45:36.308	210000.00	0ec961f0-84f8-43c4-b5e0-16ec0a429f47
e213aed6-0331-4e0b-acdc-8dc19d976bee	980000.00	2026-04-07 16:45:36.308	1340000.00	24137df7-0296-42b9-af6c-e17dc6f35137
f41ae994-dd54-4618-9a0b-73958f440ce8	1190000.00	2026-04-07 16:45:36.308	1560000.00	0bfecf9b-c224-4afa-9a2f-299fd21af7ca
fc96d5d6-f6ec-41d9-83c5-f3ccf88c9832	1240000.00	2026-04-07 16:45:36.308	1620000.00	85e56dc3-79f1-43a9-96e6-4852c3f8394b
d75d8ece-8934-4623-bdfe-d9b041d6463c	1280000.00	2026-04-07 16:45:36.308	1690000.00	f17ac642-42c7-4337-90f7-706889e2f736
d47d3ee8-1d8a-4737-bbf9-2d724c52753b	530000.00	2026-04-07 16:45:36.308	770000.00	5e8a193d-fe1f-435c-8a0d-117eea8508f3
c4414bab-11c6-4726-9e38-9fabaf4cfb3e	150000.00	2026-04-07 16:45:36.308	230000.00	eec953c6-9c71-46c7-9c18-64d3ce655208
1635c6d2-3a18-4187-9800-67cfda283212	1480000.00	2026-04-07 16:45:36.308	1920000.00	8d9f2847-f47b-4c27-8d7d-ee37275f39d0
b4ec21ed-166b-446b-9e30-ad956619a937	510000.00	2026-04-07 16:45:36.308	740000.00	3627d773-cd0e-4991-a25d-29781e39054f
1901816d-afc7-4862-9db0-b7bfdd0e27f6	1360000.00	2026-04-07 16:45:36.308	1780000.00	9a0711ff-f624-4305-8b4a-29bf01141f37
8394e8ed-0e03-47fd-b59e-fc631c38f7b4	980000.00	2026-04-07 16:45:36.308	1290000.00	60ace33c-fe3f-4a36-b9c1-7e88bf31346d
9573f250-beaf-4f37-bfcf-624ec7a2163f	240000.00	2026-04-07 16:45:36.308	360000.00	e5501501-1929-47da-b321-c4c88c132fa0
8b13947f-2930-42d1-912f-269e356df7e2	180000.00	2026-04-07 16:45:36.308	280000.00	3b1bbd8f-9cca-4c0d-86d5-b295aee2d382
a5dd9ddf-5976-40b0-9a65-9c0e8bb836af	540000.00	2026-04-07 16:45:36.308	790000.00	c8a32e65-ebad-4ca1-91e3-2f60e966de26
d83218a9-d928-4fd4-8433-8aa4b15093e2	1380000.00	2026-04-07 16:45:36.308	1790000.00	94eae60f-6514-4389-981d-bb760926b5d0
613afc02-2f7d-4f17-8df7-3544f15c5663	1020000.00	2026-04-07 16:45:36.308	1390000.00	7f23b138-14a8-48dc-be91-a792023773ff
cfe7167c-c890-4310-807b-7c3547136ec6	760000.00	2026-04-07 16:45:36.308	1020000.00	7731ec9c-b10e-42b6-9811-5b545e4ed917
a2f52516-fe03-4eff-a410-227e74246f7c	2190000.00	2026-04-07 16:45:36.308	2860000.00	25f48e46-0503-4f4f-b1cb-01a9a004f477
9db3cc5b-4bb7-4c20-9329-93b48a9f64d6	980000.00	2026-04-07 16:45:36.308	1320000.00	02313e63-8ed6-416b-bc05-914dd682be23
007751ab-b045-4d75-94c9-37aa8de0b5ee	1080000.00	2026-04-07 16:45:36.308	1450000.00	65381df2-adca-4db6-a8ff-4bcbd2d51ad5
f0ece487-ae3f-4bce-ba75-a18fa1e45009	120000.00	2026-04-07 16:45:36.308	185000.00	d078b33b-61ea-4816-9568-c2cb6715cd2c
54c4f1cb-0846-4125-9e3b-661f17f99b39	260000.00	2026-04-07 12:24:04.833703	390000.00	a7f9c893-2416-4b69-8226-8d78280271fb
7e731e38-a727-4784-a863-0fbc4b15f123	58000.00	2026-03-20 06:44:51.732195	72999.99	57c26a3c-fa6c-4b7d-a70f-f67d1df587aa
1b11ef69-818b-45b6-8d24-5e68a4dfeec7	238000.00	2026-03-21 10:59:19.611872	319000.00	d1be2cc5-ed0d-430a-94b7-f2702ef395c4
bafecba4-4efb-47f5-beef-8346636ec63d	319000.00	2026-03-21 11:51:23.521386	409000.00	40ced3eb-7954-4495-a9e8-82658d007f04
ca48aa11-f152-4732-98a8-0d1f1e46f0a9	346000.00	2026-03-21 11:53:04.983947	439000.00	f5ab592d-8dd5-497d-bf10-925575f3ff92
f989db48-8060-4db5-bfe9-d63c5157f365	292000.00	2026-03-21 14:29:24.747615	379000.00	0d3b5315-2242-43cd-8e48-2ce422505f37
66fccf30-682e-47df-a362-b7dd39840668	1480000.00	2026-04-07 12:39:53.189916	1920000.00	8d9f2847-f47b-4c27-8d7d-ee37275f39d0
fd56c741-84da-4d13-a785-e97bf458e765	1020000.00	2026-04-07 16:54:03.070133	1390000.00	b3615229-5f37-471a-a2b5-c9cea0f3754c
ef05d457-a402-4086-82cb-2747c7639e51	256000.00	2026-03-21 11:10:07.151203	339000.00	78ead939-5e52-4cda-909b-a86b8ac5bc82
b6840273-bca2-40bd-912b-a86be25650bd	346000.00	2026-03-21 11:53:11.917199	439000.00	f5ab592d-8dd5-497d-bf10-925575f3ff92
364688af-1482-4ce6-b893-27187de62ea7	90529.73	2026-03-21 11:54:02.431813	90529.73	a8c90e63-286d-4c06-85fe-5fddc9caf1fa
829cdb4d-d568-477b-8821-4cd28dc285d8	300000.00	2026-03-21 11:57:40.8399	318999.98	5969560a-bbea-40d8-97dc-6b8cb02d7f9a
2ef4bfb5-4ddb-4703-88ab-9802a6bd19f9	355000.00	2026-03-21 11:58:24.004999	449000.00	20417896-938a-4e77-9539-599a15cf60f5
45bb05b0-a77c-4e5f-b300-a407078a1cf4	292000.00	2026-03-21 14:32:35.08011	379000.00	0d3b5315-2242-43cd-8e48-2ce422505f37
fc988022-9e16-4298-8e07-75cdad2cb310	980000.00	2026-04-07 16:54:03.070133	1290000.00	ad0342b7-af76-406e-9023-3786cb0db302
2937cd91-fbd6-4798-80d2-b09b1fc63eef	920000.00	2026-04-07 16:54:03.070133	1210000.00	c2b27648-5364-40b0-8cbc-bfd56211cc51
a6945965-be39-4007-b1f1-bf5bade37895	760000.00	2026-04-07 16:54:03.070133	1020000.00	57607e9d-c6ff-483a-bba4-3e386f425f9b
bffacde9-5e36-40b6-892f-1f39ed44cd23	980000.00	2026-04-07 16:54:03.070133	1340000.00	fb019c8c-bed6-4e77-bc97-dddb78295b5e
14ccf80c-3153-4364-9a1b-944360717bb7	510000.00	2026-04-07 16:54:03.070133	740000.00	7af2d7a6-8f5b-4a88-a4fb-1cc2aa11081d
fc626261-cd6d-4a57-bbd1-69126b84f71d	160000.00	2026-04-07 16:54:03.070133	250000.00	c691d67b-373e-4835-b2de-6d65435f02e2
40fb9666-9ae0-4b3f-84db-d470d81ba5a4	140000.00	2026-04-07 16:54:03.070133	210000.00	539fd4ac-5df0-4216-b81e-40029722a8f3
1c2231b1-7125-4147-b328-f1a033c8b393	180000.00	2026-04-07 16:54:03.070133	280000.00	27dc3d09-22ad-4ead-a2aa-ee1f1fc824e9
7bfa3bf1-f058-4d81-a385-b5b7fa9e7ef6	220000.00	2026-04-07 16:54:03.070133	340000.00	efd9b939-f054-42f1-b9c8-b7bda83f4278
bb603df5-44ee-4801-bec9-4d3651398055	240000.00	2026-04-07 16:54:03.070133	360000.00	2938ca33-a653-4c27-b343-6a3ce0c36240
b9f10e6e-3257-4ca7-9bef-0b6c549be040	260000.00	2026-04-07 16:54:03.070133	390000.00	a7f9c893-2416-4b69-8226-8d78280271fb
d44304bf-5d48-43cc-b224-0ccee06663de	1180000.00	2026-04-07 16:54:03.070133	1540000.00	00d57775-6b04-412b-8eca-bed1dd70938e
3354280f-78c7-42df-b343-478f6e0cc185	1380000.00	2026-04-07 16:54:03.070133	1790000.00	a1d6f538-53c2-4b36-b011-bf4dfac08b6e
9e5ad469-8679-48d7-9e1f-1565a3c7c37b	1240000.00	2026-04-07 16:54:03.070133	1620000.00	632e7ed4-43d2-465e-985e-c82416e8404f
90ad46d6-4211-48d9-9cfe-40aa293ddf15	1280000.00	2026-04-07 16:54:03.070133	1690000.00	f1f6f638-0b9c-49c8-9471-fdb7fc628ffb
b823b6d4-317a-41b2-8666-63d3e80cba59	1190000.00	2026-04-07 16:54:03.070133	1560000.00	e67d1049-837f-482a-8a8f-6dd74fc1b9ab
b6358338-540a-4010-a53e-211e0543dcd1	1480000.00	2026-04-07 16:54:03.070133	1920000.00	eeeea11b-b76c-4d1a-a6c3-d1fd179343f7
a553712f-0eda-4a56-95f5-470f5eed715a	1360000.00	2026-04-07 16:54:03.070133	1780000.00	df4f10ba-f683-4c88-b0e5-44949ef7e3a3
1b7eebf6-b1ad-485f-99ea-382a0d9be300	1100000.00	2026-04-07 16:54:03.070133	1470000.00	a8d0f99c-4abe-4897-9152-f1c59e7bd768
f332b232-88ec-4436-be85-08ceec17b197	1240000.00	2026-04-07 16:54:03.070133	1630000.00	1151f958-10d9-4226-8b01-404210185485
063f68dd-f33d-4c60-b038-837c7d4cae77	1160000.00	2026-04-07 16:54:03.070133	1510000.00	526e1518-a169-4f00-bfc7-48e72c6fbc57
c79d41e3-8e08-43f4-9256-1ca5d68186e4	540000.00	2026-04-07 16:54:03.070133	790000.00	3f52d263-d117-433e-ad7f-938c09491d8c
30d344aa-8e23-4467-b6c7-97db8a80a0c4	520000.00	2026-04-07 16:54:03.070133	760000.00	c7433915-bae8-4dd2-a3fa-3c642849d401
c724a13d-6a89-4972-95a0-66e8bb3b2adb	990000.00	2026-04-07 16:54:03.070133	1360000.00	02d6b5a9-4e37-487d-bae7-9c0817f9de37
f20783e9-f8e9-4862-ad84-1c104366a071	150000.00	2026-04-07 16:54:03.070133	230000.00	d5dcc443-9d1f-4008-ad9f-74de23dfaf51
54b78370-7822-4665-a58e-d59629a46e1f	0.00	2026-04-07 13:35:01.938565	0.00	9f2aed92-80a4-4177-a8f7-77e5068ba41a
790c9847-9156-4dee-8739-b6b9582a78d4	247000.00	2026-03-21 11:03:04.832425	329000.00	57b8cc0e-bdd5-4a04-a709-bac8dacdb281
4abdba09-20a6-4765-bc17-73f1f3561c2c	265000.00	2026-03-21 11:11:29.731089	349000.00	772a6851-14aa-4ddc-9bc7-53ccc56853b3
18cddd64-3502-4564-b43b-ed29db8f0b07	256000.00	2026-03-21 11:12:09.565005	339000.00	78ead939-5e52-4cda-909b-a86b8ac5bc82
83120af4-68ee-4e28-867c-b6aa392b8b22	300000.00	2026-03-21 11:56:47.387184	318999.99	5969560a-bbea-40d8-97dc-6b8cb02d7f9a
5da81d32-80d3-423b-b5f8-113c0d8cf904	300000.00	2026-03-21 11:59:08.053173	318999.99	5969560a-bbea-40d8-97dc-6b8cb02d7f9a
dc5c2fe8-d416-4291-bd24-d6fa8b02362f	1180000.00	2026-04-07 17:54:12.737973	1540000.00	8ff3716d-9512-4cfc-9710-68b87837f12a
1c375a66-9eae-4940-9e31-e2a401c3c86b	1210000.00	2026-04-07 17:54:12.737973	1580000.00	6440c20a-8135-42b3-90df-5dbe0804b25f
362d9b94-9020-48f9-9694-68004b5db4f8	1090000.00	2026-04-07 17:54:12.737973	1440000.00	3902ec14-e45b-4533-8847-a5693c41f0b0
6c9837e8-f2ad-4b01-9ce9-e5f9a32d6f40	1230000.00	2026-04-07 17:54:12.737973	1600000.00	40124946-1b48-4de7-8f93-f004755dcdb8
ef3cd038-09c7-4d8c-9a9a-a8253b80f0af	990000.00	2026-04-07 17:54:12.737973	1330000.00	280c76a6-2271-485d-959d-e3ee90737d49
ec57eece-960f-4588-a6e1-f6012ddfc21e	995000.00	2026-04-07 17:54:12.737973	1340000.00	41832f0e-bdcb-4548-a9df-3a4cc2447ad5
9234b95f-afb7-4a24-befd-158c886a5e69	1000000.00	2026-04-07 17:54:12.737973	1350000.00	918f1e9b-9e56-43f4-878d-75d024370260
b10051a2-cbc5-40ca-ae0c-9606f1bd1a47	970000.00	2026-04-07 17:54:12.737973	1290000.00	bfea94f0-7c97-49da-917d-eb78e291c41c
34281fe1-4774-4d26-8d90-bfdf3d0e3cc0	970000.00	2026-04-07 17:54:12.737973	1290000.00	8a109e82-db20-424f-bd8f-1e46ec11e53b
60149f2f-a3ef-4211-871e-1061f23ac457	980000.00	2026-04-07 17:54:12.737973	1300000.00	c6f118b3-1682-410d-975e-df9dedc475ca
0646cb90-568d-42a5-8e3a-5bd669104255	250000.00	2026-04-07 17:54:12.737973	370000.00	f6da8989-3f34-4d17-b52a-a401afce0bd0
00024572-e03d-40f8-9090-c8552eec9c30	250000.00	2026-04-07 17:54:12.737973	370000.00	8ff148db-3aaa-4d22-9c2f-93b976bcb167
0bb6778c-ecef-4e43-af8d-e104defdeffd	130000.00	2026-04-07 17:54:12.737973	190000.00	02fac1e3-b4d8-4518-83d8-60e06a9be604
0ecb091d-ab30-4424-8ae0-02656b25f437	145000.00	2026-04-07 17:54:12.737973	225000.00	d85b1699-c7c9-42b5-b160-61c8c038733c
dae46347-87bb-43ea-85d0-acb944f02e4a	145000.00	2026-04-07 17:54:12.737973	225000.00	29dbd43b-e280-43d4-8a57-a596d65080ad
6be5b47c-c820-4826-be22-cd4a04375d67	145000.00	2026-04-07 17:54:12.737973	225000.00	adac33d9-8686-4350-be32-d06a4b0fc02d
0eceaeab-7d63-49a9-9774-15283866dc8e	274000.00	2026-03-21 11:36:46.387842	359000.00	babbd105-b124-46c8-ba22-c6d1396dec9e
237888a6-b2ae-46e2-94b7-28fd5f6918be	283000.00	2026-03-21 11:38:02.176908	369000.00	3d80a940-3e68-4892-b810-726495ec048e
8e7b3e4d-cd40-47eb-b477-0fff9662c6c6	200000.00	2026-03-21 12:00:44.41611	218999.98	5969560a-bbea-40d8-97dc-6b8cb02d7f9a
24bb8938-a030-435d-86c4-2f6c4670a50f	199999.97	2026-03-21 12:03:48.746026	199999.97	5969560a-bbea-40d8-97dc-6b8cb02d7f9a
2d1a91ef-1669-4eeb-9a6d-4c8e6889ccd8	125551.38	2026-03-21 12:04:58.389921	125551.38	1008411d-157f-402e-9e74-b0b043b7b5a5
290c341a-f1c2-4201-a0b0-579f8fe9f1f3	103903.71	2026-03-21 12:05:26.939184	103903.71	ba08ee43-be8d-4766-869a-fa5ac15e048c
7d27be7e-79be-4a62-8144-e70e28bbf6ad	96687.65	2026-03-21 12:05:52.154412	96687.65	f7575fe0-51da-4b50-a6f7-aacb25b7ff2d
8845ca96-a89c-496e-83ec-960cddc86c85	107081.57	2026-03-21 12:06:15.986494	107081.57	7c89bd5f-b7af-4feb-899a-6ac9730c1649
44cb5aed-b5c5-4f0d-9d43-ddb2cd7ead52	110098.62	2026-03-21 12:06:39.052497	110098.62	c90ecad0-2ec4-42a3-b09d-27a58da7e91d
e9765d24-5c68-4e04-a23c-c95825e4e79e	990000.00	2026-04-07 12:10:29.69644	1330000.00	280c76a6-2271-485d-959d-e3ee90737d49
86188f8f-cd44-49bd-b1a0-512a1d90847c	99736.58	2026-03-21 11:40:18.664028	99736.58	b589a919-9bd9-4a6b-aa66-8d208a08cd60
a9b661ac-d247-43fa-a2e1-afc36d9cbf12	96687.65	2026-03-12 20:06:43.599697	96687.65	f7575fe0-51da-4b50-a6f7-aacb25b7ff2d
bab8e555-53c4-45c0-b367-a4226b9cb627	125551.38	2026-03-12 20:06:43.599697	125551.38	1008411d-157f-402e-9e74-b0b043b7b5a5
633dbdad-0487-45d9-9b72-e5ed3e4113a7	104889.69	2026-03-12 20:06:43.599697	104889.69	fbe00ade-baf8-43de-802e-5548fd01ed59
9a35b890-19d2-4851-9fb8-1eca15512236	1000000.00	2026-04-07 12:11:38.25953	1350000.00	918f1e9b-9e56-43f4-878d-75d024370260
d8b12ac0-2a14-44a0-9755-b56029039c2e	112931.55	2026-03-12 20:06:43.599697	112931.55	3c2cc0b1-ea8c-4fad-b20e-9b6a52b51cdf
1ada9d71-01c1-456e-8d6c-d695afaab6f5	100479.96	2026-03-12 20:06:43.599697	100479.96	fa293e7d-4b84-4f3a-9e07-d06c2d9b4360
b93f98b0-6c60-47e8-9642-ef58dcce80a9	116160.61	2026-03-12 20:06:43.599697	116160.61	43713ea8-6d09-48a4-957b-604b51cbe701
ac1b54f2-78e9-46f2-a863-76f76b1b735c	100038.14	2026-03-12 20:06:43.599697	100038.14	95e95e03-06b3-4ca4-a771-7dd1b6bcbdbf
82398c33-a691-4866-a552-27788f4951ec	122992.41	2026-03-12 20:06:43.599697	122992.41	edfb149e-2821-4c65-a91d-f95c6429523f
b0ad6616-79d6-4e1a-adac-9ec2792ba87d	101710.33	2026-03-12 20:06:43.599697	101710.33	df21b452-f53e-4581-b236-caabd125ad3b
0771bb77-52f2-432d-b0a2-7582979f693a	110102.99	2026-03-12 20:06:43.599697	110102.99	c054f7b7-40c6-479f-9443-093cc73c1a99
de3e24dc-71ee-4fab-b9fe-067015da82ba	99320.58	2026-03-12 20:06:43.599697	99320.58	1515295a-69bf-4a99-ac60-2f080d767aba
7986aaf1-26a1-4ac9-b0d6-aab0c6d8c632	86924.67	2026-03-12 20:06:43.599697	86924.67	0f4a28fb-a8c8-46ce-8d1f-f0a0c8e3a6ad
d3d1da76-c67f-4607-9a18-34b05cc597c9	94298.74	2026-03-12 20:06:43.599697	94298.74	e04a22a7-1083-4e00-9037-79887f1bc84a
6b146760-1023-47d9-a6bd-bdb2a2dcf18d	100825.90	2026-03-12 20:06:43.599697	100825.90	bbbed396-5c36-43c3-b96c-d3cffed837db
9bcfa8c7-dbc1-49e6-8f75-eb47697ebddb	125965.24	2026-03-12 20:06:43.599697	125965.24	b74de5c3-4768-46ff-a613-cfa5478bc483
3c662351-256d-4d25-8770-753957625d04	115559.44	2026-03-12 20:06:43.599697	115559.44	a993cb80-13a7-44c7-b063-cb63e980a6f0
dc21d895-dff7-4978-ae98-29c10fd14148	117261.73	2026-03-12 20:06:43.599697	117261.73	d13a077b-f982-43c2-897b-d6ac2f69e757
78751f2e-cf46-4814-9bfa-7a2da6a96fca	99339.76	2026-03-12 20:06:43.599697	99339.76	437865cc-cf0e-4750-a6a4-ff01a25dbaf7
40806418-ea38-4dd4-94dd-82b6dcfbfb76	105214.78	2026-03-12 20:06:43.599697	105214.78	d9a8f0ba-66ad-4395-8f0e-d3cd5b0fb0dd
dbec2c92-fc7f-4099-b9a0-a0697255857a	125896.14	2026-03-12 20:06:43.599697	125896.14	2fa4ec9b-336e-4ec7-ad99-bbc5e563a968
b4ccbef2-a30c-488e-bb3c-4658fe0ca1f4	125274.33	2026-03-12 20:06:43.599697	125274.33	a7ccfa68-49be-428c-a306-1edd193274ca
57b62e0b-a321-4e8f-a65d-12d455be6774	105621.78	2026-03-12 20:06:43.599697	105621.78	d765e18e-915e-41de-a90b-07eeec825f46
7e500822-de3f-4be1-9720-0941b2e84d3e	95885.15	2026-03-12 20:06:43.599697	95885.15	77b2e657-4740-4822-b833-5122e9e769c9
96ca0923-e347-46e6-8a20-c815310dd0e1	112862.82	2026-03-12 20:06:43.599697	112862.82	29bea581-3283-4db7-ab44-7f3a52927ba5
cafc4226-1924-4085-be1a-4f99d7cb81de	117129.93	2026-03-12 20:06:43.599697	117129.93	cadcc13e-585f-4462-86c4-37cb7fd87381
e804a315-a822-4480-a455-1fb0bd50d073	123928.36	2026-03-12 20:06:43.599697	123928.36	8374071d-32a7-449b-9a91-91fa2100daa5
b3a5fb51-9124-449b-8d27-435f88d4833e	125160.44	2026-03-12 20:06:43.599697	125160.44	11000ffd-b2f2-4bd2-85c7-2f71d451d48a
d518abaf-81dc-4527-960f-6b81e0e59583	129138.44	2026-03-12 20:06:43.599697	129138.44	6a774ac4-537d-435d-b5e1-d0745b360fe7
84fda3fd-7774-4203-aa33-9ff44fe14278	101849.34	2026-03-12 20:06:43.599697	101849.34	3c62f773-7dd1-4321-874c-a6512d18498d
08aace0c-8f4f-4f8a-a86c-bd0b82c2d9a3	106251.33	2026-03-12 20:06:43.599697	106251.33	8a0d0611-4b73-4505-a679-b8bc3ecccfc8
2f0fcff2-ac86-48b4-8e5f-25cad54e9b57	110804.39	2026-03-12 20:06:43.599697	110804.39	f48aacf4-e040-48d3-8c2d-e14cda388458
f387069f-b0c6-440d-b812-9e289520be7b	128278.37	2026-03-12 20:06:43.599697	128278.37	54e9b8f5-6b60-458d-a213-2319ab8b03b2
a03ee124-90a9-4071-8e36-7757e6df027c	124921.03	2026-03-12 20:06:43.599697	124921.03	c530f6d7-1dd2-440d-9d3b-b3e3040a3f86
6d0d498d-2d2f-4f13-9977-39111404a8c8	111288.45	2026-03-12 20:06:43.599697	111288.45	7b7d17d4-bb59-4752-b29d-30b510f4de74
ff5e1c0d-7df6-4391-98da-836372d52ee9	90740.38	2026-03-12 20:06:43.599697	90740.38	409c1121-66d9-4aa4-90ab-5ddd29d9f463
2b47f1b1-fca4-44d7-8493-71b40f4140cc	111674.36	2026-03-12 20:06:43.599697	111674.36	40d78ab5-b065-4ea4-81e8-0e0353e69257
7a627a81-61dc-4fcd-864d-f54b99644752	127841.25	2026-03-12 20:06:43.599697	127841.25	d99e5eb5-7bfb-46a6-970c-69024e5e056c
b28af57b-8632-4fca-87c7-a5327865465c	85286.19	2026-03-12 20:06:43.599697	85286.19	cca1f6bf-84bc-4a4b-845b-2671b24bb2eb
303fe9ac-dd88-4eb2-b1ea-b603b3440523	107290.42	2026-03-12 20:06:43.599697	107290.42	7e938650-bd15-4e1f-aad1-0fd95ee6c493
63bebab4-3c57-4ad6-9409-b7d23499fe56	121172.37	2026-03-12 20:06:43.599697	121172.37	5daceb3d-b512-44b1-9a16-0ca60f85d136
0021b04a-a770-4154-9ed2-e44bbc66d5a6	111281.35	2026-03-12 20:06:43.599697	111281.35	f3079360-0d81-4035-b13b-80a0697e2c0a
11ca5827-b79f-4a9b-bfd0-373ff76f5abf	970000.00	2026-04-07 12:12:26.37469	1290000.00	bfea94f0-7c97-49da-917d-eb78e291c41c
094197fb-e811-49ad-ac8d-26f62de6343f	105671.99	2026-03-12 20:06:43.599697	105671.99	00339d98-a6cb-497a-b968-e66a257c6e6b
5444fd86-c2e0-4590-8285-d78491a61f42	93238.89	2026-03-12 20:06:43.599697	93238.89	4f211868-2a6f-4a39-8869-5f67b45a8dbd
c3ea5a8f-df9f-45dc-9375-364dfd5a32a5	125501.52	2026-03-12 20:06:43.599697	125501.52	ef044bc6-40cd-4ade-876f-54b28c0ebd46
d9726ecb-7244-4fc3-a003-647ef407e0f8	113789.51	2026-03-12 20:06:43.599697	113789.51	8c88c060-6cbf-4f66-a7f3-7987d687b6fb
aa993c8a-b309-42da-b1b7-314ffe9ef996	98101.09	2026-03-12 20:06:43.599697	98101.09	f2efba3c-9f34-4510-9dca-ce9d61eb7d30
2bd526ea-51ec-4f4b-9b32-4352da5c215f	107522.42	2026-03-12 20:06:43.599697	107522.42	66c554cb-f242-45a8-9e60-595536e16a78
6b8d71d6-968a-4198-b5a9-59b17640aef8	99455.15	2026-03-12 20:06:43.599697	99455.15	6ae0506b-8420-468d-baa0-969b262c4502
d5865308-f5cf-4d13-b87a-972c4e514f0d	112118.56	2026-03-12 20:06:43.599697	112118.56	70e26a07-0753-4e22-b61a-0efb5a9bfba6
80df6db4-1b20-47e0-8bb7-bdb1eacd44ef	121697.62	2026-03-12 20:06:43.599697	121697.62	2374b409-ff5a-424c-bc00-c8feaae7f792
a2501837-bb42-4e07-83e7-1b88adf0e5f0	122185.94	2026-03-12 20:06:43.599697	122185.94	fde03300-ef8a-4714-b0eb-08665e562abc
68ce5661-6a2a-475c-b716-915b220ce91d	109915.35	2026-03-12 20:06:43.599697	109915.35	59e2f555-c052-4340-b069-b86ca6481a1a
b009ddc8-49a7-4966-b055-7d4f35cc5afa	129197.86	2026-03-12 20:06:43.599697	129197.86	94e81218-47b1-423e-af83-ad937b3ecb7f
edde476c-46da-4c9c-8c8c-7836b217f6af	105014.33	2026-03-12 20:06:43.599697	105014.33	b4a0f400-1871-4e07-8a51-5028456ac0fc
3d6391ff-9362-4e45-914d-52d9e64e5d3f	121422.08	2026-03-12 20:06:43.599697	121422.08	fd38072a-6c8f-4680-8b6a-fa034e8ff3f3
61ef6e46-b5ef-4587-8a53-2e2be52f24a9	95755.08	2026-03-12 20:06:43.599697	95755.08	21439295-4ef1-4f1e-9023-9174ddc42ca5
6c186620-d1bc-4506-a2eb-a2596b6b61e7	108981.47	2026-03-12 20:06:43.599697	108981.47	f42959ee-0bc5-470a-9c44-0f7bdad21d75
0804527f-ef39-488b-9b94-1b22fb4612af	107003.89	2026-03-12 20:06:43.599697	107003.89	552c93e3-c721-449c-9abf-0f9286c1267f
9301d2a2-18fb-4a07-a859-230c4ec6491a	96430.83	2026-03-12 20:06:43.599697	96430.83	0391be65-5d8e-4239-b35c-5952f8e51f19
2dea5ef2-f38d-47f6-8f10-09e6c2578a73	128709.66	2026-03-12 20:06:43.599697	128709.66	e6d7b85a-f464-43b1-b03c-0692b0c83193
7ec76f89-288a-44e6-9f03-ab17ee1ad68b	88608.96	2026-03-12 20:06:43.599697	88608.96	d7ca1e5c-9e82-4f07-9adc-f9ba67663efd
138a4e5b-9c73-4209-bf9d-59dfa7a7beb4	84499.48	2026-03-12 20:06:43.599697	84499.48	eeb598a6-b6cf-4c97-b86f-a6c4002314ba
ac56c2f8-0f18-4eef-be0c-80f7d36c51d9	92154.22	2026-03-12 20:06:43.599697	92154.22	1045468b-6b3b-4d86-ae32-545041de8574
8e63b782-a88e-4bb5-8f30-378a59297e2f	89212.82	2026-03-12 20:06:43.599697	89212.82	5b867a0c-4118-4d0d-b1e4-8e0f273b7235
568ba509-9a71-43bf-8555-9de09f0ee817	123873.87	2026-03-12 20:06:43.599697	123873.87	4283e14d-959c-4f31-b6b8-11128a79b8b1
44c7fdd8-196e-45ae-9eba-5ba877d6cec0	88314.26	2026-03-12 20:06:43.599697	88314.26	b16f7a4e-b740-4ed8-89ca-4ef8196db0b0
5093bde6-56bb-455c-b60c-ec0858005c9c	99774.01	2026-03-12 20:06:43.599697	99774.01	cd022e02-8e4a-4e4c-b7a8-21da037f0ca5
41eb1640-434b-4c13-a78b-c88a9fa60ca1	115341.77	2026-03-12 20:06:43.599697	115341.77	33661100-4065-4c77-885e-d8d3a17fcc60
1d163fe2-1d22-4e66-bbd3-5b52e50684dd	86130.31	2026-03-12 20:06:43.599697	86130.31	94202306-fe02-4f1a-94a3-355604eff6c8
8128d1d6-2cc9-4b85-96da-7148f95bf012	105071.29	2026-03-12 20:06:43.599697	105071.29	428cfefa-72f6-41f7-bf6a-b2b5fa9c6935
4e7514a1-aa74-40d7-a946-e049b8b929e3	97646.75	2026-03-12 20:06:43.599697	97646.75	56895e37-50aa-4202-8d55-d4963073ff17
a0d711c6-4f06-4a0d-ace7-d6a7938df381	124956.12	2026-03-12 20:06:43.599697	124956.12	0aa6587e-0b17-45e0-b094-8c74ab215f38
8d3d3a12-b6d3-43ad-9245-70522fb5b362	101881.71	2026-03-12 20:06:43.599697	101881.71	0835d0c2-0c53-4f97-a743-656886b1baf2
1e4e827c-9f95-4979-91b0-914a6efa588d	100918.12	2026-03-12 20:06:43.599697	100918.12	cc819a9e-14f6-4582-ba70-ff32dcc3f900
c48ef0ac-4ff7-45d3-a623-ba60c717c516	103180.83	2026-03-12 20:06:43.599697	103180.83	cb69b678-6abd-48d8-8e29-cf8bc3325fb7
2beee26f-eaba-4095-be86-e39179576114	95241.36	2026-03-12 20:06:43.599697	95241.36	515fc782-8b12-4ef7-984a-cfc02fd41967
48b31757-d052-43e0-af1d-1941c9561e75	122917.39	2026-03-12 20:06:43.599697	122917.39	37156072-66c8-4c79-9a3d-bde166652c04
1f2100ab-c86d-4e16-8f23-0dc22ebafa4a	104806.12	2026-03-12 20:06:43.599697	104806.12	6e8be8e6-fe96-446e-8ac9-da64838b142b
3b0fc340-1033-4318-aa05-6098f1f30188	99736.58	2026-03-21 11:40:46.530711	99736.58	b589a919-9bd9-4a6b-aa66-8d208a08cd60
bb5fd256-6539-4826-aec7-385336709fd3	103460.66	2026-03-12 20:06:43.599697	103460.66	583146f8-816b-465b-bbcd-edc2f436277a
55bb47f2-e745-4265-994f-f2918ac6e49e	115391.54	2026-03-12 20:06:43.599697	115391.54	86a7101b-070c-4db3-af23-6b1afa085ba2
8b592da1-da9f-455e-8301-bdcd2abe9aea	88676.74	2026-03-12 20:06:43.599697	88676.74	b5b701d8-0a84-463b-9957-72f6751c4cb6
002a7521-530c-414f-b222-495bf73a3117	94562.61	2026-03-12 20:06:43.599697	94562.61	24dadfab-3c71-41de-bf1d-533408873aa9
99ab6f1b-863d-4df2-9a00-23abed10a783	88311.86	2026-03-12 20:06:43.599697	88311.86	b6f37da9-f5b9-4e0c-886a-f35c39a0a5b8
519b86e8-fb16-404a-a2b7-15f6fb9b7b64	121723.20	2026-03-12 20:06:43.599697	121723.20	994741ff-7274-4a92-96a5-badfd9e59583
9b356e01-239a-460b-ab86-d002687c0b39	81648.47	2026-03-12 20:06:43.599697	81648.47	50d4b00a-59c0-4aa8-a4a1-d9ab6147f2ca
f6f2fb1e-ee21-4dd9-b221-8a2ce0790086	126737.51	2026-03-12 20:06:43.599697	126737.51	bccd4e17-b3e3-45a6-a714-d6a65c3f05fb
18570c16-b4c5-473b-8054-8bf746079c7d	120000.00	2026-04-07 12:22:28.243431	185000.00	d078b33b-61ea-4816-9568-c2cb6715cd2c
3e7a5b1c-965d-4806-975b-dc93b3862f78	150000.00	2026-04-07 12:39:25.510528	230000.00	eec953c6-9c71-46c7-9c18-64d3ce655208
cba6bb3f-cd57-4dd6-b983-100537b5c502	89363.71	2026-03-12 20:06:43.599697	89363.71	7018ac18-bdfb-4df4-a4ea-e076818f27dd
32ccac20-4bd2-4a37-8e3b-93369fcf98f0	127712.06	2026-03-12 20:06:43.599697	127712.06	5969560a-bbea-40d8-97dc-6b8cb02d7f9a
bbfddb83-3142-4ed8-9e2d-abd54efd2320	90529.73	2026-03-12 20:06:43.599697	90529.73	a8c90e63-286d-4c06-85fe-5fddc9caf1fa
0cb1541c-034a-433a-9337-d569b041cc99	103903.71	2026-03-12 20:06:43.599697	103903.71	ba08ee43-be8d-4766-869a-fa5ac15e048c
c404bf7d-8d7d-4441-b606-561e96b8c761	110098.62	2026-03-12 20:06:43.599697	110098.62	c90ecad0-2ec4-42a3-b09d-27a58da7e91d
a8f83650-df65-4f02-a7bb-99b4a91399bd	107081.57	2026-03-12 20:06:43.599697	107081.57	7c89bd5f-b7af-4feb-899a-6ac9730c1649
70b1c445-698c-4d4c-afa9-3e86ce9f4d1d	113715.05	2026-03-12 20:06:43.599697	113715.05	fa266696-db9b-4c50-94a0-58e68f720e0a
e441d1b2-2063-44d5-91c3-c6c4eeec528c	97476.07	2026-03-12 20:06:43.599697	97476.07	9201ab8a-2b60-400b-8e9d-9c60a92313ff
fd5a730e-034d-4696-b91e-c97554f0d5b1	114283.23	2026-03-12 20:06:43.599697	114283.23	779b3d58-3803-44a7-bb65-46c8aaceb8b7
a8f88b5b-0bf8-4ad6-9a95-08bdd4f324c3	120476.67	2026-03-12 20:06:43.599697	120476.67	cd5315a7-ed62-4b6c-ab64-befbecf21aa0
beb0c6e5-4765-4867-9bdd-08ebc8446ef2	101921.66	2026-03-12 20:06:43.599697	101921.66	9be6ed6e-ec58-418b-9b22-bd1672c5bcdb
05bfa7ab-4605-4beb-9dbc-0fb986ca740e	102960.54	2026-03-12 20:06:43.599697	102960.54	0f7390a1-a224-4a9e-b894-65de18a22c02
e7aaafd4-ef9f-46ed-93d8-6efe7bf385b3	127080.86	2026-03-12 20:06:43.599697	127080.86	bb41209e-1642-4af9-9ef5-7b2cd15de11a
f28b4c3d-d91c-4cdb-a61c-8d18c69e4566	109181.49	2026-03-12 20:06:43.599697	109181.49	d5ba4b1c-f064-4633-96bf-d54abadb4803
b052f0f6-3761-4d81-a7d6-30f1d985704d	90379.96	2026-03-12 20:06:43.599697	90379.96	57faff73-17c6-4d01-9564-c54e0d3ac937
6440efcd-6a5e-4fa2-8d95-49ac3d6fefc5	112263.05	2026-03-12 20:06:43.599697	112263.05	49b5e200-981f-464f-a771-ae9e0632cec8
7ddf95c1-b0b9-4e64-bf6f-77b87a1588a3	109298.95	2026-03-12 20:06:43.599697	109298.95	da573ba1-9178-49f9-b860-b801860dceba
de54d54d-d4fb-4d94-9d0a-2edb6b94921e	128781.77	2026-03-12 20:06:43.599697	128781.77	3deec92c-3adf-4747-81e7-a0ff51fa3888
9460d89b-0c8f-44ae-8662-79fa9fbc69c4	88155.24	2026-03-12 20:06:43.599697	88155.24	2e7f9489-6eb6-4a4a-a6fb-641bd7601c97
7365ff22-8910-4ba5-8cf5-ab9ef6c758dd	112244.08	2026-03-12 20:06:43.599697	112244.08	e9af50ad-2d33-4c20-ae9f-2bf1795480ab
6f82477b-883f-45e1-aeee-7d0e405376b0	99736.58	2026-03-12 20:06:43.599697	99736.58	b589a919-9bd9-4a6b-aa66-8d208a08cd60
266b099e-7de4-4e2d-976b-5907902cc54d	92449.96	2026-03-12 20:06:43.599697	92449.96	eb92066b-e4a6-44f4-88c1-a3fb7639d8b6
b49fe5cb-9853-4d5f-9415-55c888c8a013	82240.18	2026-03-12 20:06:43.599697	82240.18	8dfd9649-05d2-440d-8f2f-8d0cc3d13e2d
6dd4bac1-4b42-45a1-890c-d2fbb1f945f4	92500.14	2026-03-12 20:06:43.599697	92500.14	7787b613-be77-4700-8c6b-3a84701723a0
3058fb92-af59-48a8-a1a7-942657cb285e	124902.03	2026-03-12 20:06:43.599697	124902.03	8ee83952-4171-4bd4-a316-1fa72d52fa2e
7a4d3a92-b76c-46fc-873f-6dd4a2831222	87508.25	2026-03-12 20:06:43.599697	87508.25	c6485813-e74b-4490-a400-f3ad1898a3dc
d5b18587-58e3-41be-bccc-073ced1555bd	292000.00	2026-03-21 11:50:25.224297	379000.00	f4d2741c-a845-4eff-ba1c-04f065d49783
305def50-a9a6-4569-8262-0261925cd262	82094.98	2026-03-12 20:06:43.599697	82094.98	2f9015b1-de6f-49f1-b562-d22f28055dfc
7ae92710-22a5-41f7-aa81-edf5b8719fd3	180000.00	2026-04-07 12:23:20.731189	280000.00	3b1bbd8f-9cca-4c0d-86d5-b295aee2d382
c7730201-8184-4d08-abcc-bb6cf3d1af3c	1190000.00	2026-04-07 12:42:55.962318	1560000.00	e67d1049-837f-482a-8a8f-6dd74fc1b9ab
8ad7895c-eb84-4568-ad78-8701e8ce9a3e	82311.53	2026-03-12 20:06:43.599697	82311.53	063223e4-013e-411f-bd1d-a5b9d6ccb153
b20e88d1-95de-46e8-be78-87f49da6d54d	95258.64	2026-03-12 20:06:43.599697	95258.64	7f477040-1378-4467-8f8e-e3ee16fad46f
475f8cc5-3f90-4581-8067-a77d4cf97ed1	96858.13	2026-03-12 20:06:43.599697	96858.13	2ce22332-1596-4769-a4cb-7475eac37ab1
fc1c0c84-7bec-4f80-bdff-8bd65b375b15	80236.22	2026-03-12 20:06:43.599697	80236.22	4ff821d1-bc0f-4b69-a04c-cea855d18a17
5b4d360f-80ea-4a84-9b07-7cf7d2762653	301000.00	2026-03-21 11:51:04.941959	389000.00	ee380d79-fc13-4109-80a5-065d5b12572f
6bc1a88f-9dd7-4836-989b-b8d1e8a2f8ca	300000.00	2026-03-21 12:01:31.383297	459000.00	da734349-1397-4d54-89ca-98e044107c49
04b86a63-470a-4b0f-83bd-554d19a8a8f2	292000.00	2026-03-21 14:01:09.884894	379000.00	0d3b5315-2242-43cd-8e48-2ce422505f37
\.


--
-- Data for Name: product; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.product (product_id, name, description, category_id, promotion_id, slug, is_active, created_at, deleted_at, updated_at) FROM stdin;
51be70ea-bb16-413d-abd0-f45b814c2fb6	Mô hình Yuji Itadori Black Flash - Jujutsu Kaisen	Mô hình Yuji trong tư thế Black Flash, hợp tệp khách thích cảnh chiến đấu.	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	yuji-black-flash-jjk	t	2026-04-07 16:45:36.308+07	\N	\N
a3d8ae66-978d-47af-94d2-9b055653b47f	Mô hình Tanjiro Kamado Hơi Thở Mặt Trời - Thanh Gươm Diệt Quỷ	Tanjiro với hiệu ứng lửa nổi bật, hợp bán theo cặp với Rengoku.	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	tanjiro-hinokami-ds	t	2026-04-07 16:45:36.308+07	\N	\N
fef6f1ab-c32d-4f41-acac-afd4a24eedc1	Bộ standee Oshi no Ko	Bộ standee nhỏ, giá thấp nhưng rất hợp bán kèm figure.	2f0ffac6-d5a4-44ce-b19b-93c499d3d8c4	\N	oshi-no-ko-acrylic-stand	t	2026-04-07 16:54:03.070133+07	\N	\N
b658764c-858b-4dc0-8508-f29adc2e15f2	Bộ móc khóa Thanh Gươm Diệt Quỷ	Móc khóa là món add-on tốt cho đơn hàng Demon Slayer.	2f0ffac6-d5a4-44ce-b19b-93c499d3d8c4	\N	ds-metal-keychain-box	t	2026-04-07 16:54:03.070133+07	\N	\N
55ddf2f9-981e-47cc-9a01-8071e077290f	Bộ standee Jujutsu Kaisen Tập 1	Phụ kiện JJK dễ chốt đơn khi đi cùng Gojo, Yuji, Sukuna.	2f0ffac6-d5a4-44ce-b19b-93c499d3d8c4	\N	jjk-acrylic-stand-vol1	t	2026-04-07 16:54:03.070133+07	\N	\N
ac44207f-cf97-4111-b721-f612571f32aa	Gấu bông Pochita 25cm - Chainsaw Man	Pochita là SKU bền, dễ bán, hợp làm quà tặng.	7c8a5727-5030-4408-a546-2d522eff492b	\N	pochita-plush-25cm	t	2026-04-07 16:54:03.070133+07	\N	\N
0a7b6d84-4095-4799-a746-c39c9cecf174	Gấu bông Anya 28cm - Spy x Family	Gấu bông Anya bán rất chạy trong nhóm quà tặng và decor phòng.	7c8a5727-5030-4408-a546-2d522eff492b	\N	anya-plush-28cm	t	2026-04-07 16:54:03.070133+07	\N	\N
db0417ab-98f0-4cd3-92ae-a45beecc1c84	Mô hình Itachi Uchiha Akatsuki - Naruto	Itachi thuộc nhóm nhân vật luôn có nhu cầu ổn định.	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	naruto-itachi-akatsuki	t	2026-04-07 17:54:12.737973+07	\N	\N
d1fa0ec0-28af-45df-a7cd-28e8efda7afb	Mô hình Naruto Uzumaki Chế Độ Hiền Nhân - Naruto	Naruto ở trạng thái Hiền Nhân, mẫu rất dễ hút fan shonen.	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	naruto-uzumaki-sage-mode	t	2026-04-07 17:54:12.737973+07	\N	\N
53bf4cd2-7c16-454b-9bf9-64372dd62649	Mô hình Sasuke Uchiha Susanoo - Naruto	Sasuke Susanoo là mẫu đi kèm tuyệt vời cho bộ sưu tập Naruto.	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	naruto-sasuke-susanoo	t	2026-04-07 17:54:12.737973+07	\N	\N
90e53ec5-85fb-4a20-9388-c6b00b2ce9c4	Mô hình Tobio Kageyama - Haikyuu!!	Kageyama hợp bán kèm Hinata thành cặp đôi rất mạnh.	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	haikyuu-tobio-kageyama	t	2026-04-07 17:54:12.737973+07	\N	\N
7329a106-b87a-4834-aeb2-1fe20f6a5afe	Mô hình Kakashi Hatake Chidori - Naruto	Kakashi là mẫu có độ nhận diện cao, rất dễ bán theo set.	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	naruto-kakashi-chidori	t	2026-04-07 17:54:12.737973+07	\N	\N
0fe8e8e2-21c5-42a0-a2a3-eacae9b51433	Mô hình Shoyo Hinata - Haikyuu!!	Hinata bán tốt nhờ độ dễ thương và fandom thể thao anime.	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	m-hnh-shoyo-hinata-haikyuu	t	2026-04-07 17:54:12.737973+07	\N	2026-04-07 19:12:26.36524+07
8c09e2df-2da2-4869-80c1-a8610b62e52e	Figure Satoru Gojo 1/7 Scale - Jujutsu Kaisen	High demand character from Jujutsu Kaisen with battle pose display	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	figure-satoru-gojo-jujutsu-kaisen	f	2026-04-07 16:45:36.174957+07	2026-04-07 16:45:36.308+07	\N
a18e5d13-51af-471a-937a-5b297ca2edac	Figure Ryomen Sukuna King of Curses - Jujutsu Kaisen	Companion piece with Gojo for dual-character display set	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	figure-ryomen-sukuna-jujutsu-kaisen	f	2026-04-07 16:45:36.174957+07	2026-04-07 16:45:36.308+07	\N
8292e43a-8f43-47ac-9da9-188291e36375	Figure Monkey D. Luffy Gear 5 - One Piece	Best-selling modern One Piece form with cloud effect sculpt	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	figure-luffy-gear-5-one-piece	f	2026-04-07 16:45:36.174957+07	2026-04-07 16:45:36.308+07	\N
298be3df-e1f5-45b6-8f98-edacca3a3879	Figure Kyojuro Rengoku Flame Hashira - Demon Slayer	Popular Hashira release that pairs strongly with Tanjiro figures	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	figure-kyojuro-rengoku-demon-slayer	f	2026-04-07 16:45:36.174957+07	2026-04-07 16:45:36.308+07	\N
c9d21e4e-4e28-4d85-9def-b1089c57284d	Figure Tanjiro Kamado Hinokami - Demon Slayer	Core Demon Slayer protagonist figure with fire effect base	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	figure-tanjiro-kamado-demon-slayer	f	2026-04-07 16:45:36.174957+07	2026-04-07 16:45:36.308+07	\N
4ba3efcf-ea7a-467c-8812-4fb7a12cfcdf	Figure Roronoa Zoro King of Hell - One Piece	Highly related bundle candidate with Luffy Gear 5 and sword display	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	figure-zoro-king-of-hell-one-piece	f	2026-04-07 16:45:36.174957+07	2026-04-07 16:45:36.308+07	\N
b02274d1-0963-4f36-8161-6c1db9413a07	Nendoroid Anya Forger - Spy x Family	Top cute segment item and gift-friendly anime product	d800a701-2584-4124-9442-02f42b482a0d	\N	nendoroid-anya-forger-spy-family	f	2026-04-07 16:45:36.174957+07	2026-04-07 16:45:36.308+07	\N
64af9e5b-8f5b-4cf7-af94-7487f247f63a	Nendoroid Loid Forger - Spy x Family	Pairs naturally with Anya for family collection bundles	d800a701-2584-4124-9442-02f42b482a0d	\N	nendoroid-loid-forger-spy-family	f	2026-04-07 16:45:36.174957+07	2026-04-07 16:45:36.308+07	\N
f4585c44-3de6-48f4-9f38-15ce08f5bf99	Nendoroid Nezuko Kamado - Demon Slayer	Evergreen chibi item in Demon Slayer lineups	d800a701-2584-4124-9442-02f42b482a0d	\N	nendoroid-nezuko-kamado-demon-slayer	f	2026-04-07 16:45:36.174957+07	2026-04-07 16:45:36.308+07	\N
cbaf6ea0-59ab-4ad7-93aa-9a4701570ef2	Figma Levi Ackerman - Attack on Titan	Consistent high-conversion SKU in premium action segment	1c2aea7d-cd70-4493-af8b-552789c3112d	\N	figma-levi-ackerman-attack-on-titan	f	2026-04-07 16:45:36.174957+07	2026-04-07 16:45:36.308+07	\N
43d7b248-f8cb-448d-aaad-caf39ddd55a4	Figma Yuji Itadori - Jujutsu Kaisen	Action poseable figure for battle scene collectors	1c2aea7d-cd70-4493-af8b-552789c3112d	\N	figma-yuji-itadori-jujutsu-kaisen	f	2026-04-07 16:45:36.174957+07	2026-04-07 16:45:36.308+07	\N
7bafa2a7-b34a-42cd-8d0f-12092b672f7f	RG RX-93 Nu Gundam	Core Gunpla recommendation in real grade lineup	7fd37984-b1e8-4109-9b98-3604ac4ffccc	\N	rg-rx-93-nu-gundam	f	2026-04-07 16:45:36.174957+07	2026-04-07 16:45:36.308+07	\N
445985fb-46b5-43a8-b153-5743a020f549	MGEX Strike Freedom Gundam	High-ticket mecha item with strong collector demand	7fd37984-b1e8-4109-9b98-3604ac4ffccc	\N	mgex-strike-freedom-gundam	f	2026-04-07 16:45:36.174957+07	2026-04-07 16:45:36.308+07	\N
c5d7837f-a320-402a-97e9-048d94a07574	Jujutsu Kaisen Acrylic Stand Set 5pcs	Cross-sell accessory for JJK figure buyers	2f0ffac6-d5a4-44ce-b19b-93c499d3d8c4	\N	jujutsu-kaisen-acrylic-stand-set-5pcs	f	2026-04-07 16:45:36.174957+07	2026-04-07 16:45:36.308+07	\N
2c6fad65-bb84-44bc-9ced-ab93d922256e	One Piece Wanted Poster Set 12pcs	Affordable add-on item for One Piece themed baskets	2f0ffac6-d5a4-44ce-b19b-93c499d3d8c4	\N	one-piece-wanted-poster-set-12pcs	f	2026-04-07 16:45:36.174957+07	2026-04-07 16:45:36.308+07	\N
3f1f5ee8-314a-4f78-9be5-40c4462280f3	Spy x Family Plush Anya 28cm	Plush segment bestseller with broad age appeal	7c8a5727-5030-4408-a546-2d522eff492b	\N	spy-family-plush-anya-28cm	f	2026-04-07 16:45:36.174957+07	2026-04-07 16:45:36.308+07	\N
ba259e31-4a83-4ec9-a031-1182989132b5	Mô hình Yuji Itadori | JJK		203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	m-hnh-yuji-itadori-jjk	f	2026-03-20 13:44:51.691785+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
9c090414-ad99-41e6-9d98-2c8ed21c4c00	Anime Figure #4	Mô hình anime cao cấp phiên bản 4	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	anime-figure-4	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
2e23e722-6481-4fa7-9cb1-e379a0c8827f	Anime Figure #3	Mô hình anime cao cấp phiên bản 3	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	anime-figure-3	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
36a36cb9-cb70-406f-87bf-9a69792bf195	Anime Figure #6	Mô hình anime cao cấp phiên bản 6	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
9969ac8d-7610-4dc1-bfc2-537b845cc27d	Anime Figure #8	Mô hình anime cao cấp phiên bản 8	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
838e9de1-7565-4608-91fb-965299c4d933	Anime Figure #9	Mô hình anime cao cấp phiên bản 9	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
bec95242-d23c-439f-9293-ee3d5bed7ade	Anime Figure #10	Mô hình anime cao cấp phiên bản 10	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
907b5b00-7deb-48cf-92c7-0913598a4591	Anime Figure #11	Mô hình anime cao cấp phiên bản 11	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
baa1b21e-44f9-405b-b96d-c5046e474dbb	Gấu bông Totoro 35cm - Ghibli	Totoro là mẫu gấu bông kinh điển, hợp mọi lứa tuổi.	7c8a5727-5030-4408-a546-2d522eff492b	\N	gu-bng-totoro-35cm-ghibli	t	2026-04-07 16:54:03.070133+07	\N	2026-04-07 19:24:04.824638+07
d5c7fb54-906e-45cb-a6a4-f74d43749c05	Anime Figure #12	Mô hình anime cao cấp phiên bản 12	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
838d2d2d-aafa-4294-8c68-13fd593b926e	Anime Figure #14	Mô hình anime cao cấp phiên bản 14	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
f6f09011-4b52-44c4-bc07-ca99dfd0955d	Anime Figure #15	Mô hình anime cao cấp phiên bản 15	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
a457fbd7-5b87-4d85-bc3b-a5da7bc46102	Anime Figure #17	Mô hình anime cao cấp phiên bản 17	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
c21c7d39-8945-4e32-aa76-dc40661ed0dd	Anime Figure #19	Mô hình anime cao cấp phiên bản 19	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
949a3fda-ef11-430c-b3c3-2d98cf490f90	Anime Figure #37	Mô hình anime cao cấp phiên bản 37	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
a9271757-42ac-4d64-af0d-f44c30a29ceb	Anime Figure #38	Mô hình anime cao cấp phiên bản 38	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
f0782585-f54e-4145-bc24-ddb2db3de772	Anime Figure #39	Mô hình anime cao cấp phiên bản 39	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
927eb35c-eb01-4d97-a641-a5462e5dc36b	Anime Figure #2	Mô hình anime cao cấp phiên bản 2	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	anime-figure-2	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
9a100886-37ca-4298-b920-4725b885955e	Anime Figure #47	Mô hình anime cao cấp phiên bản 47	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
c08c7468-2788-4f70-b420-22616c8e4f85	Anime Figure #48	Mô hình anime cao cấp phiên bản 48	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
bbd17e1a-84d2-4fc8-a140-eda5192b7fdb	Anime Figure #49	Mô hình anime cao cấp phiên bản 49	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
f9a5b293-9a73-4cea-8151-2a80d2b2e881	Anime Figure #50	Mô hình anime cao cấp phiên bản 50	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
c82821e5-0c34-44c0-8a25-841a212d242b	Anime Figure #52	Mô hình anime cao cấp phiên bản 52	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
aa4e46a3-b4b6-4621-b240-bd78810f69f4	Anime Figure #53	Mô hình anime cao cấp phiên bản 53	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
970b9b16-f658-40d8-a8a5-0f54ebb96d9f	Anime Figure #94	Mô hình anime cao cấp phiên bản 94	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.226434+07
9b95afcd-49e5-4c1d-a9fd-51048c7a000c	Anime Figure #97	Mô hình anime cao cấp phiên bản 97	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.226434+07
f01511de-7e51-436d-bc8a-5ea867137aaf	Anime Figure #98	Mô hình anime cao cấp phiên bản 98	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.226434+07
8c76cea9-ca76-4395-b686-9ae5dde1b6cc	Anime Figure #99	Mô hình anime cao cấp phiên bản 99	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.226434+07
8c5a35ba-56f8-4609-8b03-86b0e1adc42f	Anime Figure #102	Mô hình anime cao cấp phiên bản 102	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.226434+07
aa4bbdc5-926d-4539-9482-2a4752536183	Anime Figure #104	Mô hình anime cao cấp phiên bản 104	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.226434+07
8c4cea2f-2671-4af0-a50e-fcb534490d12	Anime Figure #134	Mô hình anime cao cấp phiên bản 134	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.227429+07
eb332037-c15d-4b4a-bfde-12630eb9267e	Anime Figure #135	Mô hình anime cao cấp phiên bản 135	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.227429+07
f62f7baa-3333-4434-ab7b-39374c06a33f	Anime Figure #136	Mô hình anime cao cấp phiên bản 136	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.227429+07
8eae863e-ac70-4e3d-839d-ab0ff17fd297	Anime Figure #137	Mô hình anime cao cấp phiên bản 137	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.227429+07
f364799d-63d4-41f6-817d-aea5957093e4	Anime Figure #138	Mô hình anime cao cấp phiên bản 138	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.227429+07
ea2960f3-c1b6-461c-bceb-1c1e9937c5cb	Anime Figure #139	Mô hình anime cao cấp phiên bản 139	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.227429+07
ef3a4b66-7cd9-48ef-90bd-69fac3bfd1ef	Anime Figure #140	Mô hình anime cao cấp phiên bản 140	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.227429+07
b96d1ec1-e5e0-4e9f-8e50-5979a290827d	Anime Figure #141	Mô hình anime cao cấp phiên bản 141	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.227429+07
93ca8803-8473-40b5-8f6f-6f0e527f9e2d	Anime Figure #144	Mô hình anime cao cấp phiên bản 144	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.227429+07
ab785241-b1c1-40df-bbac-5f2c9c652a7b	Anime Figure #146	Mô hình anime cao cấp phiên bản 146	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.227429+07
be5d4cca-a9ba-4d56-87c9-d1feb483d1f6	Anime Figure #147	Mô hình anime cao cấp phiên bản 147	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.227429+07
88f8c6ef-a924-4681-840e-4a64a7652440	Anime Figure #148	Mô hình anime cao cấp phiên bản 148	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.227429+07
f6ab3540-39ba-4da7-827b-6922f026b37b	Anime Figure #176	Mô hình anime cao cấp phiên bản 176	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.229437+07
96eb8194-8532-46cf-88b8-a6ee21f22dfa	One Piece Manga	Truyện One Piece	d24c0bec-47fe-4ac2-97e7-02d50427bd8a	6e497eb8-a70b-4b39-a202-5c9d787056c9	one-piece-manga	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:46.528877+07
3d9bcd74-fcae-429e-8873-c27850e2ae14	Figure Kyojuro Rengoku Mugen Train - Demon Slayer	Rengoku ban gioi han inspired bo phim Mugen Train	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	rengoku-mugen-train-ds	t	2026-04-07 16:45:36.308+07	\N	\N
d402e740-4410-4b82-a401-f17a7c7a12c1	Figure Roronoa Zoro Enma Slash - One Piece	Zoro voi thanh Enma va hieu ung chem 3D	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	zoro-enma-slash-op	t	2026-04-07 16:45:36.308+07	\N	\N
fdc96aea-2f75-4478-94de-ee3575701889	Figure Satoru Gojo 1/7 Deluxe - Jujutsu Kaisen	Figure cao cap cua Gojo voi de hieu ung vo han	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	gojo-17-deluxe-jjk	t	2026-04-07 16:45:36.308+07	\N	\N
2224bf28-b976-490b-a6da-246919874ab5	Figure Frieren Journey End 1/7 - Frieren	Figure Frieren phong cach tinh te, ton mau pastel	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	frieren-journey-end-17	t	2026-04-07 16:45:36.308+07	\N	\N
ff93200e-f6bf-4fec-8729-d1801c2f0f8d	Figure Ryomen Sukuna Throne Ver - Jujutsu Kaisen	Sukuna pose ngai vang, phu hop trung bay doi voi Gojo	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	sukuna-throne-ver-jjk	t	2026-04-07 16:45:36.308+07	\N	\N
d42f52a5-3027-4585-925f-4472495a759d	Nendoroid Loid Forger Casual - Spy x Family	Loid ban casual de ghep cap voi Anya va Yor	d800a701-2584-4124-9442-02f42b482a0d	\N	nendo-loid-casual-sxf	t	2026-04-07 16:45:36.308+07	\N	\N
9770f3f4-40cc-47e5-9cc0-9c8fa51cf08a	Nendoroid Hitori Gotoh Stage Ver - Bocchi the Rock	Nendoroid Bocchi voi guitar va stage parts	d800a701-2584-4124-9442-02f42b482a0d	\N	nendo-bocchi-stage-btr	t	2026-04-07 16:45:36.308+07	\N	\N
4188dafe-f01b-4306-b682-30fb0782109b	Figure Luffy Gear 5 Awakening - One Piece	San pham hot nhat One Piece voi cloud effect	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	figure-luffy-gear-5-awakening-one-piece	t	2026-04-07 16:45:36.308+07	\N	2026-04-07 19:39:53.18133+07
2246ac4a-969d-46bd-af8f-c47504d62962	Nendoroid Anya Forger School Uniform - Spy x Family	Mau nendoroid Anya ban truong hoc, phu kien phong phu	d800a701-2584-4124-9442-02f42b482a0d	\N	nendo-anya-school-sxf	t	2026-04-07 16:45:36.308+07	\N	\N
ee24733f-2d3e-4800-b0af-0b8da2c7e0c1	Nendoroid Nezuko Kamado Box Ver - Demon Slayer	Nezuko phien ban hop go, item qua tang ban chay	d800a701-2584-4124-9442-02f42b482a0d	\N	nendo-nezuko-box-ds	t	2026-04-07 16:45:36.308+07	\N	\N
13119969-5b02-46b3-98f2-e8211c09bb5a	Figma Levi Ackerman Final Season - Attack on Titan	Figma Levi voi bo co dong 3D gear day du	1c2aea7d-cd70-4493-af8b-552789c3112d	\N	figma-levi-final-aot	t	2026-04-07 16:45:36.308+07	\N	\N
454962f0-f47e-47cd-977d-9ac60344bdda	Figma Asuka Langley Shikinami - Evangelion	Figma Asuka dong co khop cao cap cho fan EVA	1c2aea7d-cd70-4493-af8b-552789c3112d	\N	figma-asuka-eva	t	2026-04-07 16:45:36.308+07	\N	\N
9199fe1e-ebb4-475d-9b7b-5428d7bf4d97	Figma Yor Forger Thorn Princess - Spy x Family	Yor action figure voi vu khi kim nhon dac trung	1c2aea7d-cd70-4493-af8b-552789c3112d	\N	figma-yor-thorn-sxf	t	2026-04-07 16:45:36.308+07	\N	\N
d74dbbe2-fd59-4155-bda3-2814ed525468	MGEX Strike Freedom Gundam 1/100	MGEX premium line, phu hop khach hang cao cap	7fd37984-b1e8-4109-9b98-3604ac4ffccc	\N	mgex-strike-freedom-1100	t	2026-04-07 16:45:36.308+07	\N	\N
2b15e6e2-a6da-46ef-ab35-2476cdce7278	RG MSN-04 Sazabi 1/144	Sazabi RG doi xung voi Nu Gundam trong bo UC	7fd37984-b1e8-4109-9b98-3604ac4ffccc	\N	rg-msn04-sazabi-1144	t	2026-04-07 16:45:36.308+07	\N	\N
9e39cfe4-4bee-471b-b071-c5eb0c967fd8	RG RX-93 Nu Gundam 1/144	Gunpla RG RX-93 chi tiet cao va khung ben	7fd37984-b1e8-4109-9b98-3604ac4ffccc	\N	rg-rx93-nu-gundam-1144	t	2026-04-07 16:45:36.308+07	\N	\N
fbec44a2-b5c3-4f09-ba64-635e9dc2eac9	MG Freedom Gundam 2.0 1/100	MG Freedom 2.0 can bang tot cho fan moi choi MG	7fd37984-b1e8-4109-9b98-3604ac4ffccc	\N	mg-freedom-gundam-20	t	2026-04-07 16:45:36.308+07	\N	\N
caefd04a-a817-45c2-8de4-60d2961401a8	Demon Slayer Metal Keychain Box 8pcs	Bo keychain hop kim loai phu hop mua combo	2f0ffac6-d5a4-44ce-b19b-93c499d3d8c4	\N	metal-keychain-ds-8pcs	t	2026-04-07 16:45:36.308+07	\N	\N
63f53e67-3837-4b76-9beb-e0aca66b1201	Plush Pochita Chainsaw Man 25cm	Pochita size 25cm, chat lieu bong min	7c8a5727-5030-4408-a546-2d522eff492b	\N	plush-pochita-25cm-csm	t	2026-04-07 16:45:36.308+07	\N	\N
a71eaeb8-3d5c-4610-ad33-ec3d72a58a81	Plush Totoro Classic 35cm - Ghibli	Totoro co dien ban 35cm, giu form tot	7c8a5727-5030-4408-a546-2d522eff492b	\N	plush-totoro-35cm-ghibli	t	2026-04-07 16:45:36.308+07	\N	\N
480f2b77-8c37-42ce-bb4f-2b06d74aae09	Plush Anya Forger 28cm - Spy x Family	Thu bong Anya 28cm mem, ban qua tang rat tot	7c8a5727-5030-4408-a546-2d522eff492b	\N	plush-anya-28cm-sxf	t	2026-04-07 16:45:36.308+07	\N	\N
4d5a986f-d83b-490f-8ae7-9a74351d7459	Mô hình Seishiro Nagi - Blue Lock	Nagi có sức hút mạnh nhờ tạo hình gọn, đẹp và lạnh.	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	blue-lock-seishiro-nagi	t	2026-04-07 17:54:12.737973+07	\N	\N
ecd7d0f8-e104-4419-bed2-4d5d34a3e973	Mô hình Kenma Kozume - Haikyuu!!	Kenma là mẫu được yêu thích trong nhóm khách thích visual nhẹ.	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	haikyuu-kenma-kozume	t	2026-04-07 17:54:12.737973+07	\N	\N
0b2f3cfb-645f-48e9-b99e-aecc02d6dd81	Bộ poster Blue Lock	Bộ poster Blue Lock giúp tăng giá trị đơn hàng add-on.	2f0ffac6-d5a4-44ce-b19b-93c499d3d8c4	\N	blue-lock-poster-set	t	2026-04-07 17:54:12.737973+07	\N	\N
0bb9e845-48ab-4ede-9723-70556844cdb9	Bộ poster Naruto	Poster Naruto là phụ kiện rẻ, phù hợp bundle shonen.	2f0ffac6-d5a4-44ce-b19b-93c499d3d8c4	\N	naruto-poster-set	t	2026-04-07 17:54:12.737973+07	\N	\N
7842300a-fb77-4cf7-844c-8c3ec0d9fd9f	Bộ poster Haikyuu!!	Poster Haikyuu dễ chốt khi khách mua figure bóng chuyền.	2f0ffac6-d5a4-44ce-b19b-93c499d3d8c4	\N	haikyuu-poster-set	t	2026-04-07 17:54:12.737973+07	\N	\N
dd73990b-2427-4a52-803a-7d58737137e4	Móc khóa Totoro - Ghibli	Móc khóa Totoro là phụ kiện nhỏ nhưng bán khá đều.	2f0ffac6-d5a4-44ce-b19b-93c499d3d8c4	\N	ghibli-totoro-keyring	t	2026-04-07 17:54:12.737973+07	\N	\N
6f972491-f55d-4290-ae3f-f0a8bfb88ca8	Gấu bông Vô Diện - Ghibli	Vô Diện là món quà rất hợp với fan Ghibli thích decor.	7c8a5727-5030-4408-a546-2d522eff492b	\N	ghibli-no-face-plush	t	2026-04-07 17:54:12.737973+07	\N	\N
24347261-827e-4ccf-bb33-b8ac86bd0624	Gấu bông Kiki - Ghibli	Kiki mang tông nhẹ nhàng, hợp nhóm khách yêu Ghibli.	7c8a5727-5030-4408-a546-2d522eff492b	\N	ghibli-kiki-plush	t	2026-04-07 17:54:12.737973+07	\N	\N
78550fc5-9074-47fc-864a-ae7e58ed7cfa	Mô hình Rin Itoshi - Blue Lock	Rin Itoshi là SKU rất hợp với tệp khách thích nhân vật ngầu.	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	m-hnh-rin-itoshi-blue-lock	t	2026-04-07 17:54:12.737973+07	\N	2026-04-07 19:11:38.247889+07
8b020e65-a5e4-4104-a8cc-999f853241c9	Đế LED trưng bày 15cm	Đế LED giúp tăng giá trị trưng bày cho các mô hình cao cấp.	2f0ffac6-d5a4-44ce-b19b-93c499d3d8c4	\N	-led-trng-by-15cm	t	2026-04-07 16:45:36.308+07	\N	2026-04-07 19:22:28.194789+07
673037a3-6b01-4e29-8680-12ae507a9c57	Acrylic Stand Set Jujutsu Kaisen Vol.1	Set acrylic stand gom Gojo, Yuji, Megumi, Nobara	2f0ffac6-d5a4-44ce-b19b-93c499d3d8c4	\N	acrylic-stand-set-jujutsu-kaisen-vol1	t	2026-04-07 16:45:36.308+07	\N	2026-04-07 19:23:20.720114+07
a0c6f3ff-8c92-4ea5-baf3-1ea4a0ab1166	One Piece Wanted Poster Premium Set 12pcs	Poster wanted phong cach vintage de decor phong	2f0ffac6-d5a4-44ce-b19b-93c499d3d8c4	\N	one-piece-wanted-poster-premium-set-12pcs	t	2026-04-07 16:45:36.308+07	\N	2026-04-07 19:39:25.50189+07
e6d09067-15d2-4224-8a02-01cb5efb31c1	Nendoroid Nezuko Kamado Box Ver - Demon Slayer	Evergreen chibi figure from Demon Slayer	d800a701-2584-4124-9442-02f42b482a0d	\N	nezuko-box-ver-ds	t	2026-04-07 16:54:03.070133+07	\N	\N
205ff8f2-ed3e-422c-9fd3-f1f30aa93c0c	Figma Levi Ackerman Final Season - Attack on Titan	Articulated action figure for dynamic pose collectors	1c2aea7d-cd70-4493-af8b-552789c3112d	\N	levi-final-season-aot	t	2026-04-07 16:54:03.070133+07	\N	\N
94518508-da2e-4529-a95d-8392755e8c37	Figma Asuka Shikinami Langley - Evangelion	Classic fan-favorite from Evangelion	1c2aea7d-cd70-4493-af8b-552789c3112d	\N	asuka-shikinami-eva	t	2026-04-07 16:54:03.070133+07	\N	\N
19d0c459-de7a-4d3d-9703-b9e699d4d39e	RG MSN-04 Sazabi 1/144	Premium real grade mecha kit for UC collectors	7fd37984-b1e8-4109-9b98-3604ac4ffccc	\N	rg-sazabi-1144	t	2026-04-07 16:54:03.070133+07	\N	\N
97afedd3-83f3-4e86-93c3-779eb7464346	RG RX-93 Nu Gundam 1/144	Core Gunpla recommendation with strong market demand	7fd37984-b1e8-4109-9b98-3604ac4ffccc	\N	rg-nu-gundam-1144	t	2026-04-07 16:54:03.070133+07	\N	\N
661db1af-3665-4b2f-af5f-6704243f7fb2	MG Freedom Gundam 2.0 1/100	Reliable entry to premium master grade lineup	7fd37984-b1e8-4109-9b98-3604ac4ffccc	\N	mg-freedom-20	t	2026-04-07 16:54:03.070133+07	\N	\N
b1d21d86-f017-4506-b1eb-587d77ce26c6	Mô hình Denji Chainsaw Form - Chainsaw Man	Denji là item hot của nhóm Chainsaw Man, dễ tạo combo với Pochita.	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	denji-chainsaw-form-csm	t	2026-04-07 16:54:03.070133+07	\N	\N
6d4486ee-d9e5-451f-ba9e-f2b60aa75e3f	Mô hình Ryomen Sukuna Ngai Vương - Jujutsu Kaisen	Sukuna tạo dáng ngai vương, hợp trưng chung với Gojo và Yuji.	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	sukuna-throne-jjk	t	2026-04-07 16:54:03.070133+07	\N	\N
76331433-69f5-4d7b-9775-28f3eea17f3c	Mô hình Kyojuro Rengoku Trụ Cột Lửa - Thanh Gươm Diệt Quỷ	Rengoku là mẫu rất dễ chốt đơn nhờ độ nhận diện cao và màu sắc đẹp.	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	rengoku-flame-hashira-ds	t	2026-04-07 16:54:03.070133+07	\N	\N
7ef4ab2d-4ca7-4ab6-a881-85e764467d7b	Mô hình Satoru Gojo Bản Giải Hạn - Jujutsu Kaisen	Figure cao cấp của Gojo, hiệu ứng trưng bày mạnh và rất dễ bán theo combo.	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	gojo-infinity-void-jjk	t	2026-04-07 16:54:03.070133+07	\N	\N
4517fe71-ec3d-4ce2-8dbd-73ec784f0e3f	Mô hình Monkey D. Luffy Gear 5 - One Piece	Luffy Gear 5 là SKU ngôi sao cho nhóm khách One Piece.	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	luffy-gear-5-op	t	2026-04-07 16:54:03.070133+07	\N	\N
56c3dc86-1ca2-497f-a27a-6308347de640	Mô hình Roronoa Zoro King of Hell - One Piece	Zoro King of Hell rất hợp bán kèm với Luffy và poster One Piece.	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	zoro-king-of-hell-op	t	2026-04-07 16:54:03.070133+07	\N	\N
e7ab2ee5-9b04-4e3a-a3ce-cbcfa1349ce1	Mô hình Fern Phép Trượng - Frieren	Fern là nhân vật đi cùng Frieren rất hợp để bán theo cặp.	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	fern-staff-frieren	t	2026-04-07 16:54:03.070133+07	\N	\N
369c938e-e708-4a94-9518-58864d96dcfc	Mô hình Hoshino Ai Phiên Bản Sân Khấu - Oshi no Ko	Hoshino Ai là sản phẩm tạo nhận diện tốt cho nhóm khách idol anime.	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	hoshino-ai-stage-osk	t	2026-04-07 16:54:03.070133+07	\N	\N
d985e70e-1b91-49dc-8505-83e973d36dd3	Mô hình Power Blood Fiend - Chainsaw Man	Power tạo basket tốt khi đi cùng Denji và Pochita plush.	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	power-blood-fiend-csm	t	2026-04-07 16:54:03.070133+07	\N	\N
2dff634b-ab23-4e1c-be30-5796d70fe99e	Nendoroid Loid Forger Phiên Bản Thường - Spy x Family	Loid đi cùng Anya và Yor tạo thành bộ ba rất hợp basket family.	d800a701-2584-4124-9442-02f42b482a0d	\N	loid-casual-sxf	t	2026-04-07 16:54:03.070133+07	\N	\N
ef9a1555-3748-4a34-88da-141ab516c8d6	Nendoroid Anya Forger Đồng Phục Trường Học - Spy x Family	Anya là món quà tặng rất dễ bán nhờ độ dễ thương và độ phủ fandom cao.	d800a701-2584-4124-9442-02f42b482a0d	\N	anya-school-uniform-sxf	t	2026-04-07 16:54:03.070133+07	\N	\N
4802d325-6be9-4d7a-b78b-e7a040179eff	Figma Yor Forger Thorn Princess - Spy x Family	Yor có chất action rõ rệt, phù hợp nhóm khách thích pose linh hoạt.	1c2aea7d-cd70-4493-af8b-552789c3112d	\N	yor-thorn-princess-sxf	t	2026-04-07 16:54:03.070133+07	\N	\N
fbbe7537-e61a-4303-8096-138a89e6a40e	Bộ poster treo tường One Piece	Poster One Piece là phụ kiện giá rẻ dễ thêm vào giỏ.	2f0ffac6-d5a4-44ce-b19b-93c499d3d8c4	\N	op-wanted-poster-premium	t	2026-04-07 16:54:03.070133+07	\N	\N
37adffd7-3485-4294-a731-2d2741ff411a	Mô hình Yoichi Isagi - Blue Lock	Isagi là tâm điểm của nhóm Blue Lock, hợp basket với Nagi và Rin.	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	m-hnh-yoichi-isagi-blue-lock	t	2026-04-07 17:54:12.737973+07	\N	2026-04-07 19:10:29.668369+07
47294993-039b-4128-9f0d-eeb6362122ef	Mô hình Frieren Hành Trình Cuối - Frieren	Frieren là mẫu nhẹ nhàng, hợp tệp khách thích visual tinh tế.	203c2e06-8a4b-48fa-9807-0c498c8c4408	\N	m-hnh-frieren-hnh-trnh-cui-frieren	t	2026-04-07 16:54:03.070133+07	\N	2026-04-07 19:42:55.951675+07
de2a6f71-9bd0-4739-871a-4884f0e89216	Premium Figure 27	Limited premium anime figure series #27 with detailed sculpt and paint.	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	premium-figure-27	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.224366+07
f54e3ea9-5176-455e-87e5-aad58babae51	Premium Figure 28	Limited premium anime figure series #28 with detailed sculpt and paint.	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	premium-figure-28	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.224366+07
c81adbf1-0343-4777-a48e-5192be771d50	Premium Figure 30	Limited premium anime figure series #30 with detailed sculpt and paint.	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	premium-figure-30	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.224366+07
83d2be4c-8b4e-4d4a-90bc-95b3557af831	Premium Figure 32	Limited premium anime figure series #32 with detailed sculpt and paint.	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	premium-figure-32	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.224366+07
b9e5e558-653b-4e34-ba23-8fa6eb0f1cc2	Premium Figure 33	Limited premium anime figure series #33 with detailed sculpt and paint.	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	premium-figure-33	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.224366+07
cb567ca4-8841-49d0-aae4-0dbcc3616a2e	Premium Figure 34	Limited premium anime figure series #34 with detailed sculpt and paint.	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	premium-figure-34	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.224366+07
9f2265b3-fcc9-466c-a08c-e935466aaeaa	Premium Figure 35	Limited premium anime figure series #35 with detailed sculpt and paint.	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	premium-figure-35	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.224366+07
f76aba0b-1195-4a11-a450-aa6562b09d66	TRUYỆN DORAEMON	Đơn giản là chỉ truyện Doraemon	d24c0bec-47fe-4ac2-97e7-02d50427bd8a	\N	truyn-doraemon	t	2026-04-07 20:35:01.926614+07	\N	2026-04-07 20:35:01.926614+07
92ec0173-94fa-4a29-959d-b0baf466f83d	Premium Figure 37	Limited premium anime figure series #37 with detailed sculpt and paint.	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	premium-figure-37	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.224366+07
e42e0eb1-1c78-4920-ad50-08772660bd06	Premium Figure 39	Limited premium anime figure series #39 with detailed sculpt and paint.	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	premium-figure-39	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
e5f12052-a4f9-4707-8a53-f68330753a59	Premium Figure 40	Limited premium anime figure series #40 with detailed sculpt and paint.	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	premium-figure-40	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
7eb77e53-0610-48cb-a374-47c6d8d8a44f	Đồ chơi mô hình Pokemon cho trẻ em	Limited premium anime figure series #2 with detailed sculpt and paint.	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	-chi-m-hnh-pokemon-cho-tr-em	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
b13ad5c3-7f3b-41d3-9323-a46ff19c5318	Đồ chơi Pokemon 2	Limited premium anime figure series #3 with detailed sculpt and paint.	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	-chi-pokemon-2	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
ced65891-b117-4b68-b18a-dd7d9e83ec9e	Bộ đồ chơi mô hình chiến cơ quân sự 2025	Limited premium anime figure series #5 with detailed sculpt and paint.	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	b-chi-m-hnh-chin-c-qun-s-2025	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
7a59fcf3-1469-46d4-805a-43799dbe5068	Đồ chơi mô hình Robot Transformer	Limited premium anime figure series #6 with detailed sculpt and paint.	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	-chi-m-hnh-robot-transformer	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
fa7cf03f-d82a-4324-aaa4-e55739875714	Đồ chơi mô hình OnePiece 2	Limited premium anime figure series #7 with detailed sculpt and paint.	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	-chi-m-hnh-onepiece-2	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
d8778022-5770-4019-b365-8217325c05dc	Mô hình Jujutsu Kaisen | Kenjaku	Limited premium anime figure series #8 with detailed sculpt and paint.	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	m-hnh-jujutsu-kaisen-kenjaku	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
a0e84a08-9854-4ed8-aa8a-4ecf6436162c	Anime Figure #56	Mô hình anime cao cấp phiên bản 56	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
83434d78-28b9-401d-852c-1e871f86d1b2	Anime Figure #57	Mô hình anime cao cấp phiên bản 57	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
df48e0e6-3ab2-4de3-94a7-7ae5061fdefa	Anime Figure #60	Mô hình anime cao cấp phiên bản 60	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
f8fcdc1b-77e7-4868-bdf3-870b6a6e5731	Anime Figure #61	Mô hình anime cao cấp phiên bản 61	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
94f7d70b-7d9e-48db-9faa-b007e2cc4d6c	Anime Figure #62	Mô hình anime cao cấp phiên bản 62	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
779e55f8-fedf-4039-954f-9203060e9037	Anime Figure #65	Mô hình anime cao cấp phiên bản 65	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
d013c2aa-6426-4c0c-9e0f-2c3a5afcbf90	Anime Figure #66	Mô hình anime cao cấp phiên bản 66	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.225414+07
d8e711f4-b886-42f8-abf8-f285de766d63	Anime Figure #68	Mô hình anime cao cấp phiên bản 68	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.226434+07
efcda465-4ce7-404d-886d-ac8fec0ed9c9	Anime Figure #71	Mô hình anime cao cấp phiên bản 71	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.226434+07
b9c34239-8bea-478f-a829-b31efaaaa3aa	Anime Figure #72	Mô hình anime cao cấp phiên bản 72	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.226434+07
99dc222b-fec5-4ec7-8b4e-dbe457291ada	Anime Figure #74	Mô hình anime cao cấp phiên bản 74	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.226434+07
c9cddefd-8e00-487e-82d1-89efdbb1274e	Anime Figure #76	Mô hình anime cao cấp phiên bản 76	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.226434+07
af795eb1-3b1d-46bf-82e8-62253a063ff1	Anime Figure #78	Mô hình anime cao cấp phiên bản 78	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.226434+07
882e8c94-984c-4954-a786-8ce002a65430	Anime Figure #82	Mô hình anime cao cấp phiên bản 82	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.226434+07
7034da90-4086-4a5e-ac76-97d63a14dd68	Anime Figure #83	Mô hình anime cao cấp phiên bản 83	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.226434+07
8f6c4474-2d6e-4b89-b9b2-997d76b0548f	Anime Figure #84	Mô hình anime cao cấp phiên bản 84	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.226434+07
e6d2218b-6d5f-4be1-a339-2a0b3f13e5ba	Anime Figure #85	Mô hình anime cao cấp phiên bản 85	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.226434+07
b6e07c3b-34cf-4130-8dd3-c0ad1d012f1f	Anime Figure #86	Mô hình anime cao cấp phiên bản 86	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.226434+07
c1b1acb9-0f6f-464c-bd33-dff0079a8da2	Anime Figure #87	Mô hình anime cao cấp phiên bản 87	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.226434+07
e594c70d-1d9d-4972-96f0-782046a859d0	Anime Figure #88	Mô hình anime cao cấp phiên bản 88	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.226434+07
81fcc76f-3302-4d3c-b1b3-4737cb6485ad	Anime Figure #91	Mô hình anime cao cấp phiên bản 91	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.226434+07
f5210dba-3ce6-4657-9031-71b6a02f11be	Anime Figure #105	Mô hình anime cao cấp phiên bản 105	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.226434+07
a68042fb-dcd4-4e18-a770-6c7f5a433314	Anime Figure #106	Mô hình anime cao cấp phiên bản 106	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.226434+07
9df7c782-53ea-465c-a18a-b455d2d1d0a3	Anime Figure #108	Mô hình anime cao cấp phiên bản 108	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.226434+07
c40547a4-b3c5-476f-98fd-7df9ccae7318	Anime Figure #109	Mô hình anime cao cấp phiên bản 109	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.226434+07
e18f3f88-b554-4c82-a22a-c4ac7114596e	Anime Figure #110	Mô hình anime cao cấp phiên bản 110	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.226434+07
e26b8664-a3e9-4dba-89dc-f7f78c03a940	Anime Figure #112	Mô hình anime cao cấp phiên bản 112	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.226434+07
e75e6291-1373-4112-9e1e-bfe5251b388c	Anime Figure #114	Mô hình anime cao cấp phiên bản 114	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.226434+07
fde03ae1-fbeb-49d1-963c-42e1613b11f6	Anime Figure #116	Mô hình anime cao cấp phiên bản 116	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.226434+07
7ad5841c-84bd-405e-91ec-6b1bb7126526	Anime Figure #117	Mô hình anime cao cấp phiên bản 117	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.226434+07
a1bcaffd-8a42-4bad-a7e9-f0dcc7d5c542	Anime Figure #118	Mô hình anime cao cấp phiên bản 118	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.226434+07
e2c7802f-913c-44a5-ac45-9f77ae52c086	Anime Figure #119	Mô hình anime cao cấp phiên bản 119	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.226434+07
c700e20b-a36c-4288-8430-cc1bd0ad8cc5	Anime Figure #120	Mô hình anime cao cấp phiên bản 120	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.227429+07
ab169a60-40fe-48c9-9fbb-babcb06af4b7	Anime Figure #121	Mô hình anime cao cấp phiên bản 121	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.227429+07
c97b0332-986f-4e3c-ac98-db4be8e09c6a	Anime Figure #122	Mô hình anime cao cấp phiên bản 122	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.227429+07
a9f33260-4828-4f45-ba9e-e32d11e87b35	Anime Figure #124	Mô hình anime cao cấp phiên bản 124	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.227429+07
c0431101-4f68-4218-b0eb-9cc3afa3f8c9	Anime Figure #128	Mô hình anime cao cấp phiên bản 128	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.227429+07
932ca019-ae8f-460a-8f86-2e7a21e6e683	Anime Figure #130	Mô hình anime cao cấp phiên bản 130	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.227429+07
8056d464-5204-4534-a8d4-fbdd5cb5cd7e	Anime Figure #132	Mô hình anime cao cấp phiên bản 132	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.227429+07
bf39a65e-e11f-44b3-8edb-bc883368dc5d	Anime Figure #164	Mô hình anime cao cấp phiên bản 164	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.227429+07
f937bdf7-84a4-4be9-ab4b-01afd8f8c9d0	Anime Figure #166	Mô hình anime cao cấp phiên bản 166	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.227429+07
87abe156-f656-456c-b62f-53c7a92b59e7	Premium Figure 26	Limited premium anime figure series #26 with detailed sculpt and paint.	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	premium-figure-26	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.227429+07
d25bfbd5-55e4-4e04-91e0-0b1343157fac	Anime Figure #172	Mô hình anime cao cấp phiên bản 172	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.227429+07
7fcf39e8-53f8-4adf-984f-d7b401a84c7d	Anime Figure #180	Mô hình anime cao cấp phiên bản 180	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.227429+07
78b9918d-5931-4491-a37b-7315f7f8bda2	Anime Figure #181	Mô hình anime cao cấp phiên bản 181	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.227429+07
fecf1925-ca8b-4df4-a073-227f1ad3754d	Anime Figure #184	Mô hình anime cao cấp phiên bản 184	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.227429+07
e961664c-c598-4382-9c5e-651b4250659b	Anime Figure #189	Mô hình anime cao cấp phiên bản 189	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.228421+07
ee09f827-28c5-4dd3-9c94-5c597f8b1da9	Anime Figure #190	Mô hình anime cao cấp phiên bản 190	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.228421+07
aefeb232-86b7-4a12-a727-f3490d4ac1ca	Anime Figure #193	Mô hình anime cao cấp phiên bản 193	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.228421+07
cb456fa8-3207-4a92-bde6-baad53599e4a	Anime Figure #41	Mô hình anime cao cấp phiên bản 41	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.228421+07
9813c4f7-2d9c-4feb-a188-f9ec317caf40	Anime Figure #44	Mô hình anime cao cấp phiên bản 44	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.228421+07
a9e1ffa1-db62-4661-9371-3361caed126e	Premium Figure 20	Limited premium anime figure series #20 with detailed sculpt and paint.	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	premium-figure-20	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.228421+07
b399cef0-9653-4674-88d8-6146755779d2	Đồ chơi lắp ráp đu quay bằng gỗ cho trẻ em	Limited premium anime figure series #4 with detailed sculpt and paint.	4152600e-72c0-423c-8045-81bbf5b4d5f3	289dfe76-a450-4bb9-9d5e-f373a513e773	-chi-lp-rp-u-quay-bng-g-cho-tr-em	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.228421+07
5b2fee14-c35e-49bc-888b-9a06247b04da	Sasuke Figure	Mô hình Sasuke	4152600e-72c0-423c-8045-81bbf5b4d5f3	289dfe76-a450-4bb9-9d5e-f373a513e773	sasuke-figure	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.228421+07
b904ccfb-be04-4443-b570-e905b5343a9a	Premium Figure 14	Limited premium anime figure series #14 with detailed sculpt and paint.	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	premium-figure-14	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.228421+07
1e43e68d-f824-402a-865e-8eeec260c036	Premium Figure 15	Limited premium anime figure series #15 with detailed sculpt and paint.	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	premium-figure-15	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.228421+07
7a2ae588-a07e-4e3e-a5d4-e209cc69f6ee	Premium Figure 16	Limited premium anime figure series #16 with detailed sculpt and paint.	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	premium-figure-16	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.228421+07
db7649ac-3279-42e7-b016-5ea869483cc5	Premium Figure 23	Limited premium anime figure series #23 with detailed sculpt and paint.	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	premium-figure-23	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.228421+07
84003aef-e4bc-45d9-a30b-80b29bc99ccf	Premium Figure 24	Limited premium anime figure series #24 with detailed sculpt and paint.	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	premium-figure-24	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.228421+07
6732acc7-ba3b-4dd7-be4c-663d1e63d85b	Naruto Figure	Mô hình Naruto	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	naruto-figure	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.228421+07
82d97082-23de-4ad8-ad2f-af48af77edc4	Anime Figure #5	Mô hình anime cao cấp phiên bản 5	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	anime-figure-5	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.228421+07
9800d477-4156-4975-8e61-48957f513893	Anime Figure #1	Mô hình anime cao cấp phiên bản 1	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	anime-figure-1	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.228421+07
7ff1ce71-8b56-46ec-8a82-7294feea407d	Premium Figure 9	Limited premium anime figure series #9 with detailed sculpt and paint.	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	premium-figure-9	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.228421+07
719a35a0-7311-4462-9099-88d7615f57f9	Premium Figure 10	Limited premium anime figure series #10 with detailed sculpt and paint.	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	premium-figure-10	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.228421+07
753531d4-5115-4757-b043-aa79d207ccfa	Premium Figure 11	Limited premium anime figure series #11 with detailed sculpt and paint.	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	premium-figure-11	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.228421+07
e80065fa-2aa1-416e-8d9b-fdb890ab69b3	Anime Figure #22	Mô hình anime cao cấp phiên bản 22	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.228421+07
b4764a83-7ded-4fa8-abc7-824b237d18cd	Anime Figure #23	Mô hình anime cao cấp phiên bản 23	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.228421+07
fdcab5be-19c5-41ca-a246-c8272362dbfa	Anime Figure #27	Mô hình anime cao cấp phiên bản 27	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.228421+07
97b81ae0-4be6-4f95-ab0f-e0d42014e359	Anime Figure #28	Mô hình anime cao cấp phiên bản 28	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.228421+07
9e09edfc-8e0b-477d-a5c8-d0245a0c62ca	Anime Figure #29	Mô hình anime cao cấp phiên bản 29	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.228421+07
8c9c101f-e743-406a-afac-3212c3f77b51	Anime Figure #30	Mô hình anime cao cấp phiên bản 30	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.228421+07
dc2e7d04-21b1-4f57-9b00-fd6166ecb61e	Anime Figure #31	Mô hình anime cao cấp phiên bản 31	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.228421+07
7aca3c35-d9fb-481a-9472-f7ee5e50acef	Anime Figure #32	Mô hình anime cao cấp phiên bản 32	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.228421+07
84b88436-0107-47fa-beab-05a3b4ea9a1e	Anime Figure #33	Mô hình anime cao cấp phiên bản 33	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.228421+07
dc12d1f0-f54b-41c6-a95e-f072ec21cddc	Anime Figure #36	Mô hình anime cao cấp phiên bản 36	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.228421+07
edaca912-5f41-4dda-b254-5fa738e544a5	Anime Figure #153	Mô hình anime cao cấp phiên bản 153	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.228421+07
a154193b-175f-4ca9-b5cb-9523cc8f29d5	Anime Figure #158	Mô hình anime cao cấp phiên bản 158	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.229437+07
db5cb0f6-abe4-468c-9081-4ce431e1628b	Anime Figure #160	Mô hình anime cao cấp phiên bản 160	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.229437+07
91184985-1094-48fa-b08a-6e8920547ee5	Anime Figure #161	Mô hình anime cao cấp phiên bản 161	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.229437+07
fedf8cdb-4fc9-4f5f-871b-fea26a228745	Anime Figure #173	Mô hình anime cao cấp phiên bản 173	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.229437+07
79b60802-52c4-4d0a-9038-8a8b7481fd46	Anime Figure #174	Mô hình anime cao cấp phiên bản 174	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.229437+07
91683c3b-b743-45b1-af6e-d99d5420c5ce	Truyện tranh - Truyện ngắn Doraemon Tập 1	Mô hình anime cao cấp phiên bản 177	d24c0bec-47fe-4ac2-97e7-02d50427bd8a	6e497eb8-a70b-4b39-a202-5c9d787056c9	truyn-tranh-truyn-ngn-doraemon-tp-1	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:46.528877+07
9a40364a-9e09-4b19-97d6-3f0e9349d930	Anime Figure #196	Mô hình anime cao cấp phiên bản 196	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.229437+07
a4815ec8-0c2c-4e6b-a988-9740d5e64550	Anime Figure #197	Mô hình anime cao cấp phiên bản 197	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.229437+07
758e35c6-e374-4a3c-b1c2-e2d9d05ea3b2	Anime Figure #199	Mô hình anime cao cấp phiên bản 199	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.229437+07
f53d77e9-f26c-40ef-8cbe-2d08d991adf0	Anime Figure #200	Mô hình anime cao cấp phiên bản 200	203c2e06-8a4b-48fa-9807-0c498c8c4408	289dfe76-a450-4bb9-9d5e-f373a513e773	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	2026-04-04 19:19:26.229437+07
\.


--
-- Data for Name: product_recommendation; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.product_recommendation (id, confidence, product_id, recommended_product_id, source, lift, created_at) FROM stdin;
749744e0-92f0-4c80-9561-371ab45c54a5	1	4188dafe-f01b-4306-b682-30fb0782109b	a0c6f3ff-8c92-4ea5-baf3-1ea4a0ab1166	ORDER	27.5	2026-04-07 20:29:32.167726
c2ee0819-c96f-41ad-bef3-5a5bfa46409e	1	a0c6f3ff-8c92-4ea5-baf3-1ea4a0ab1166	4188dafe-f01b-4306-b682-30fb0782109b	ORDER	27.5	2026-04-07 20:29:32.167726
5673320c-1453-48a1-ba53-4329440c14ca	1	4188dafe-f01b-4306-b682-30fb0782109b	d402e740-4410-4b82-a401-f17a7c7a12c1	ORDER	27.5	2026-04-07 20:29:32.167726
3d246186-4267-4db6-a8fd-68d445985514	1	d402e740-4410-4b82-a401-f17a7c7a12c1	4188dafe-f01b-4306-b682-30fb0782109b	ORDER	27.5	2026-04-07 20:29:32.167726
723e98f6-6301-47b8-86c8-6803f98f327e	1	a0c6f3ff-8c92-4ea5-baf3-1ea4a0ab1166	d402e740-4410-4b82-a401-f17a7c7a12c1	ORDER	27.5	2026-04-07 20:29:32.167726
49349523-b3ba-49e5-8b02-b0120e8922fd	1	d402e740-4410-4b82-a401-f17a7c7a12c1	a0c6f3ff-8c92-4ea5-baf3-1ea4a0ab1166	ORDER	27.5	2026-04-07 20:29:32.167726
12d53e3e-9278-49ba-ab8f-ddb4260cd218	1	5b2fee14-c35e-49bc-888b-9a06247b04da	6732acc7-ba3b-4dd7-be4c-663d1e63d85b	ORDER	6.875	2026-04-07 20:29:32.167726
bfd66463-ab9e-44ae-b2ea-64ce41b594fe	1	5b2fee14-c35e-49bc-888b-9a06247b04da	96eb8194-8532-46cf-88b8-a6ee21f22dfa	ORDER	11	2026-04-07 20:29:32.167726
c5eb16e3-1bfe-4b3d-a5fc-0a0229c93f9f	1	96eb8194-8532-46cf-88b8-a6ee21f22dfa	5b2fee14-c35e-49bc-888b-9a06247b04da	ORDER	11	2026-04-07 20:29:32.167726
741e76bb-f339-4816-94c5-238aa69ced79	1	96eb8194-8532-46cf-88b8-a6ee21f22dfa	6732acc7-ba3b-4dd7-be4c-663d1e63d85b	ORDER	6.875	2026-04-07 20:29:32.167726
f0673a4c-94da-4e19-a070-ecb5afd1072d	1	927eb35c-eb01-4d97-a641-a5462e5dc36b	9800d477-4156-4975-8e61-48957f513893	ORDER	7.8571	2026-04-07 20:29:32.167726
fd846256-455b-48fc-8227-18406a8375c3	1	0b2f3cfb-645f-48e9-b99e-aecc02d6dd81	37adffd7-3485-4294-a731-2d2741ff411a	ORDER	27.5	2026-04-07 20:29:32.167726
7035f4e2-d452-4013-a940-111784080a6d	1	37adffd7-3485-4294-a731-2d2741ff411a	0b2f3cfb-645f-48e9-b99e-aecc02d6dd81	ORDER	27.5	2026-04-07 20:29:32.167726
2602c111-acf3-4987-b343-ee1bdde14c87	1	51be70ea-bb16-413d-abd0-f45b814c2fb6	55ddf2f9-981e-47cc-9a01-8071e077290f	ORDER	18.3333	2026-04-07 20:29:32.167726
e9f5318d-4639-4c77-b349-e2b0176788f0	1	55ddf2f9-981e-47cc-9a01-8071e077290f	51be70ea-bb16-413d-abd0-f45b814c2fb6	ORDER	18.3333	2026-04-07 20:29:32.167726
44c8a2d1-97cd-4d36-ab55-8e1ed4748ebf	1	55ddf2f9-981e-47cc-9a01-8071e077290f	7ef4ab2d-4ca7-4ab6-a881-85e764467d7b	ORDER	18.3333	2026-04-07 20:29:32.167726
2e76774c-8c56-4acb-848a-3ceb60769758	1	7ef4ab2d-4ca7-4ab6-a881-85e764467d7b	55ddf2f9-981e-47cc-9a01-8071e077290f	ORDER	18.3333	2026-04-07 20:29:32.167726
28a5cc26-dda9-410d-990b-2be380f9f689	1	51be70ea-bb16-413d-abd0-f45b814c2fb6	7ef4ab2d-4ca7-4ab6-a881-85e764467d7b	ORDER	18.3333	2026-04-07 20:29:32.167726
a680ce9e-9a11-485d-8dfe-2d16f3a931a3	1	7ef4ab2d-4ca7-4ab6-a881-85e764467d7b	51be70ea-bb16-413d-abd0-f45b814c2fb6	ORDER	18.3333	2026-04-07 20:29:32.167726
18097ff6-84ff-4fb5-bf6f-eefbea9ad57e	1	d74dbbe2-fd59-4155-bda3-2814ed525468	8b020e65-a5e4-4104-a8cc-999f853241c9	ORDER	9.1667	2026-04-07 20:29:32.167726
a2879cbe-2866-4623-851d-1368227566ff	1	36a36cb9-cb70-406f-87bf-9a69792bf195	9c090414-ad99-41e6-9d98-2c8ed21c4c00	ORDER	6.875	2026-04-07 20:29:32.167726
38a53ae0-1166-48a3-9cfc-21e9bef5a92c	1	ac44207f-cf97-4111-b721-f612571f32aa	b1d21d86-f017-4506-b1eb-587d77ce26c6	ORDER	27.5	2026-04-07 20:29:32.167726
50485833-71e1-4781-9c6b-024c8dba453a	1	b1d21d86-f017-4506-b1eb-587d77ce26c6	ac44207f-cf97-4111-b721-f612571f32aa	ORDER	27.5	2026-04-07 20:29:32.167726
f15ff5ee-fc98-4dad-923b-25e830a383a2	1	ac44207f-cf97-4111-b721-f612571f32aa	d985e70e-1b91-49dc-8505-83e973d36dd3	ORDER	27.5	2026-04-07 20:29:32.167726
1e606746-a273-4d51-a81c-667a4010a04a	1	d985e70e-1b91-49dc-8505-83e973d36dd3	ac44207f-cf97-4111-b721-f612571f32aa	ORDER	27.5	2026-04-07 20:29:32.167726
7606d677-1ac4-4c7a-afd3-fa1cffc117bc	1	b1d21d86-f017-4506-b1eb-587d77ce26c6	d985e70e-1b91-49dc-8505-83e973d36dd3	ORDER	27.5	2026-04-07 20:29:32.167726
2b1eef6a-af5e-4650-90a6-0b3acb8ae191	1	d985e70e-1b91-49dc-8505-83e973d36dd3	b1d21d86-f017-4506-b1eb-587d77ce26c6	ORDER	27.5	2026-04-07 20:29:32.167726
89bb54e0-b302-49dc-a44b-cf0d608b4706	1	673037a3-6b01-4e29-8680-12ae507a9c57	51be70ea-bb16-413d-abd0-f45b814c2fb6	ORDER	18.3333	2026-04-07 20:29:32.167726
fe07b43f-9e45-41c0-94bc-465fb0fc51de	1	673037a3-6b01-4e29-8680-12ae507a9c57	fdc96aea-2f75-4478-94de-ee3575701889	ORDER	27.5	2026-04-07 20:29:32.167726
f99fc370-018c-428e-bdbe-b194231e0919	1	fdc96aea-2f75-4478-94de-ee3575701889	673037a3-6b01-4e29-8680-12ae507a9c57	ORDER	27.5	2026-04-07 20:29:32.167726
af650099-707a-4841-9d43-7332f9ea8797	1	fdc96aea-2f75-4478-94de-ee3575701889	51be70ea-bb16-413d-abd0-f45b814c2fb6	ORDER	18.3333	2026-04-07 20:29:32.167726
4e98282c-d826-42a9-a047-0ee5924734e6	1	2dff634b-ab23-4e1c-be30-5796d70fe99e	ef9a1555-3748-4a34-88da-141ab516c8d6	ORDER	18.3333	2026-04-07 20:29:32.167726
78857fb6-566a-4f2c-9117-02991f391bfd	1	ef9a1555-3748-4a34-88da-141ab516c8d6	2dff634b-ab23-4e1c-be30-5796d70fe99e	ORDER	18.3333	2026-04-07 20:29:32.167726
b31de33e-4fa3-4554-ab2b-c67d54028f45	1	0fe8e8e2-21c5-42a0-a2a3-eacae9b51433	7842300a-fb77-4cf7-844c-8c3ec0d9fd9f	ORDER	27.5	2026-04-07 20:29:32.167726
d106b735-7d4c-4ebb-9d39-cad8e7c1fc19	1	7842300a-fb77-4cf7-844c-8c3ec0d9fd9f	0fe8e8e2-21c5-42a0-a2a3-eacae9b51433	ORDER	27.5	2026-04-07 20:29:32.167726
1ed51ef2-c5b8-4fca-be8a-9dfa5189f124	1	76331433-69f5-4d7b-9775-28f3eea17f3c	a3d8ae66-978d-47af-94d2-9b055653b47f	ORDER	11	2026-04-07 20:29:32.167726
289803b7-9bbd-4622-a0cd-c042582b1404	1	76331433-69f5-4d7b-9775-28f3eea17f3c	b658764c-858b-4dc0-8508-f29adc2e15f2	ORDER	27.5	2026-04-07 20:29:32.167726
3a1ee7be-cd00-4df8-8080-9588aa3bec0b	1	b658764c-858b-4dc0-8508-f29adc2e15f2	76331433-69f5-4d7b-9775-28f3eea17f3c	ORDER	27.5	2026-04-07 20:29:32.167726
1edd23fa-86d2-4768-bb6e-c3f08772f6e0	1	b658764c-858b-4dc0-8508-f29adc2e15f2	a3d8ae66-978d-47af-94d2-9b055653b47f	ORDER	11	2026-04-07 20:29:32.167726
4f56d561-4470-462a-bfc9-359a63adf8e6	1	82d97082-23de-4ad8-ad2f-af48af77edc4	9c090414-ad99-41e6-9d98-2c8ed21c4c00	ORDER	6.875	2026-04-07 20:29:32.167726
92bc72ae-5307-44db-ab0b-da8270ce8118	1	2e23e722-6481-4fa7-9cb1-e379a0c8827f	82d97082-23de-4ad8-ad2f-af48af77edc4	ORDER	11	2026-04-07 20:29:32.167726
43a3ea4b-7a77-498d-866c-4f27924f909b	1	2e23e722-6481-4fa7-9cb1-e379a0c8827f	9c090414-ad99-41e6-9d98-2c8ed21c4c00	ORDER	6.875	2026-04-07 20:29:32.167726
205fd4f1-7b25-4f8e-8d43-a07211f26bd9	1	47294993-039b-4128-9f0d-eeb6362122ef	baa1b21e-44f9-405b-b96d-c5046e474dbb	ORDER	27.5	2026-04-07 20:29:32.167726
82d364f9-4235-4b8e-bd23-33892990aa3d	1	baa1b21e-44f9-405b-b96d-c5046e474dbb	47294993-039b-4128-9f0d-eeb6362122ef	ORDER	27.5	2026-04-07 20:29:32.167726
eff077e7-3577-4786-bb36-32e921c8cece	1	47294993-039b-4128-9f0d-eeb6362122ef	e7ab2ee5-9b04-4e3a-a3ce-cbcfa1349ce1	ORDER	27.5	2026-04-07 20:29:32.167726
06471d0b-868e-48f7-896b-cd4a2aa95a06	1	e7ab2ee5-9b04-4e3a-a3ce-cbcfa1349ce1	47294993-039b-4128-9f0d-eeb6362122ef	ORDER	27.5	2026-04-07 20:29:32.167726
8acc1111-e49e-4577-8220-f34fdeee9c4b	1	baa1b21e-44f9-405b-b96d-c5046e474dbb	e7ab2ee5-9b04-4e3a-a3ce-cbcfa1349ce1	ORDER	27.5	2026-04-07 20:29:32.167726
1469eb0a-9c25-4baa-98f9-e8f4bca1d3cf	1	e7ab2ee5-9b04-4e3a-a3ce-cbcfa1349ce1	baa1b21e-44f9-405b-b96d-c5046e474dbb	ORDER	27.5	2026-04-07 20:29:32.167726
9422ce2e-5b2c-41fa-9436-b42b497d2052	1	caefd04a-a817-45c2-8de4-60d2961401a8	a3d8ae66-978d-47af-94d2-9b055653b47f	ORDER	11	2026-04-07 20:29:32.167726
326e7667-c574-4f0c-ba30-994eb634591f	1	4517fe71-ec3d-4ce2-8dbd-73ec784f0e3f	56c3dc86-1ca2-497f-a27a-6308347de640	ORDER	18.3333	2026-04-07 20:29:32.167726
b78017e8-7ed9-414e-876f-ee164446cc69	1	56c3dc86-1ca2-497f-a27a-6308347de640	4517fe71-ec3d-4ce2-8dbd-73ec784f0e3f	ORDER	18.3333	2026-04-07 20:29:32.167726
de4dfaaa-305f-4d1d-8998-dd6bba120182	1	fbbe7537-e61a-4303-8096-138a89e6a40e	4517fe71-ec3d-4ce2-8dbd-73ec784f0e3f	ORDER	18.3333	2026-04-07 20:29:32.167726
0f48c93c-0335-46ca-a7f9-d9cfb87f701c	1	fbbe7537-e61a-4303-8096-138a89e6a40e	56c3dc86-1ca2-497f-a27a-6308347de640	ORDER	18.3333	2026-04-07 20:29:32.167726
f1d291da-8ccd-4cdd-aba8-ecedffcb538e	0.8	82d97082-23de-4ad8-ad2f-af48af77edc4	2e23e722-6481-4fa7-9cb1-e379a0c8827f	ORDER	11	2026-04-07 20:29:32.167726
17a1a3d0-3c32-417a-9afb-cb42fb4acb72	0.6667	51be70ea-bb16-413d-abd0-f45b814c2fb6	673037a3-6b01-4e29-8680-12ae507a9c57	ORDER	18.3333	2026-04-07 20:29:32.167726
16387183-3759-4da0-95ea-29a953d9a60f	0.6667	51be70ea-bb16-413d-abd0-f45b814c2fb6	fdc96aea-2f75-4478-94de-ee3575701889	ORDER	18.3333	2026-04-07 20:29:32.167726
c5de5a96-3b34-4401-a7e0-d8488953f76e	0.6667	4517fe71-ec3d-4ce2-8dbd-73ec784f0e3f	8b020e65-a5e4-4104-a8cc-999f853241c9	ORDER	6.1111	2026-04-07 20:29:32.167726
24f8e3d7-9316-48d7-9d55-e8e1e8fcc6e7	0.6667	56c3dc86-1ca2-497f-a27a-6308347de640	8b020e65-a5e4-4104-a8cc-999f853241c9	ORDER	6.1111	2026-04-07 20:29:32.167726
c7bc9abb-b75c-4bbf-ad25-334b8f462f03	0.6667	4517fe71-ec3d-4ce2-8dbd-73ec784f0e3f	fbbe7537-e61a-4303-8096-138a89e6a40e	ORDER	18.3333	2026-04-07 20:29:32.167726
870cdd55-24d1-4577-9a57-b335a6ee69ab	0.6667	56c3dc86-1ca2-497f-a27a-6308347de640	fbbe7537-e61a-4303-8096-138a89e6a40e	ORDER	18.3333	2026-04-07 20:29:32.167726
acb3def9-d12e-44db-8848-b7f6add7eed1	0.625	6732acc7-ba3b-4dd7-be4c-663d1e63d85b	5b2fee14-c35e-49bc-888b-9a06247b04da	ORDER	6.875	2026-04-07 20:29:32.167726
c35cb247-9c46-4a35-8d84-f3beb77d6691	0.625	6732acc7-ba3b-4dd7-be4c-663d1e63d85b	96eb8194-8532-46cf-88b8-a6ee21f22dfa	ORDER	6.875	2026-04-07 20:29:32.167726
73dadad8-79aa-4ff2-916a-a0a5e13c86df	0.625	9c090414-ad99-41e6-9d98-2c8ed21c4c00	82d97082-23de-4ad8-ad2f-af48af77edc4	ORDER	6.875	2026-04-07 20:29:32.167726
6aaa50bf-fc38-4ad3-b45c-5101b591f97b	0.5714	9800d477-4156-4975-8e61-48957f513893	6732acc7-ba3b-4dd7-be4c-663d1e63d85b	ORDER	3.9286	2026-04-07 20:29:32.167726
de6d0e25-c6e3-49e1-9f8f-3267b8b01b22	0.5714	9800d477-4156-4975-8e61-48957f513893	927eb35c-eb01-4d97-a641-a5462e5dc36b	ORDER	7.8571	2026-04-07 20:29:32.167726
437aeae0-edaa-48d1-a56e-fabe2a272211	0.5	6732acc7-ba3b-4dd7-be4c-663d1e63d85b	9800d477-4156-4975-8e61-48957f513893	ORDER	3.9286	2026-04-07 20:29:32.167726
18f043c4-bee9-4be5-b267-9188af3bb8b3	0.5	9c090414-ad99-41e6-9d98-2c8ed21c4c00	2e23e722-6481-4fa7-9cb1-e379a0c8827f	ORDER	6.875	2026-04-07 20:29:32.167726
16533c7d-06ca-41c6-b1d9-24fdb9951eeb	0.4	a3d8ae66-978d-47af-94d2-9b055653b47f	8b020e65-a5e4-4104-a8cc-999f853241c9	ORDER	3.6667	2026-04-07 20:29:32.167726
1262a0fc-786b-4f6b-a5d0-f91d10fc6bbe	0.4	a3d8ae66-978d-47af-94d2-9b055653b47f	76331433-69f5-4d7b-9775-28f3eea17f3c	ORDER	11	2026-04-07 20:29:32.167726
ff7aaba8-92d5-4f31-94ec-a80a363242b0	0.4	a3d8ae66-978d-47af-94d2-9b055653b47f	b658764c-858b-4dc0-8508-f29adc2e15f2	ORDER	11	2026-04-07 20:29:32.167726
385dfab7-a26f-41cf-88c4-5e31bee63bb1	0.4	a3d8ae66-978d-47af-94d2-9b055653b47f	caefd04a-a817-45c2-8de4-60d2961401a8	ORDER	11	2026-04-07 20:29:32.167726
6238de8d-38aa-48a2-bdea-5976f99a6306	0.375	9c090414-ad99-41e6-9d98-2c8ed21c4c00	36a36cb9-cb70-406f-87bf-9a69792bf195	ORDER	6.875	2026-04-07 20:29:32.167726
b277ee58-c6f1-4a0a-a77b-e0343a184d2c	0.3333	8b020e65-a5e4-4104-a8cc-999f853241c9	d74dbbe2-fd59-4155-bda3-2814ed525468	ORDER	9.1667	2026-04-07 20:29:32.167726
218e79e0-3e28-4880-8700-fd8ab0ff6592	0.3333	8b020e65-a5e4-4104-a8cc-999f853241c9	a3d8ae66-978d-47af-94d2-9b055653b47f	ORDER	3.6667	2026-04-07 20:29:32.167726
13f6f404-1dda-4683-92a6-1179720b4ec2	0.3333	8b020e65-a5e4-4104-a8cc-999f853241c9	4517fe71-ec3d-4ce2-8dbd-73ec784f0e3f	ORDER	6.1111	2026-04-07 20:29:32.167726
be1074b7-c94e-48a9-b6fe-b2b05ef7d5bd	0.3333	8b020e65-a5e4-4104-a8cc-999f853241c9	56c3dc86-1ca2-497f-a27a-6308347de640	ORDER	6.1111	2026-04-07 20:29:32.167726
\.


--
-- Data for Name: product_variant; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.product_variant (variant_id, color, size, version, product_id, sku, price, sale_price, is_active, created_at, deleted_at, updated_at) FROM stdin;
a135f7d0-56cb-4fc3-a45d-5fd4ffd38abc	\N	\N	STANDARD	4188dafe-f01b-4306-b682-30fb0782109b	LUFFY_GEAR_5_AWAKENING_OP_STD_2026_1	1800000.00	\N	t	2026-04-07 19:41:54.406722+07	\N	\N
fbe00ade-baf8-43de-802e-5548fd01ed59	Original	10cm	Standard	36a36cb9-cb70-406f-87bf-9a69792bf195	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
3c2cc0b1-ea8c-4fad-b20e-9b6a52b51cdf	Original	15cm	Standard	9969ac8d-7610-4dc1-bfc2-537b845cc27d	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
fa293e7d-4b84-4f3a-9e07-d06c2d9b4360	Original	25cm	Standard	838e9de1-7565-4608-91fb-965299c4d933	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
43713ea8-6d09-48a4-957b-604b51cbe701	Original	25cm	Standard	bec95242-d23c-439f-9293-ee3d5bed7ade	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
95e95e03-06b3-4ca4-a771-7dd1b6bcbdbf	Original	10cm	Standard	907b5b00-7deb-48cf-92c7-0913598a4591	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
edfb149e-2821-4c65-a91d-f95c6429523f	Original	25cm	Standard	d5c7fb54-906e-45cb-a6a4-f74d43749c05	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
df21b452-f53e-4581-b236-caabd125ad3b	Original	15cm	Standard	838d2d2d-aafa-4294-8c68-13fd593b926e	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
c054f7b7-40c6-479f-9443-093cc73c1a99	Original	15cm	Standard	f6f09011-4b52-44c4-bc07-ca99dfd0955d	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
1515295a-69bf-4a99-ac60-2f080d767aba	Original	25cm	Standard	a457fbd7-5b87-4d85-bc3b-a5da7bc46102	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
0f4a28fb-a8c8-46ce-8d1f-f0a0c8e3a6ad	Original	15cm	Standard	c21c7d39-8945-4e32-aa76-dc40661ed0dd	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
e04a22a7-1083-4e00-9037-79887f1bc84a	Original	10cm	Standard	e80065fa-2aa1-416e-8d9b-fdb890ab69b3	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
bbbed396-5c36-43c3-b96c-d3cffed837db	Original	10cm	Standard	b4764a83-7ded-4fa8-abc7-824b237d18cd	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
b74de5c3-4768-46ff-a613-cfa5478bc483	Original	25cm	Standard	fdcab5be-19c5-41ca-a246-c8272362dbfa	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
a993cb80-13a7-44c7-b063-cb63e980a6f0	Original	15cm	Standard	97b81ae0-4be6-4f95-ab0f-e0d42014e359	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
d13a077b-f982-43c2-897b-d6ac2f69e757	Original	25cm	Standard	9e09edfc-8e0b-477d-a5c8-d0245a0c62ca	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
437865cc-cf0e-4750-a6a4-ff01a25dbaf7	Original	10cm	Standard	8c9c101f-e743-406a-afac-3212c3f77b51	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
d9a8f0ba-66ad-4395-8f0e-d3cd5b0fb0dd	Original	25cm	Standard	dc2e7d04-21b1-4f57-9b00-fd6166ecb61e	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
2fa4ec9b-336e-4ec7-ad99-bbc5e563a968	Original	25cm	Standard	7aca3c35-d9fb-481a-9472-f7ee5e50acef	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
a7ccfa68-49be-428c-a306-1edd193274ca	Original	25cm	Standard	84b88436-0107-47fa-beab-05a3b4ea9a1e	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
d765e18e-915e-41de-a90b-07eeec825f46	Original	20cm	Standard	dc12d1f0-f54b-41c6-a95e-f072ec21cddc	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
9f2aed92-80a4-4177-a8f7-77e5068ba41a	\N	\N	DEFAULT	f76aba0b-1195-4a11-a450-aa6562b09d66	truyn-doraemon-default	40000.00	\N	t	2026-04-07 20:35:01.934664+07	\N	2026-04-07 20:36:08.343314+07
77b2e657-4740-4822-b833-5122e9e769c9	Original	15cm	Standard	949a3fda-ef11-430c-b3c3-2d98cf490f90	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
29bea581-3283-4db7-ab44-7f3a52927ba5	Original	25cm	Standard	a9271757-42ac-4d64-af0d-f44c30a29ceb	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
8ff148db-3aaa-4d22-9c2f-93b976bcb167	\N	\N	STANDARD	6f972491-f55d-4290-ae3f-f0a8bfb88ca8	GHIBLI_NO_FACE_PLUSH_STD_2026	370000.00	370000.00	t	2026-04-07 17:54:12.737973+07	\N	\N
f6da8989-3f34-4d17-b52a-a401afce0bd0	\N	\N	STANDARD	24347261-827e-4ccf-bb33-b8ac86bd0624	GHIBLI_KIKI_PLUSH_STD_2026	370000.00	370000.00	t	2026-04-07 17:54:12.737973+07	\N	\N
cadcc13e-585f-4462-86c4-37cb7fd87381	Original	10cm	Standard	f0782585-f54e-4145-bc24-ddb2db3de772	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
8374071d-32a7-449b-9a91-91fa2100daa5	Original	25cm	Standard	cb456fa8-3207-4a92-bde6-baad53599e4a	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
eeeea11b-b76c-4d1a-a6c3-d1fd179343f7	\N	\N	STANDARD	4517fe71-ec3d-4ce2-8dbd-73ec784f0e3f	LUFFY_GEAR_5_OP_STD_2026	1920000.00	1920000.00	t	2026-04-07 16:54:03.070133+07	\N	\N
11000ffd-b2f2-4bd2-85c7-2f71d451d48a	Original	25cm	Standard	9813c4f7-2d9c-4feb-a188-f9ec317caf40	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
df4f10ba-f683-4c88-b0e5-44949ef7e3a3	\N	\N	STANDARD	56c3dc86-1ca2-497f-a27a-6308347de640	ZORO_KING_OF_HELL_OP_STD_2026	1780000.00	1780000.00	t	2026-04-07 16:54:03.070133+07	\N	\N
d5dcc443-9d1f-4008-ad9f-74de23dfaf51	\N	\N	STANDARD	fbbe7537-e61a-4303-8096-138a89e6a40e	OP_WANTED_POSTER_PREMIUM_STD_2026	230000.00	230000.00	t	2026-04-07 16:54:03.070133+07	\N	\N
c8eef3d5-efbc-4c4e-9614-98102c9b9f1f	\N	\N	STANDARD	8c09e2df-2da2-4869-80c1-a8610b62e52e	FIGURE_SATORU_GOJO_JUJUTSU_KAISEN_STD	1490000.00	1490000.00	f	2026-04-07 16:45:36.174957+07	2026-04-07 16:45:36.308+07	\N
6a774ac4-537d-435d-b5e1-d0745b360fe7	Original	25cm	Standard	9a100886-37ca-4298-b920-4725b885955e	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
3c62f773-7dd1-4321-874c-a6512d18498d	Original	15cm	Standard	c08c7468-2788-4f70-b420-22616c8e4f85	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
8a0d0611-4b73-4505-a679-b8bc3ecccfc8	Original	10cm	Standard	bbd17e1a-84d2-4fc8-a140-eda5192b7fdb	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
f48aacf4-e040-48d3-8c2d-e14cda388458	Original	20cm	Standard	f9a5b293-9a73-4cea-8151-2a80d2b2e881	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
440d29b7-d4d3-4ab1-96fe-2a25ab38a9c7	\N	\N	STANDARD	a18e5d13-51af-471a-937a-5b297ca2edac	FIGURE_RYOMEN_SUKUNA_JUJUTSU_KAISEN_STD	1590000.00	1590000.00	f	2026-04-07 16:45:36.174957+07	2026-04-07 16:45:36.308+07	\N
54e9b8f5-6b60-458d-a213-2319ab8b03b2	Original	15cm	Standard	c82821e5-0c34-44c0-8a25-841a212d242b	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
c530f6d7-1dd2-440d-9d3b-b3e3040a3f86	Original	10cm	Standard	aa4e46a3-b4b6-4621-b240-bd78810f69f4	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
c9db5130-b10a-4c2d-8184-c946f8f4cb1e	\N	\N	STANDARD	8292e43a-8f43-47ac-9da9-188291e36375	FIGURE_LUFFY_GEAR_5_ONE_PIECE_STD	1690000.00	1690000.00	f	2026-04-07 16:45:36.174957+07	2026-04-07 16:45:36.308+07	\N
46e3f593-e16c-4770-a46b-9d838e3e0f7d	\N	\N	STANDARD	298be3df-e1f5-45b6-8f98-edacca3a3879	FIGURE_KYOJURO_RENGOKU_DEMON_SLAYER_STD	1390000.00	1390000.00	f	2026-04-07 16:45:36.174957+07	2026-04-07 16:45:36.308+07	\N
7b7d17d4-bb59-4752-b29d-30b510f4de74	Original	25cm	Standard	a0e84a08-9854-4ed8-aa8a-4ecf6436162c	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
409c1121-66d9-4aa4-90ab-5ddd29d9f463	Original	15cm	Standard	83434d78-28b9-401d-852c-1e871f86d1b2	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
bd03f6cb-77ab-41f6-920d-9a51f2081e1a	\N	\N	STANDARD	c9d21e4e-4e28-4d85-9def-b1089c57284d	FIGURE_TANJIRO_KAMADO_DEMON_SLAYER_STD	1290000.00	1290000.00	f	2026-04-07 16:45:36.174957+07	2026-04-07 16:45:36.308+07	\N
0160453f-f876-42c7-92e1-e9d129b174d5	\N	\N	STANDARD	4ba3efcf-ea7a-467c-8812-4fb7a12cfcdf	FIGURE_ZORO_KING_OF_HELL_ONE_PIECE_STD	1550000.00	1550000.00	f	2026-04-07 16:45:36.174957+07	2026-04-07 16:45:36.308+07	\N
40d78ab5-b065-4ea4-81e8-0e0353e69257	Original	15cm	Standard	df48e0e6-3ab2-4de3-94a7-7ae5061fdefa	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
d99e5eb5-7bfb-46a6-970c-69024e5e056c	Original	25cm	Standard	f8fcdc1b-77e7-4868-bdf3-870b6a6e5731	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
cca1f6bf-84bc-4a4b-845b-2671b24bb2eb	Original	25cm	Standard	94f7d70b-7d9e-48db-9faa-b007e2cc4d6c	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
2e924dd6-30a3-4989-80ee-eb62c10ca8a2	\N	\N	STANDARD	b02274d1-0963-4f36-8161-6c1db9413a07	NENDOROID_ANYA_FORGER_SPY_FAMILY_STD	720000.00	720000.00	f	2026-04-07 16:45:36.174957+07	2026-04-07 16:45:36.308+07	\N
e67d1049-837f-482a-8a8f-6dd74fc1b9ab	\N	\N	STANDARD	47294993-039b-4128-9f0d-eeb6362122ef	FRIEREN_JOURNEY_END_STD_2026	1500000.00	\N	t	2026-04-07 16:54:03.070133+07	\N	2026-04-07 19:43:16.391163+07
7e938650-bd15-4e1f-aad1-0fd95ee6c493	Original	10cm	Standard	779e55f8-fedf-4039-954f-9203060e9037	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
5daceb3d-b512-44b1-9a16-0ca60f85d136	Original	15cm	Standard	d013c2aa-6426-4c0c-9e0f-2c3a5afcbf90	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
f3079360-0d81-4035-b13b-80a0697e2c0a	Original	10cm	Standard	d8e711f4-b886-42f8-abf8-f285de766d63	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
00339d98-a6cb-497a-b968-e66a257c6e6b	Original	25cm	Standard	efcda465-4ce7-404d-886d-ac8fec0ed9c9	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
4f211868-2a6f-4a39-8869-5f67b45a8dbd	Original	15cm	Standard	b9c34239-8bea-478f-a829-b31efaaaa3aa	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
f7575fe0-51da-4b50-a6f7-aacb25b7ff2d	Original	25cm	Standard	9c090414-ad99-41e6-9d98-2c8ed21c4c00	anime-figure-4-default	0.00	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
ef044bc6-40cd-4ade-876f-54b28c0ebd46	Original	15cm	Standard	99dc222b-fec5-4ec7-8b4e-dbe457291ada	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
9ce61a8c-041a-4a16-bbb5-222e25dc2808	\N	\N	STANDARD	64af9e5b-8f5b-4cf7-af94-7487f247f63a	NENDOROID_LOID_FORGER_SPY_FAMILY_STD	740000.00	740000.00	f	2026-04-07 16:45:36.174957+07	2026-04-07 16:45:36.308+07	\N
8c88c060-6cbf-4f66-a7f3-7987d687b6fb	Original	15cm	Standard	c9cddefd-8e00-487e-82d1-89efdbb1274e	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
47418ad9-c9ad-431d-b21f-ff93255193c7	\N	\N	STANDARD	f4585c44-3de6-48f4-9f38-15ce08f5bf99	NENDOROID_NEZUKO_KAMADO_DEMON_SLAYER_STD	690000.00	690000.00	f	2026-04-07 16:45:36.174957+07	2026-04-07 16:45:36.308+07	\N
00d57775-6b04-412b-8eca-bed1dd70938e	\N	\N	STANDARD	b1d21d86-f017-4506-b1eb-587d77ce26c6	DENJI_CHAINSAW_FORM_CSM_STD_2026	1540000.00	1540000.00	t	2026-04-07 16:54:03.070133+07	\N	\N
a1d6f538-53c2-4b36-b011-bf4dfac08b6e	\N	\N	STANDARD	6d4486ee-d9e5-451f-ba9e-f2b60aa75e3f	SUKUNA_THRONE_JJK_STD_2026	1790000.00	1790000.00	t	2026-04-07 16:54:03.070133+07	\N	\N
632e7ed4-43d2-465e-985e-c82416e8404f	\N	\N	STANDARD	76331433-69f5-4d7b-9775-28f3eea17f3c	RENGOKU_FLAME_HASHIRA_DS_STD_2026	1620000.00	1620000.00	t	2026-04-07 16:54:03.070133+07	\N	\N
f2efba3c-9f34-4510-9dca-ce9d61eb7d30	Original	25cm	Standard	af795eb1-3b1d-46bf-82e8-62253a063ff1	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
f1f6f638-0b9c-49c8-9471-fdb7fc628ffb	\N	\N	STANDARD	7ef4ab2d-4ca7-4ab6-a881-85e764467d7b	GOJO_INFINITY_VOID_JJK_STD_2026	1690000.00	1690000.00	t	2026-04-07 16:54:03.070133+07	\N	\N
a40b3932-4fe1-4a38-84b3-05b73ae997ba	\N	\N	STANDARD	cbaf6ea0-59ab-4ad7-93aa-9a4701570ef2	FIGMA_LEVI_ACKERMAN_ATTACK_ON_TITAN_STD	1360000.00	1360000.00	f	2026-04-07 16:45:36.174957+07	2026-04-07 16:45:36.308+07	\N
1672ac6a-f514-4e24-be95-dd4abfda49e9	\N	\N	STANDARD	43d7b248-f8cb-448d-aaad-caf39ddd55a4	FIGMA_YUJI_ITADORI_JUJUTSU_KAISEN_STD	1320000.00	1320000.00	f	2026-04-07 16:45:36.174957+07	2026-04-07 16:45:36.308+07	\N
3c1d3396-bb80-4f86-a1cb-33ede2c9b777	\N	\N	STANDARD	7bafa2a7-b34a-42cd-8d0f-12092b672f7f	RG_RX_93_NU_GUNDAM_STD	990000.00	990000.00	f	2026-04-07 16:45:36.174957+07	2026-04-07 16:45:36.308+07	\N
66c554cb-f242-45a8-9e60-595536e16a78	Original	20cm	Standard	882e8c94-984c-4954-a786-8ce002a65430	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
6ae0506b-8420-468d-baa0-969b262c4502	Original	15cm	Standard	7034da90-4086-4a5e-ac76-97d63a14dd68	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
70e26a07-0753-4e22-b61a-0efb5a9bfba6	Original	10cm	Standard	8f6c4474-2d6e-4b89-b9b2-997d76b0548f	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
2374b409-ff5a-424c-bc00-c8feaae7f792	Original	10cm	Standard	e6d2218b-6d5f-4be1-a339-2a0b3f13e5ba	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
fde03300-ef8a-4714-b0eb-08665e562abc	Original	15cm	Standard	b6e07c3b-34cf-4130-8dd3-c0ad1d012f1f	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
59e2f555-c052-4340-b069-b86ca6481a1a	Original	10cm	Standard	c1b1acb9-0f6f-464c-bd33-dff0079a8da2	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
94e81218-47b1-423e-af83-ad937b3ecb7f	Original	20cm	Standard	e594c70d-1d9d-4972-96f0-782046a859d0	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
56ec6a54-1d33-40e4-a6e2-2e4bc791ee5d	\N	\N	STANDARD	445985fb-46b5-43a8-b153-5743a020f549	MGEX_STRIKE_FREEDOM_GUNDAM_STD	2790000.00	2790000.00	f	2026-04-07 16:45:36.174957+07	2026-04-07 16:45:36.308+07	\N
5b84a996-7bf5-455b-8bdc-132ee75875ad	\N	\N	STANDARD	c5d7837f-a320-402a-97e9-048d94a07574	JUJUTSU_KAISEN_ACRYLIC_STAND_SET_5PCS_STD	260000.00	260000.00	f	2026-04-07 16:45:36.174957+07	2026-04-07 16:45:36.308+07	\N
b4a0f400-1871-4e07-8a51-5028456ac0fc	Original	10cm	Standard	81fcc76f-3302-4d3c-b1b3-4737cb6485ad	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
93f6a531-aeaa-40f8-ba64-2d70ff8bac25	\N	\N	STANDARD	2c6fad65-bb84-44bc-9ced-ab93d922256e	ONE_PIECE_WANTED_POSTER_SET_12PCS_STD	220000.00	220000.00	f	2026-04-07 16:45:36.174957+07	2026-04-07 16:45:36.308+07	\N
d47fdf2e-1808-40ce-9695-b25dbc0b0988	\N	\N	STANDARD	3f1f5ee8-314a-4f78-9be5-40c4462280f3	SPY_FAMILY_PLUSH_ANYA_28CM_STD	360000.00	360000.00	f	2026-04-07 16:45:36.174957+07	2026-04-07 16:45:36.308+07	\N
fd38072a-6c8f-4680-8b6a-fa034e8ff3f3	Original	25cm	Standard	970b9b16-f658-40d8-a8a5-0f54ebb96d9f	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
21439295-4ef1-4f1e-9023-9174ddc42ca5	Original	20cm	Standard	9b95afcd-49e5-4c1d-a9fd-51048c7a000c	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
f42959ee-0bc5-470a-9c44-0f7bdad21d75	Original	20cm	Standard	f01511de-7e51-436d-bc8a-5ea867137aaf	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
552c93e3-c721-449c-9abf-0f9286c1267f	Original	25cm	Standard	8c76cea9-ca76-4395-b686-9ae5dde1b6cc	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
0391be65-5d8e-4239-b35c-5952f8e51f19	Original	15cm	Standard	8c5a35ba-56f8-4609-8b03-86b0e1adc42f	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
e6d7b85a-f464-43b1-b03c-0692b0c83193	Original	20cm	Standard	aa4bbdc5-926d-4539-9482-2a4752536183	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
d7ca1e5c-9e82-4f07-9adc-f9ba67663efd	Original	20cm	Standard	f5210dba-3ce6-4657-9031-71b6a02f11be	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
eeb598a6-b6cf-4c97-b86f-a6c4002314ba	Original	15cm	Standard	a68042fb-dcd4-4e18-a770-6c7f5a433314	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
1045468b-6b3b-4d86-ae32-545041de8574	Original	10cm	Standard	9df7c782-53ea-465c-a18a-b455d2d1d0a3	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
5b867a0c-4118-4d0d-b1e4-8e0f273b7235	Original	15cm	Standard	c40547a4-b3c5-476f-98fd-7df9ccae7318	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
4283e14d-959c-4f31-b6b8-11128a79b8b1	Original	25cm	Standard	e18f3f88-b554-4c82-a22a-c4ac7114596e	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
b16f7a4e-b740-4ed8-89ca-4ef8196db0b0	Original	15cm	Standard	e26b8664-a3e9-4dba-89dc-f7f78c03a940	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
cd022e02-8e4a-4e4c-b7a8-21da037f0ca5	Original	15cm	Standard	e75e6291-1373-4112-9e1e-bfe5251b388c	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
33661100-4065-4c77-885e-d8d3a17fcc60	Original	20cm	Standard	fde03ae1-fbeb-49d1-963c-42e1613b11f6	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
94202306-fe02-4f1a-94a3-355604eff6c8	Original	10cm	Standard	7ad5841c-84bd-405e-91ec-6b1bb7126526	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
428cfefa-72f6-41f7-bf6a-b2b5fa9c6935	Original	15cm	Standard	a1bcaffd-8a42-4bad-a7e9-f0dcc7d5c542	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
56895e37-50aa-4202-8d55-d4963073ff17	Original	25cm	Standard	e2c7802f-913c-44a5-ac45-9f77ae52c086	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
0aa6587e-0b17-45e0-b094-8c74ab215f38	Original	10cm	Standard	c700e20b-a36c-4288-8430-cc1bd0ad8cc5	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
0835d0c2-0c53-4f97-a743-656886b1baf2	Original	15cm	Standard	ab169a60-40fe-48c9-9fbb-babcb06af4b7	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
cc819a9e-14f6-4582-ba70-ff32dcc3f900	Original	25cm	Standard	c97b0332-986f-4e3c-ac98-db4be8e09c6a	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
cb69b678-6abd-48d8-8e29-cf8bc3325fb7	Original	10cm	Standard	a9f33260-4828-4f45-ba9e-e32d11e87b35	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
515fc782-8b12-4ef7-984a-cfc02fd41967	Original	15cm	Standard	c0431101-4f68-4218-b0eb-9cc3afa3f8c9	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
37156072-66c8-4c79-9a3d-bde166652c04	Original	20cm	Standard	932ca019-ae8f-460a-8f86-2e7a21e6e683	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
6e8be8e6-fe96-446e-8ac9-da64838b142b	Original	15cm	Standard	8056d464-5204-4534-a8d4-fbdd5cb5cd7e	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
583146f8-816b-465b-bbcd-edc2f436277a	Original	10cm	Standard	8c4cea2f-2671-4af0-a50e-fcb534490d12	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
86a7101b-070c-4db3-af23-6b1afa085ba2	Original	25cm	Standard	eb332037-c15d-4b4a-bfde-12630eb9267e	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
b5b701d8-0a84-463b-9957-72f6751c4cb6	Original	25cm	Standard	f62f7baa-3333-4434-ab7b-39374c06a33f	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
24dadfab-3c71-41de-bf1d-533408873aa9	Original	20cm	Standard	8eae863e-ac70-4e3d-839d-ab0ff17fd297	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
b6f37da9-f5b9-4e0c-886a-f35c39a0a5b8	Original	20cm	Standard	f364799d-63d4-41f6-817d-aea5957093e4	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
994741ff-7274-4a92-96a5-badfd9e59583	Original	15cm	Standard	ea2960f3-c1b6-461c-bceb-1c1e9937c5cb	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
50d4b00a-59c0-4aa8-a4a1-d9ab6147f2ca	Original	10cm	Standard	ef3a4b66-7cd9-48ef-90bd-69fac3bfd1ef	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
bccd4e17-b3e3-45a6-a714-d6a65c3f05fb	Original	25cm	Standard	b96d1ec1-e5e0-4e9f-8e50-5979a290827d	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
5969560a-bbea-40d8-97dc-6b8cb02d7f9a	Original	10cm	Standard	5b2fee14-c35e-49bc-888b-9a06247b04da	sasuke-figure-default	0.00	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
85cc69e8-eb46-4ae4-9242-da59d51b5de4	Original	20cm	Standard	6732acc7-ba3b-4dd7-be4c-663d1e63d85b	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
37197671-84d9-438e-8d8b-02466afc60ab	Black	S	STANDARD	a9e1ffa1-db62-4661-9371-3361caed126e	PF-0020	560000.00	499000.00	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	\N
7fb21fdc-a17f-461c-bb4f-613697566da0	White	S	STANDARD	db7649ac-3279-42e7-b016-5ea869483cc5	PF-0023	596000.00	529000.00	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	\N
0acede22-8fa2-4b4e-afdf-56c9c1a29f4f	Black	L	STANDARD	84003aef-e4bc-45d9-a30b-80b29bc99ccf	PF-0024	608000.00	539000.00	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	\N
4e52ad35-f40f-4b81-82ba-a0d8f00b0d36	Black	S	STANDARD	87abe156-f656-456c-b62f-53c7a92b59e7	PF-0026	632000.00	559000.00	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	\N
e4810a92-fd91-45e0-b84d-8e12eb2cdfea	White	L	STANDARD	de2a6f71-9bd0-4739-871a-4884f0e89216	PF-0027	644000.00	569000.00	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	\N
1db81531-3664-436d-9e4c-62147cd67002	Black	M	STANDARD	f54e3ea9-5176-455e-87e5-aad58babae51	PF-0028	656000.00	579000.00	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	\N
16b879a3-988d-4d68-b92a-ee564339b3be	Black	L	STANDARD	c81adbf1-0343-4777-a48e-5192be771d50	PF-0030	680000.00	599000.00	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	\N
bafff7b3-6957-40f8-a569-f5439996444b	Black	S	STANDARD	83d2be4c-8b4e-4d4a-90bc-95b3557af831	PF-0032	704000.00	619000.00	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	\N
97aa5a6b-d279-40b5-989a-7bf38f1e7b5e	White	L	STANDARD	b9e5e558-653b-4e34-ba23-8fa6eb0f1cc2	PF-0033	716000.00	629000.00	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	\N
5ff930ee-05e5-42b0-b220-996b00153ad3	Black	M	STANDARD	cb567ca4-8841-49d0-aae4-0dbcc3616a2e	PF-0034	728000.00	639000.00	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	\N
44c51975-e9d8-49ba-bb98-9bcc86e2ca31	White	S	STANDARD	9f2265b3-fcc9-466c-a08c-e935466aaeaa	PF-0035	740000.00	649000.00	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	\N
fd0f7d46-ad25-4336-9a2f-cd184c3aad00	White	M	STANDARD	92ec0173-94fa-4a29-959d-b0baf466f83d	PF-0037	764000.00	669000.00	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	\N
5760ce96-0f28-4afe-95dc-81ac6371befc	White	L	STANDARD	e42e0eb1-1c78-4920-ad50-08772660bd06	PF-0039	788000.00	689000.00	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	\N
1f2a9cdd-9b90-43a2-ae8d-523020fbf3c3	Black	M	STANDARD	e5f12052-a4f9-4707-8a53-f68330753a59	PF-0040	800000.00	699000.00	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	\N
7018ac18-bdfb-4df4-a4ea-e076818f27dd	Orange	15cm	v1	6732acc7-ba3b-4dd7-be4c-663d1e63d85b	naruto-figure-default	0.00	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
d1be2cc5-ed0d-430a-94b7-f2702ef395c4	Black	S	STANDARD	7eb77e53-0610-48cb-a374-47c6d8d8a44f	PF-0002	0.00	\N	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	\N
57b8cc0e-bdd5-4a04-a709-bac8dacdb281	White	L	STANDARD	b13ad5c3-7f3b-41d3-9323-a46ff19c5318	PF-0003	0.00	\N	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	\N
20417896-938a-4e77-9539-599a15cf60f5	White	L	STANDARD	1e43e68d-f824-402a-865e-8eeec260c036	PF-0015	0.00	\N	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	\N
78ead939-5e52-4cda-909b-a86b8ac5bc82	Gỗ	M	STANDARD	b399cef0-9653-4674-88d8-6146755779d2	PF-0004	0.00	\N	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	\N
772a6851-14aa-4ddc-9bc7-53ccc56853b3	White	S	STANDARD	ced65891-b117-4b68-b18a-dd7d9e83ec9e	PF-0005	0.00	\N	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	\N
babbd105-b124-46c8-ba22-c6d1396dec9e	Black	L	STANDARD	7a59fcf3-1469-46d4-805a-43799dbe5068	PF-0006	0.00	\N	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	\N
3d80a940-3e68-4892-b810-726495ec048e	White	M	STANDARD	fa7cf03f-d82a-4324-aaa4-e55739875714	PF-0007	0.00	\N	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	\N
ee380d79-fc13-4109-80a5-065d5b12572f	White	L	STANDARD	7ff1ce71-8b56-46ec-8a82-7294feea407d	PF-0009	0.00	\N	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	\N
3d3cf50d-375f-4fd5-bce4-aaf3db448bef	Black	M	STANDARD	719a35a0-7311-4462-9099-88d7615f57f9	PF-0010	0.00	\N	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	\N
40ced3eb-7954-4495-a9e8-82658d007f04	White	S	STANDARD	753531d4-5115-4757-b043-aa79d207ccfa	PF-0011	0.00	\N	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	\N
f5ab592d-8dd5-497d-bf10-925575f3ff92	Black	S	STANDARD	b904ccfb-be04-4443-b570-e905b5343a9a	PF-0014	0.00	\N	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	\N
a8c90e63-286d-4c06-85fe-5fddc9caf1fa	Original	10cm	Standard	96eb8194-8532-46cf-88b8-a6ee21f22dfa	one-piece-manga-default	0.00	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
da734349-1397-4d54-89ca-98e044107c49	Black	M	STANDARD	7a2ae588-a07e-4e3e-a5d4-e209cc69f6ee	PF-0016	0.00	\N	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	\N
cccec0f6-df4e-4bcc-80b7-122777fdfb85	Black	15cm	v1	5b2fee14-c35e-49bc-888b-9a06247b04da	sasa	0.00	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
ba08ee43-be8d-4766-869a-fa5ac15e048c	Original	10cm	Standard	9800d477-4156-4975-8e61-48957f513893	anime-figure-1-default	0.00	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
7c89bd5f-b7af-4feb-899a-6ac9730c1649	Original	10cm	Standard	2e23e722-6481-4fa7-9cb1-e379a0c8827f	anime-figure-3-default	0.00	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
c90ecad0-2ec4-42a3-b09d-27a58da7e91d	Original	15cm	Standard	927eb35c-eb01-4d97-a641-a5462e5dc36b	anime-figure-2-default	0.00	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
f4d2741c-a845-4eff-ba1c-04f065d49783	Black	S	STANDARD	d8778022-5770-4019-b365-8217325c05dc	PF-0008	380000.00	\N	f	2026-03-20 13:27:05.626547+07	2026-04-07 16:45:36.308+07	\N
57c26a3c-fa6c-4b7d-a70f-f67d1df587aa	\N	\N	DEFAULT	ba259e31-4a83-4ec9-a031-1182989132b5	m-hnh-yuji-itadori-jjk-default	0.00	\N	f	2026-03-20 13:44:51.725196+07	2026-04-07 16:45:36.308+07	\N
1008411d-157f-402e-9e74-b0b043b7b5a5	Original	20cm	Standard	82d97082-23de-4ad8-ad2f-af48af77edc4	anime-figure-5-default	0.00	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
0d3b5315-2242-43cd-8e48-2ce422505f37	Blue	S	STANDAND	d8778022-5770-4019-b365-8217325c05dc	PK-0009	387000.00	\N	f	2026-03-21 20:12:24.476012+07	2026-04-07 16:45:36.308+07	\N
65381df2-adca-4db6-a8ff-4bcbd2d51ad5	\N	\N	STANDARD	a3d8ae66-978d-47af-94d2-9b055653b47f	TANJIRO_HINOKAMI_DS_STD_2026	1450000.00	1450000.00	t	2026-04-07 16:45:36.308+07	\N	\N
f137e14b-32d3-4d40-acbc-c75ae284bd1e	\N	\N	STANDARD	2b15e6e2-a6da-46ef-ab35-2476cdce7278	RG_MSN04_SAZABI_1144_STD_2026	1210000.00	1210000.00	t	2026-04-07 16:45:36.308+07	\N	\N
d3355036-48a0-4303-a20d-389537296c99	\N	\N	STANDARD	2246ac4a-969d-46bd-af8f-c47504d62962	NENDO_ANYA_SCHOOL_SXF_STD_2026	760000.00	760000.00	t	2026-04-07 16:45:36.308+07	\N	\N
48643376-ef82-4387-b658-02af91413814	\N	\N	STANDARD	a71eaeb8-3d5c-4610-ad33-ec3d72a58a81	PLUSH_TOTORO_35CM_GHIBLI_STD_2026	390000.00	390000.00	t	2026-04-07 16:45:36.308+07	\N	\N
c41e88c2-23ba-4b9d-8377-037163bb120c	\N	\N	STANDARD	63f53e67-3837-4b76-9beb-e0aca66b1201	PLUSH_POCHITA_25CM_CSM_STD_2026	340000.00	340000.00	t	2026-04-07 16:45:36.308+07	\N	\N
8bd2735c-18b0-4df3-973b-10bc5d7efc27	\N	\N	STANDARD	9199fe1e-ebb4-475d-9b7b-5428d7bf4d97	FIGMA_YOR_THORN_SXF_STD_2026	1360000.00	1360000.00	t	2026-04-07 16:45:36.308+07	\N	\N
0ec961f0-84f8-43c4-b5e0-16ec0a429f47	\N	\N	STANDARD	caefd04a-a817-45c2-8de4-60d2961401a8	METAL_KEYCHAIN_DS_8PCS_STD_2026	210000.00	210000.00	t	2026-04-07 16:45:36.308+07	\N	\N
24137df7-0296-42b9-af6c-e17dc6f35137	\N	\N	STANDARD	454962f0-f47e-47cd-977d-9ac60344bdda	FIGMA_ASUKA_EVA_STD_2026	1340000.00	1340000.00	t	2026-04-07 16:45:36.308+07	\N	\N
c691d67b-373e-4835-b2de-6d65435f02e2	\N	\N	STANDARD	fef6f1ab-c32d-4f41-acac-afd4a24eedc1	OSHI_NO_KO_ACRYLIC_STAND_STD_2026	250000.00	250000.00	t	2026-04-07 16:54:03.070133+07	\N	\N
0bfecf9b-c224-4afa-9a2f-299fd21af7ca	\N	\N	STANDARD	2224bf28-b976-490b-a6da-246919874ab5	FRIEREN_JOURNEY_END_17_STD_2026	1560000.00	1560000.00	t	2026-04-07 16:45:36.308+07	\N	\N
85e56dc3-79f1-43a9-96e6-4852c3f8394b	\N	\N	STANDARD	3d9bcd74-fcae-429e-8873-c27850e2ae14	RENGOKU_MUGEN_TRAIN_DS_STD_2026	1620000.00	1620000.00	t	2026-04-07 16:45:36.308+07	\N	\N
f17ac642-42c7-4337-90f7-706889e2f736	\N	\N	STANDARD	fdc96aea-2f75-4478-94de-ee3575701889	GOJO_17_DELUXE_JJK_STD_2026	1690000.00	1690000.00	t	2026-04-07 16:45:36.308+07	\N	\N
5e8a193d-fe1f-435c-8a0d-117eea8508f3	\N	\N	STANDARD	9770f3f4-40cc-47e5-9cc0-9c8fa51cf08a	NENDO_BOCCHI_STAGE_BTR_STD_2026	770000.00	770000.00	t	2026-04-07 16:45:36.308+07	\N	\N
539fd4ac-5df0-4216-b81e-40029722a8f3	\N	\N	STANDARD	b658764c-858b-4dc0-8508-f29adc2e15f2	DS_METAL_KEYCHAIN_BOX_STD_2026	210000.00	210000.00	t	2026-04-07 16:54:03.070133+07	\N	\N
3627d773-cd0e-4991-a25d-29781e39054f	\N	\N	STANDARD	ee24733f-2d3e-4800-b0af-0b8da2c7e0c1	NENDO_NEZUKO_BOX_DS_STD_2026	740000.00	740000.00	t	2026-04-07 16:45:36.308+07	\N	\N
9a0711ff-f624-4305-8b4a-29bf01141f37	\N	\N	STANDARD	d402e740-4410-4b82-a401-f17a7c7a12c1	ZORO_ENMA_SLASH_OP_STD_2026	1780000.00	1780000.00	t	2026-04-07 16:45:36.308+07	\N	\N
27dc3d09-22ad-4ead-a2aa-ee1f1fc824e9	\N	\N	STANDARD	55ddf2f9-981e-47cc-9a01-8071e077290f	JJK_ACRYLIC_STAND_VOL1_STD_2026	280000.00	280000.00	t	2026-04-07 16:54:03.070133+07	\N	\N
60ace33c-fe3f-4a36-b9c1-7e88bf31346d	\N	\N	STANDARD	fbec44a2-b5c3-4f09-ba64-635e9dc2eac9	MG_FREEDOM_GUNDAM_20_STD_2026	1290000.00	1290000.00	t	2026-04-07 16:45:36.308+07	\N	\N
e5501501-1929-47da-b321-c4c88c132fa0	\N	\N	STANDARD	480f2b77-8c37-42ce-bb4f-2b06d74aae09	PLUSH_ANYA_28CM_SXF_STD_2026	360000.00	360000.00	t	2026-04-07 16:45:36.308+07	\N	\N
efd9b939-f054-42f1-b9c8-b7bda83f4278	\N	\N	STANDARD	ac44207f-cf97-4111-b721-f612571f32aa	POCHITA_PLUSH_25CM_STD_2026	340000.00	340000.00	t	2026-04-07 16:54:03.070133+07	\N	\N
c8a32e65-ebad-4ca1-91e3-2f60e966de26	\N	\N	STANDARD	d42f52a5-3027-4585-925f-4472495a759d	NENDO_LOID_CASUAL_SXF_STD_2026	790000.00	790000.00	t	2026-04-07 16:45:36.308+07	\N	\N
94eae60f-6514-4389-981d-bb760926b5d0	\N	\N	STANDARD	ff93200e-f6bf-4fec-8729-d1801c2f0f8d	SUKUNA_THRONE_VER_JJK_STD_2026	1790000.00	1790000.00	t	2026-04-07 16:45:36.308+07	\N	\N
7f23b138-14a8-48dc-be91-a792023773ff	\N	\N	STANDARD	13119969-5b02-46b3-98f2-e8211c09bb5a	FIGMA_LEVI_FINAL_AOT_STD_2026	1390000.00	1390000.00	t	2026-04-07 16:45:36.308+07	\N	\N
7731ec9c-b10e-42b6-9811-5b545e4ed917	\N	\N	STANDARD	9e39cfe4-4bee-471b-b071-c5eb0c967fd8	RG_RX93_NU_GUNDAM_1144_STD_2026	1020000.00	1020000.00	t	2026-04-07 16:45:36.308+07	\N	\N
2938ca33-a653-4c27-b343-6a3ce0c36240	\N	\N	STANDARD	0a7b6d84-4095-4799-a746-c39c9cecf174	ANYA_PLUSH_28CM_STD_2026	360000.00	360000.00	t	2026-04-07 16:54:03.070133+07	\N	\N
d078b33b-61ea-4816-9568-c2cb6715cd2c	\N	\N	STANDARD	8b020e65-a5e4-4104-a8cc-999f853241c9	DISPLAY_BASE_LED_15CM_STD_2026	0.00	\N	t	2026-04-07 16:45:36.308+07	\N	2026-04-07 19:22:28.23496+07
3b1bbd8f-9cca-4c0d-86d5-b295aee2d382	\N	\N	STANDARD	673037a3-6b01-4e29-8680-12ae507a9c57	ACRYLIC_STAND_JJK_VOL1_STD_2026	0.00	\N	t	2026-04-07 16:45:36.308+07	\N	2026-04-07 19:23:20.724893+07
25f48e46-0503-4f4f-b1cb-01a9a004f477	\N	\N	STANDARD	d74dbbe2-fd59-4155-bda3-2814ed525468	MGEX_STRIKE_FREEDOM_1100_STD_2026	2860000.00	2860000.00	t	2026-04-07 16:45:36.308+07	\N	\N
a7f9c893-2416-4b69-8226-8d78280271fb	\N	\N	STANDARD	baa1b21e-44f9-405b-b96d-c5046e474dbb	TOTORO_PLUSH_35CM_STD_2026	0.00	\N	t	2026-04-07 16:54:03.070133+07	\N	2026-04-07 19:24:04.829152+07
7af2d7a6-8f5b-4a88-a4fb-1cc2aa11081d	\N	\N	STANDARD	e6d09067-15d2-4224-8a02-01cb5efb31c1	NEZUKO_BOX_VER_DS_STD_2026	740000.00	740000.00	t	2026-04-07 16:54:03.070133+07	\N	\N
b3615229-5f37-471a-a2b5-c9cea0f3754c	\N	\N	STANDARD	205ff8f2-ed3e-422c-9fd3-f1f30aa93c0c	LEVI_FINAL_SEASON_AOT_STD_2026	1390000.00	1390000.00	t	2026-04-07 16:54:03.070133+07	\N	\N
fb019c8c-bed6-4e77-bc97-dddb78295b5e	\N	\N	STANDARD	94518508-da2e-4529-a95d-8392755e8c37	ASUKA_SHIKINAMI_EVA_STD_2026	1340000.00	1340000.00	t	2026-04-07 16:54:03.070133+07	\N	\N
c2b27648-5364-40b0-8cbc-bfd56211cc51	\N	\N	STANDARD	19d0c459-de7a-4d3d-9703-b9e699d4d39e	RG_SAZABI_1144_STD_2026	1210000.00	1210000.00	t	2026-04-07 16:54:03.070133+07	\N	\N
57607e9d-c6ff-483a-bba4-3e386f425f9b	\N	\N	STANDARD	97afedd3-83f3-4e86-93c3-779eb7464346	RG_NU_GUNDAM_1144_STD_2026	1020000.00	1020000.00	t	2026-04-07 16:54:03.070133+07	\N	\N
ad0342b7-af76-406e-9023-3786cb0db302	\N	\N	STANDARD	661db1af-3665-4b2f-af5f-6704243f7fb2	MG_FREEDOM_20_STD_2026	1290000.00	1290000.00	t	2026-04-07 16:54:03.070133+07	\N	\N
eec953c6-9c71-46c7-9c18-64d3ce655208	\N	\N	STANDARD	a0c6f3ff-8c92-4ea5-baf3-1ea4a0ab1166	WANTED_POSTER_OP_12PCS_STD_2026	0.00	\N	t	2026-04-07 16:45:36.308+07	\N	2026-04-07 19:39:25.505524+07
8d9f2847-f47b-4c27-8d7d-ee37275f39d0	\N	\N	STANDARD	4188dafe-f01b-4306-b682-30fb0782109b	LUFFY_GEAR_5_AWAKENING_OP_STD_2026	1900000.00	\N	t	2026-04-07 16:45:36.308+07	\N	2026-04-07 19:40:57.745531+07
02313e63-8ed6-416b-bc05-914dd682be23	\N	\N	STANDARD	51be70ea-bb16-413d-abd0-f45b814c2fb6	YUJI_BLACK_FLASH_JJK_STD_2026	1320000.00	1320000.00	t	2026-04-07 16:45:36.308+07	\N	2026-04-07 19:44:24.326942+07
a8d0f99c-4abe-4897-9152-f1c59e7bd768	\N	\N	STANDARD	e7ab2ee5-9b04-4e3a-a3ce-cbcfa1349ce1	FERN_STAFF_FRIEREN_STD_2026	1470000.00	1470000.00	t	2026-04-07 16:54:03.070133+07	\N	\N
1151f958-10d9-4226-8b01-404210185485	\N	\N	STANDARD	369c938e-e708-4a94-9518-58864d96dcfc	HOSHINO_AI_STAGE_OSK_STD_2026	1630000.00	1630000.00	t	2026-04-07 16:54:03.070133+07	\N	\N
526e1518-a169-4f00-bfc7-48e72c6fbc57	\N	\N	STANDARD	d985e70e-1b91-49dc-8505-83e973d36dd3	POWER_BLOOD_FIEND_CSM_STD_2026	1510000.00	1510000.00	t	2026-04-07 16:54:03.070133+07	\N	\N
3f52d263-d117-433e-ad7f-938c09491d8c	\N	\N	STANDARD	2dff634b-ab23-4e1c-be30-5796d70fe99e	LOID_CASUAL_SXF_STD_2026	790000.00	790000.00	t	2026-04-07 16:54:03.070133+07	\N	\N
c7433915-bae8-4dd2-a3fa-3c642849d401	\N	\N	STANDARD	ef9a1555-3748-4a34-88da-141ab516c8d6	ANYA_SCHOOL_UNIFORM_SXF_STD_2026	760000.00	760000.00	t	2026-04-07 16:54:03.070133+07	\N	\N
02d6b5a9-4e37-487d-bae7-9c0817f9de37	\N	\N	STANDARD	4802d325-6be9-4d7a-b78b-e7a040179eff	YOR_THORN_PRINCESS_SXF_STD_2026	1360000.00	1360000.00	t	2026-04-07 16:54:03.070133+07	\N	\N
fa266696-db9b-4c50-94a0-58e68f720e0a	Original	10cm	Standard	93ca8803-8473-40b5-8f6f-6f0e527f9e2d	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
280c76a6-2271-485d-959d-e3ee90737d49	\N	\N	STANDARD	37adffd7-3485-4294-a731-2d2741ff411a	BLUE_LOCK_YOICHI_ISAGI_STD_2026	0.00	\N	t	2026-04-07 17:54:12.737973+07	\N	2026-04-07 19:10:29.68831+07
918f1e9b-9e56-43f4-878d-75d024370260	\N	\N	STANDARD	78550fc5-9074-47fc-864a-ae7e58ed7cfa	BLUE_LOCK_RIN_ITOSHI_STD_2026	0.00	\N	t	2026-04-07 17:54:12.737973+07	\N	2026-04-07 19:11:38.252436+07
9201ab8a-2b60-400b-8e9d-9c60a92313ff	Original	10cm	Standard	ab785241-b1c1-40df-bbac-5f2c9c652a7b	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
bfea94f0-7c97-49da-917d-eb78e291c41c	\N	\N	STANDARD	0fe8e8e2-21c5-42a0-a2a3-eacae9b51433	HAIKYUU_SHOYO_HINATA_STD_2026	100000.00	\N	t	2026-04-07 17:54:12.737973+07	\N	2026-04-07 19:43:39.143797+07
779b3d58-3803-44a7-bb65-46c8aaceb8b7	Original	10cm	Standard	be5d4cca-a9ba-4d56-87c9-d1feb483d1f6	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
cd5315a7-ed62-4b6c-ab64-befbecf21aa0	Original	10cm	Standard	88f8c6ef-a924-4681-840e-4a64a7652440	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
9be6ed6e-ec58-418b-9b22-bd1672c5bcdb	Original	10cm	Standard	edaca912-5f41-4dda-b254-5fa738e544a5	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
0f7390a1-a224-4a9e-b894-65de18a22c02	Original	25cm	Standard	a154193b-175f-4ca9-b5cb-9523cc8f29d5	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
bb41209e-1642-4af9-9ef5-7b2cd15de11a	Original	25cm	Standard	db5cb0f6-abe4-468c-9081-4ce431e1628b	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
d5ba4b1c-f064-4633-96bf-d54abadb4803	Original	25cm	Standard	91184985-1094-48fa-b08a-6e8920547ee5	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
57faff73-17c6-4d01-9564-c54e0d3ac937	Original	20cm	Standard	bf39a65e-e11f-44b3-8edb-bc883368dc5d	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
49b5e200-981f-464f-a771-ae9e0632cec8	Original	25cm	Standard	f937bdf7-84a4-4be9-ab4b-01afd8f8c9d0	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
da573ba1-9178-49f9-b860-b801860dceba	Original	15cm	Standard	d25bfbd5-55e4-4e04-91e0-0b1343157fac	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
3deec92c-3adf-4747-81e7-a0ff51fa3888	Original	25cm	Standard	fedf8cdb-4fc9-4f5f-871b-fea26a228745	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
2e7f9489-6eb6-4a4a-a6fb-641bd7601c97	Original	15cm	Standard	79b60802-52c4-4d0a-9038-8a8b7481fd46	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
e9af50ad-2d33-4c20-ae9f-2bf1795480ab	Original	15cm	Standard	f6ab3540-39ba-4da7-827b-6922f026b37b	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
eb92066b-e4a6-44f4-88c1-a3fb7639d8b6	Original	10cm	Standard	7fcf39e8-53f8-4adf-984f-d7b401a84c7d	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
8dfd9649-05d2-440d-8f2f-8d0cc3d13e2d	Original	15cm	Standard	78b9918d-5931-4491-a37b-7315f7f8bda2	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
7787b613-be77-4700-8c6b-3a84701723a0	Original	25cm	Standard	fecf1925-ca8b-4df4-a073-227f1ad3754d	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
8ee83952-4171-4bd4-a316-1fa72d52fa2e	Original	15cm	Standard	e961664c-c598-4382-9c5e-651b4250659b	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
c6485813-e74b-4490-a400-f3ad1898a3dc	Original	15cm	Standard	ee09f827-28c5-4dd3-9c94-5c597f8b1da9	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
2f9015b1-de6f-49f1-b562-d22f28055dfc	Original	15cm	Standard	aefeb232-86b7-4a12-a727-f3490d4ac1ca	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
063223e4-013e-411f-bd1d-a5b9d6ccb153	Original	10cm	Standard	9a40364a-9e09-4b19-97d6-3f0e9349d930	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
7f477040-1378-4467-8f8e-e3ee16fad46f	Original	25cm	Standard	a4815ec8-0c2c-4e6b-a988-9740d5e64550	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
2ce22332-1596-4769-a4cb-7475eac37ab1	Original	25cm	Standard	758e35c6-e374-4a3c-b1c2-e2d9d05ea3b2	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
4ff821d1-bc0f-4b69-a04c-cea855d18a17	Original	10cm	Standard	f53d77e9-f26c-40ef-8cbe-2d08d991adf0	\N	\N	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
b589a919-9bd9-4a6b-aa66-8d208a08cd60	Original	15cm	Standard	91683c3b-b743-45b1-af6e-d99d5420c5ce	truyn-tranh-truyn-ngn-doraemon-tp-1-default	0.00	\N	f	2026-03-15 13:58:21.397206+07	2026-04-07 16:45:36.308+07	\N
fc00e43b-feed-481a-b80a-3022d97dc816	\N	\N	\N	d8778022-5770-4019-b365-8217325c05dc	PL-0007	400000.00	\N	f	2026-03-21 21:32:07.16212+07	2026-04-07 16:45:36.308+07	\N
40124946-1b48-4de7-8f93-f004755dcdb8	\N	\N	STANDARD	db0417ab-98f0-4cd3-92ae-a45beecc1c84	NARUTO_ITACHI_AKATSUKI_STD_2026	1600000.00	1600000.00	t	2026-04-07 17:54:12.737973+07	\N	\N
8ff3716d-9512-4cfc-9710-68b87837f12a	\N	\N	STANDARD	d1fa0ec0-28af-45df-a7cd-28e8efda7afb	NARUTO_UZUMAKI_SAGE_MODE_STD_2026	1540000.00	1540000.00	t	2026-04-07 17:54:12.737973+07	\N	\N
6440c20a-8135-42b3-90df-5dbe0804b25f	\N	\N	STANDARD	53bf4cd2-7c16-454b-9bf9-64372dd62649	NARUTO_SASUKE_SUSANOO_STD_2026	1580000.00	1580000.00	t	2026-04-07 17:54:12.737973+07	\N	\N
8a109e82-db20-424f-bd8f-1e46ec11e53b	\N	\N	STANDARD	90e53ec5-85fb-4a20-9388-c6b00b2ce9c4	HAIKYUU_TOBIO_KAGEYAMA_STD_2026	1290000.00	1290000.00	t	2026-04-07 17:54:12.737973+07	\N	\N
3902ec14-e45b-4533-8847-a5693c41f0b0	\N	\N	STANDARD	7329a106-b87a-4834-aeb2-1fe20f6a5afe	NARUTO_KAKASHI_CHIDORI_STD_2026	1440000.00	1440000.00	t	2026-04-07 17:54:12.737973+07	\N	\N
41832f0e-bdcb-4548-a9df-3a4cc2447ad5	\N	\N	STANDARD	4d5a986f-d83b-490f-8ae7-9a74351d7459	BLUE_LOCK_SEISHIRO_NAGI_STD_2026	1340000.00	1340000.00	t	2026-04-07 17:54:12.737973+07	\N	\N
c6f118b3-1682-410d-975e-df9dedc475ca	\N	\N	STANDARD	ecd7d0f8-e104-4419-bed2-4d5d34a3e973	HAIKYUU_KENMA_KOZUME_STD_2026	1300000.00	1300000.00	t	2026-04-07 17:54:12.737973+07	\N	\N
d85b1699-c7c9-42b5-b160-61c8c038733c	\N	\N	STANDARD	0b2f3cfb-645f-48e9-b99e-aecc02d6dd81	BLUE_LOCK_POSTER_SET_STD_2026	225000.00	225000.00	t	2026-04-07 17:54:12.737973+07	\N	\N
adac33d9-8686-4350-be32-d06a4b0fc02d	\N	\N	STANDARD	0bb9e845-48ab-4ede-9723-70556844cdb9	NARUTO_POSTER_SET_STD_2026	225000.00	225000.00	t	2026-04-07 17:54:12.737973+07	\N	\N
29dbd43b-e280-43d4-8a57-a596d65080ad	\N	\N	STANDARD	7842300a-fb77-4cf7-844c-8c3ec0d9fd9f	HAIKYUU_POSTER_SET_STD_2026	225000.00	225000.00	t	2026-04-07 17:54:12.737973+07	\N	\N
02fac1e3-b4d8-4518-83d8-60e06a9be604	\N	\N	STANDARD	dd73990b-2427-4a52-803a-7d58737137e4	GHIBLI_TOTORO_KEYRING_STD_2026	190000.00	190000.00	t	2026-04-07 17:54:12.737973+07	\N	\N
\.


--
-- Data for Name: product_view; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.product_view (user_id, product_id, view_time) FROM stdin;
ee057613-3358-4a02-92b6-ba0a32e996e6	6732acc7-ba3b-4dd7-be4c-663d1e63d85b	2026-03-11 23:34:40.147127
\.


--
-- Data for Name: promotion; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.promotion (promotion_id, name, percent, description, start_time, end_time, is_active, code, max_discount_amount, max_usage, min_order_amount, type, current_usage, is_public, planned_reopen_at) FROM stdin;
6e497eb8-a70b-4b39-a202-5c9d787056c9	Summer Sale	10	Sale mùa hè	2026-04-03 13:00:00	2026-06-28 13:00:00	t	SUMMER10	\N	\N	9998.00	PERCENT	0	t	\N
289dfe76-a450-4bb9-9d5e-f373a513e773	Anime Week	15	Khuyến mãi anime	2026-04-03 02:00:00	2026-07-07 02:00:00	t	ANIME15	20000.00	5	19999.00	PERCENT	2	t	\N
\.


--
-- Data for Name: promotion_products; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.promotion_products (pp_id, p_id, promo_id) FROM stdin;
2176565d-1bb7-4eca-a2b0-9fc73ce423ce	cb567ca4-8841-49d0-aae4-0dbcc3616a2e	289dfe76-a450-4bb9-9d5e-f373a513e773
622c08de-41c1-4beb-9622-04de2d2ec7ad	9f2265b3-fcc9-466c-a08c-e935466aaeaa	289dfe76-a450-4bb9-9d5e-f373a513e773
f36d4d3f-14e4-46a3-b39a-0f932190731f	92ec0173-94fa-4a29-959d-b0baf466f83d	289dfe76-a450-4bb9-9d5e-f373a513e773
ac986de5-f4c8-404b-b56e-eaaf49c618b1	e42e0eb1-1c78-4920-ad50-08772660bd06	289dfe76-a450-4bb9-9d5e-f373a513e773
d7e086c7-f925-4091-bed4-a7cda32747bc	e5f12052-a4f9-4707-8a53-f68330753a59	289dfe76-a450-4bb9-9d5e-f373a513e773
f9d5ec14-bf37-4af1-9930-ed948700a20f	7eb77e53-0610-48cb-a374-47c6d8d8a44f	289dfe76-a450-4bb9-9d5e-f373a513e773
fd9824a7-42cd-4d13-83e4-d2fd607aa33f	b13ad5c3-7f3b-41d3-9323-a46ff19c5318	289dfe76-a450-4bb9-9d5e-f373a513e773
d9f9867d-b391-4ace-ad4d-d23bef05e060	ced65891-b117-4b68-b18a-dd7d9e83ec9e	289dfe76-a450-4bb9-9d5e-f373a513e773
1b3d97a7-decb-4730-9b37-6df176ad32b0	7a59fcf3-1469-46d4-805a-43799dbe5068	289dfe76-a450-4bb9-9d5e-f373a513e773
87a5e7d5-b1f2-409d-8b74-5321641f2756	fa7cf03f-d82a-4324-aaa4-e55739875714	289dfe76-a450-4bb9-9d5e-f373a513e773
1dd2a7ed-77c1-4a0e-aba1-e894540e2ebe	d8778022-5770-4019-b365-8217325c05dc	289dfe76-a450-4bb9-9d5e-f373a513e773
50a3e59c-77b8-48e3-90f8-0ba16af299c3	ba259e31-4a83-4ec9-a031-1182989132b5	289dfe76-a450-4bb9-9d5e-f373a513e773
2022016f-d950-42c9-afe2-7a4d85ac3e34	9c090414-ad99-41e6-9d98-2c8ed21c4c00	289dfe76-a450-4bb9-9d5e-f373a513e773
1be44522-7b01-4320-a8a8-5fd6db0fe2e4	2e23e722-6481-4fa7-9cb1-e379a0c8827f	289dfe76-a450-4bb9-9d5e-f373a513e773
e67b7b4e-ebe6-48dc-ba89-4cc52df0c43c	36a36cb9-cb70-406f-87bf-9a69792bf195	289dfe76-a450-4bb9-9d5e-f373a513e773
1dd1be3f-0231-4863-b0e7-465f76eb9521	9969ac8d-7610-4dc1-bfc2-537b845cc27d	289dfe76-a450-4bb9-9d5e-f373a513e773
2e573c00-2355-41e7-821e-b5805216b157	838e9de1-7565-4608-91fb-965299c4d933	289dfe76-a450-4bb9-9d5e-f373a513e773
7bc2fc74-262b-4ee8-8010-5baa173dd132	bec95242-d23c-439f-9293-ee3d5bed7ade	289dfe76-a450-4bb9-9d5e-f373a513e773
84c4f3f8-8ecb-4bd3-bef8-75f28b0fd765	907b5b00-7deb-48cf-92c7-0913598a4591	289dfe76-a450-4bb9-9d5e-f373a513e773
5bfdbf13-7a5d-43b5-99ef-bc730eb26edd	d5c7fb54-906e-45cb-a6a4-f74d43749c05	289dfe76-a450-4bb9-9d5e-f373a513e773
992c8d06-a93c-441b-8c30-b37d69e88bfe	838d2d2d-aafa-4294-8c68-13fd593b926e	289dfe76-a450-4bb9-9d5e-f373a513e773
9dfaa432-7e0d-4d46-8d6c-8a15dd7763b8	f6f09011-4b52-44c4-bc07-ca99dfd0955d	289dfe76-a450-4bb9-9d5e-f373a513e773
d4723454-aae7-4129-9bc7-87cc5f542bd9	a457fbd7-5b87-4d85-bc3b-a5da7bc46102	289dfe76-a450-4bb9-9d5e-f373a513e773
9332068e-a8bf-497d-aaa7-43cbe85ce4da	c21c7d39-8945-4e32-aa76-dc40661ed0dd	289dfe76-a450-4bb9-9d5e-f373a513e773
6d63def4-8e76-4201-9368-b0f4907bae23	949a3fda-ef11-430c-b3c3-2d98cf490f90	289dfe76-a450-4bb9-9d5e-f373a513e773
fdcc04a1-dde8-477e-8f80-aa61a3c3bc7b	a9271757-42ac-4d64-af0d-f44c30a29ceb	289dfe76-a450-4bb9-9d5e-f373a513e773
d61e9396-d2f3-4508-a056-9f78a97787f7	f0782585-f54e-4145-bc24-ddb2db3de772	289dfe76-a450-4bb9-9d5e-f373a513e773
5b9d646d-c3b2-48ee-8142-ec25d4ad7f16	927eb35c-eb01-4d97-a641-a5462e5dc36b	289dfe76-a450-4bb9-9d5e-f373a513e773
8eb5092a-935f-45ab-bd57-d5fa3a59dc36	9a100886-37ca-4298-b920-4725b885955e	289dfe76-a450-4bb9-9d5e-f373a513e773
bb682f9b-82cb-4944-b0ed-ad575ff43d6f	c08c7468-2788-4f70-b420-22616c8e4f85	289dfe76-a450-4bb9-9d5e-f373a513e773
5f15d97b-4625-42bc-8a77-5307549fcb26	bbd17e1a-84d2-4fc8-a140-eda5192b7fdb	289dfe76-a450-4bb9-9d5e-f373a513e773
3916ce93-a11e-44ba-9bba-239d8e5bb16a	f9a5b293-9a73-4cea-8151-2a80d2b2e881	289dfe76-a450-4bb9-9d5e-f373a513e773
02c9b6cb-db6b-4c59-be7e-0ea1e5cc8f33	c82821e5-0c34-44c0-8a25-841a212d242b	289dfe76-a450-4bb9-9d5e-f373a513e773
f4d30141-ccfa-46f8-a127-d1a41dbc439d	aa4e46a3-b4b6-4621-b240-bd78810f69f4	289dfe76-a450-4bb9-9d5e-f373a513e773
34da0dad-1ac4-425d-801c-4aaa18be8e59	a0e84a08-9854-4ed8-aa8a-4ecf6436162c	289dfe76-a450-4bb9-9d5e-f373a513e773
ac11ae81-e0cf-4f12-b5d0-90ce2fecde8f	83434d78-28b9-401d-852c-1e871f86d1b2	289dfe76-a450-4bb9-9d5e-f373a513e773
6fa08853-5275-4abb-a799-935fc785981f	df48e0e6-3ab2-4de3-94a7-7ae5061fdefa	289dfe76-a450-4bb9-9d5e-f373a513e773
1d2fea43-4d1b-438d-ab01-fc69abc2982e	f8fcdc1b-77e7-4868-bdf3-870b6a6e5731	289dfe76-a450-4bb9-9d5e-f373a513e773
7bdb95d2-f087-4149-8ed9-7b91370fb695	94f7d70b-7d9e-48db-9faa-b007e2cc4d6c	289dfe76-a450-4bb9-9d5e-f373a513e773
c4b878cb-e75f-40ee-8bfb-d9c410dc87d1	779e55f8-fedf-4039-954f-9203060e9037	289dfe76-a450-4bb9-9d5e-f373a513e773
ac23db91-69e6-4561-9a42-6318511428c7	d013c2aa-6426-4c0c-9e0f-2c3a5afcbf90	289dfe76-a450-4bb9-9d5e-f373a513e773
59a58421-0170-4625-b19e-8d501f4aae4a	d8e711f4-b886-42f8-abf8-f285de766d63	289dfe76-a450-4bb9-9d5e-f373a513e773
36afb802-67a7-4fc0-8daa-0dcc9caa353e	efcda465-4ce7-404d-886d-ac8fec0ed9c9	289dfe76-a450-4bb9-9d5e-f373a513e773
d8689b16-bcb7-4afd-b751-65b1fd0994e5	b9c34239-8bea-478f-a829-b31efaaaa3aa	289dfe76-a450-4bb9-9d5e-f373a513e773
ea2579c4-ac7b-4d9d-90fd-94706ad19431	99dc222b-fec5-4ec7-8b4e-dbe457291ada	289dfe76-a450-4bb9-9d5e-f373a513e773
a433e1e5-4f7b-4b6b-8dc9-8fb6b77d71cf	c9cddefd-8e00-487e-82d1-89efdbb1274e	289dfe76-a450-4bb9-9d5e-f373a513e773
211468fe-55bf-46f2-8976-add658c12a32	af795eb1-3b1d-46bf-82e8-62253a063ff1	289dfe76-a450-4bb9-9d5e-f373a513e773
6ab3ea16-7165-4a2f-9d8d-c8fb74c3df6c	882e8c94-984c-4954-a786-8ce002a65430	289dfe76-a450-4bb9-9d5e-f373a513e773
94437b70-f08f-43d4-bc4c-b64d4e0fde77	7034da90-4086-4a5e-ac76-97d63a14dd68	289dfe76-a450-4bb9-9d5e-f373a513e773
4257bfc2-b253-4f55-aa85-5a7b0a56f834	8f6c4474-2d6e-4b89-b9b2-997d76b0548f	289dfe76-a450-4bb9-9d5e-f373a513e773
8eee20ef-f5b5-41be-a721-31af526f7911	e6d2218b-6d5f-4be1-a339-2a0b3f13e5ba	289dfe76-a450-4bb9-9d5e-f373a513e773
e31eb70e-a894-473b-a6f1-e325fa7f3e1d	b6e07c3b-34cf-4130-8dd3-c0ad1d012f1f	289dfe76-a450-4bb9-9d5e-f373a513e773
d390e7c2-78cd-4b9c-a18e-eda4bad3d02d	c1b1acb9-0f6f-464c-bd33-dff0079a8da2	289dfe76-a450-4bb9-9d5e-f373a513e773
71c1a73c-caa8-47e8-8281-986d1c8a254a	e594c70d-1d9d-4972-96f0-782046a859d0	289dfe76-a450-4bb9-9d5e-f373a513e773
cb33074a-910e-47a8-98fa-e9afb3bd6d5b	81fcc76f-3302-4d3c-b1b3-4737cb6485ad	289dfe76-a450-4bb9-9d5e-f373a513e773
30cb2775-28e0-477c-bd82-d8ed61ac1963	970b9b16-f658-40d8-a8a5-0f54ebb96d9f	289dfe76-a450-4bb9-9d5e-f373a513e773
66bcdae9-f061-4158-8fff-bd640272de5c	9b95afcd-49e5-4c1d-a9fd-51048c7a000c	289dfe76-a450-4bb9-9d5e-f373a513e773
1a867323-d3e7-4769-a5dc-99a9a8af639b	f01511de-7e51-436d-bc8a-5ea867137aaf	289dfe76-a450-4bb9-9d5e-f373a513e773
bf566ee0-c2b0-4db8-b19e-0ac665bf3897	8c76cea9-ca76-4395-b686-9ae5dde1b6cc	289dfe76-a450-4bb9-9d5e-f373a513e773
125d0d96-b2aa-481e-8130-8b6556d0999d	8c5a35ba-56f8-4609-8b03-86b0e1adc42f	289dfe76-a450-4bb9-9d5e-f373a513e773
1dce1ac1-f863-42ba-a050-d95986680318	aa4bbdc5-926d-4539-9482-2a4752536183	289dfe76-a450-4bb9-9d5e-f373a513e773
ea497d51-af3d-4b43-a603-7a6f5e03a6f5	f5210dba-3ce6-4657-9031-71b6a02f11be	289dfe76-a450-4bb9-9d5e-f373a513e773
1bc59ccc-d9a4-470e-b340-f50221413468	a68042fb-dcd4-4e18-a770-6c7f5a433314	289dfe76-a450-4bb9-9d5e-f373a513e773
40b15e1b-f63c-4d52-a165-6914dce7401d	9df7c782-53ea-465c-a18a-b455d2d1d0a3	289dfe76-a450-4bb9-9d5e-f373a513e773
8bd3e22a-1979-48ad-b262-3dd6d2a1645e	c40547a4-b3c5-476f-98fd-7df9ccae7318	289dfe76-a450-4bb9-9d5e-f373a513e773
650435b1-8855-4ad7-abbb-7b32a243c9da	e18f3f88-b554-4c82-a22a-c4ac7114596e	289dfe76-a450-4bb9-9d5e-f373a513e773
80e45e22-835e-4f87-8638-52a48b50b20f	e26b8664-a3e9-4dba-89dc-f7f78c03a940	289dfe76-a450-4bb9-9d5e-f373a513e773
0bd90ae1-dad3-4384-b872-0829c941272e	e75e6291-1373-4112-9e1e-bfe5251b388c	289dfe76-a450-4bb9-9d5e-f373a513e773
81ac6dd2-c7af-42a4-94c6-0e2072b047da	fde03ae1-fbeb-49d1-963c-42e1613b11f6	289dfe76-a450-4bb9-9d5e-f373a513e773
c2f3090a-4c11-4fdb-8706-f3c2bd58abe6	7ad5841c-84bd-405e-91ec-6b1bb7126526	289dfe76-a450-4bb9-9d5e-f373a513e773
2703dd19-d050-4dba-b439-fe64636998a3	a1bcaffd-8a42-4bad-a7e9-f0dcc7d5c542	289dfe76-a450-4bb9-9d5e-f373a513e773
3c7a484d-d44d-4d65-8e35-55e733cb174d	e2c7802f-913c-44a5-ac45-9f77ae52c086	289dfe76-a450-4bb9-9d5e-f373a513e773
4ce32e51-552e-46ba-b0ef-254304d9dcdf	c700e20b-a36c-4288-8430-cc1bd0ad8cc5	289dfe76-a450-4bb9-9d5e-f373a513e773
dd1f47fe-aea7-4a39-a14c-b0a1c387f27a	ab169a60-40fe-48c9-9fbb-babcb06af4b7	289dfe76-a450-4bb9-9d5e-f373a513e773
931aaaa8-e994-4c2f-9f36-136de2b63048	c97b0332-986f-4e3c-ac98-db4be8e09c6a	289dfe76-a450-4bb9-9d5e-f373a513e773
315d8b53-3ef1-473f-b470-e148e038f30e	a9f33260-4828-4f45-ba9e-e32d11e87b35	289dfe76-a450-4bb9-9d5e-f373a513e773
db52bb7e-5a74-43cb-a543-9724939ba572	c0431101-4f68-4218-b0eb-9cc3afa3f8c9	289dfe76-a450-4bb9-9d5e-f373a513e773
1bb3ebcb-2119-4ec6-a6fb-160173e1f9c3	932ca019-ae8f-460a-8f86-2e7a21e6e683	289dfe76-a450-4bb9-9d5e-f373a513e773
a19f3100-8a44-478d-bc3e-ccb7346b5bf8	8056d464-5204-4534-a8d4-fbdd5cb5cd7e	289dfe76-a450-4bb9-9d5e-f373a513e773
e0e217a6-5d3a-49d8-bc9d-7c18e7ebc83c	8c4cea2f-2671-4af0-a50e-fcb534490d12	289dfe76-a450-4bb9-9d5e-f373a513e773
88709dfc-72d9-4cf9-94e1-2989c92ab1e5	eb332037-c15d-4b4a-bfde-12630eb9267e	289dfe76-a450-4bb9-9d5e-f373a513e773
34f61930-ee46-4e56-99ce-08250ad7e570	f62f7baa-3333-4434-ab7b-39374c06a33f	289dfe76-a450-4bb9-9d5e-f373a513e773
c4bebadc-4169-48d7-ad51-6955c69a380c	8eae863e-ac70-4e3d-839d-ab0ff17fd297	289dfe76-a450-4bb9-9d5e-f373a513e773
7831d3fd-bedc-4177-b1b6-7c91741f0d9a	f364799d-63d4-41f6-817d-aea5957093e4	289dfe76-a450-4bb9-9d5e-f373a513e773
e97442c3-12fa-4084-808e-2828d154915e	ea2960f3-c1b6-461c-bceb-1c1e9937c5cb	289dfe76-a450-4bb9-9d5e-f373a513e773
640cdb79-81c6-4222-8c12-7d5acd44286a	ef3a4b66-7cd9-48ef-90bd-69fac3bfd1ef	289dfe76-a450-4bb9-9d5e-f373a513e773
903041a4-5b2f-4af1-a789-7ec24c75e714	b96d1ec1-e5e0-4e9f-8e50-5979a290827d	289dfe76-a450-4bb9-9d5e-f373a513e773
33aacfa0-2681-447f-b6ea-8bd1cfc072b8	93ca8803-8473-40b5-8f6f-6f0e527f9e2d	289dfe76-a450-4bb9-9d5e-f373a513e773
259de7fd-c1a2-4fbb-81dc-3379fed812c8	ab785241-b1c1-40df-bbac-5f2c9c652a7b	289dfe76-a450-4bb9-9d5e-f373a513e773
0b16ddb6-c4f0-4689-95c3-563c252c06e9	be5d4cca-a9ba-4d56-87c9-d1feb483d1f6	289dfe76-a450-4bb9-9d5e-f373a513e773
95e2068c-166c-4a9d-bc29-a5b739fdf105	88f8c6ef-a924-4681-840e-4a64a7652440	289dfe76-a450-4bb9-9d5e-f373a513e773
f8ea538e-d74a-4332-aa40-d9901581a4fd	bf39a65e-e11f-44b3-8edb-bc883368dc5d	289dfe76-a450-4bb9-9d5e-f373a513e773
acd40c85-01a4-44c9-b11d-6df074eda2a6	f937bdf7-84a4-4be9-ab4b-01afd8f8c9d0	289dfe76-a450-4bb9-9d5e-f373a513e773
014ddcae-f4f4-493c-9e42-cea1cf0e0fff	d25bfbd5-55e4-4e04-91e0-0b1343157fac	289dfe76-a450-4bb9-9d5e-f373a513e773
d7996218-65f5-40e1-94fb-9d45e197b7b1	7fcf39e8-53f8-4adf-984f-d7b401a84c7d	289dfe76-a450-4bb9-9d5e-f373a513e773
4d8f7ade-615a-49c6-b790-58334eba5b62	78b9918d-5931-4491-a37b-7315f7f8bda2	289dfe76-a450-4bb9-9d5e-f373a513e773
8d12c75d-18c5-4d1f-a2dc-b02b0f44e1fe	fecf1925-ca8b-4df4-a073-227f1ad3754d	289dfe76-a450-4bb9-9d5e-f373a513e773
6fe902e1-7dee-4a72-9724-d30856ddbeff	e961664c-c598-4382-9c5e-651b4250659b	289dfe76-a450-4bb9-9d5e-f373a513e773
35fff0c6-6181-4867-848a-dfc046e3d15a	ee09f827-28c5-4dd3-9c94-5c597f8b1da9	289dfe76-a450-4bb9-9d5e-f373a513e773
bd11ceae-0adc-486e-ab4c-42dfda826eee	aefeb232-86b7-4a12-a727-f3490d4ac1ca	289dfe76-a450-4bb9-9d5e-f373a513e773
32728373-4e9c-4773-aedb-dc27887249a1	cb456fa8-3207-4a92-bde6-baad53599e4a	289dfe76-a450-4bb9-9d5e-f373a513e773
70e80caa-b626-43c8-888a-9d985ccbd7d0	9813c4f7-2d9c-4feb-a188-f9ec317caf40	289dfe76-a450-4bb9-9d5e-f373a513e773
cf20b121-48ef-460b-b7d2-6c91e6257546	91683c3b-b743-45b1-af6e-d99d5420c5ce	289dfe76-a450-4bb9-9d5e-f373a513e773
bbbf2197-ab0d-4a12-95be-9861880ccfa1	a9e1ffa1-db62-4661-9371-3361caed126e	289dfe76-a450-4bb9-9d5e-f373a513e773
17faa098-fa7a-4afe-b9b6-4798e019b616	b399cef0-9653-4674-88d8-6146755779d2	289dfe76-a450-4bb9-9d5e-f373a513e773
e4aa5e71-5024-4736-9f6b-a941ad3c64cf	5b2fee14-c35e-49bc-888b-9a06247b04da	289dfe76-a450-4bb9-9d5e-f373a513e773
2a8364e5-ff31-4c5a-8214-3cb426477c17	b904ccfb-be04-4443-b570-e905b5343a9a	289dfe76-a450-4bb9-9d5e-f373a513e773
e7086706-078b-420d-abb7-1af7c6203334	6732acc7-ba3b-4dd7-be4c-663d1e63d85b	289dfe76-a450-4bb9-9d5e-f373a513e773
ee28f402-3b85-4cc2-8b95-1454cecfa0c2	82d97082-23de-4ad8-ad2f-af48af77edc4	289dfe76-a450-4bb9-9d5e-f373a513e773
7ff89593-9e84-4199-ab5f-9a64de301856	9800d477-4156-4975-8e61-48957f513893	289dfe76-a450-4bb9-9d5e-f373a513e773
522cc52e-4956-4324-b8a7-30cb518bf32a	7ff1ce71-8b56-46ec-8a82-7294feea407d	289dfe76-a450-4bb9-9d5e-f373a513e773
8312f3d8-e3d3-4686-a068-7900a9e4c0ca	719a35a0-7311-4462-9099-88d7615f57f9	289dfe76-a450-4bb9-9d5e-f373a513e773
01d6e2be-da3e-49d0-8076-1ff20c3f11ee	753531d4-5115-4757-b043-aa79d207ccfa	289dfe76-a450-4bb9-9d5e-f373a513e773
94bec4d4-658d-4796-8eef-195a3b696a51	e80065fa-2aa1-416e-8d9b-fdb890ab69b3	289dfe76-a450-4bb9-9d5e-f373a513e773
8c78f2fb-8267-4c8e-a0cb-aa812d6d73f0	b4764a83-7ded-4fa8-abc7-824b237d18cd	289dfe76-a450-4bb9-9d5e-f373a513e773
0274b394-d68a-4ede-ae7a-7cb936881aab	fdcab5be-19c5-41ca-a246-c8272362dbfa	289dfe76-a450-4bb9-9d5e-f373a513e773
dc3743c3-0cb6-47f8-84c3-65fce880e35d	97b81ae0-4be6-4f95-ab0f-e0d42014e359	289dfe76-a450-4bb9-9d5e-f373a513e773
f5fa37cd-f310-4c0f-a488-dd099ec47bde	9e09edfc-8e0b-477d-a5c8-d0245a0c62ca	289dfe76-a450-4bb9-9d5e-f373a513e773
ab3f9574-45ad-4cf8-a0a9-b547a991bb62	8c9c101f-e743-406a-afac-3212c3f77b51	289dfe76-a450-4bb9-9d5e-f373a513e773
7e379646-4a02-4fb2-8e82-743c4057ee67	dc2e7d04-21b1-4f57-9b00-fd6166ecb61e	289dfe76-a450-4bb9-9d5e-f373a513e773
e702b775-a01c-4133-b11b-77d400186d95	7aca3c35-d9fb-481a-9472-f7ee5e50acef	289dfe76-a450-4bb9-9d5e-f373a513e773
a074876a-3ed4-4a06-badc-05da91e17dbd	84b88436-0107-47fa-beab-05a3b4ea9a1e	289dfe76-a450-4bb9-9d5e-f373a513e773
105f25e6-86d1-4e0d-a26a-c807dd5d26be	de2a6f71-9bd0-4739-871a-4884f0e89216	289dfe76-a450-4bb9-9d5e-f373a513e773
389b41bb-a9bc-4c44-a1bd-80485bc8c7e5	f54e3ea9-5176-455e-87e5-aad58babae51	289dfe76-a450-4bb9-9d5e-f373a513e773
58f9034f-bdd5-42be-8622-6c68db917c13	c81adbf1-0343-4777-a48e-5192be771d50	289dfe76-a450-4bb9-9d5e-f373a513e773
fbc79821-20fc-46a0-85e2-870c7d7a2322	83d2be4c-8b4e-4d4a-90bc-95b3557af831	289dfe76-a450-4bb9-9d5e-f373a513e773
ba61320c-6717-4fdb-b5ae-f18b2edc7101	b9e5e558-653b-4e34-ba23-8fa6eb0f1cc2	289dfe76-a450-4bb9-9d5e-f373a513e773
92b86f06-aa88-45f3-90ad-ea58c0a1bf1d	87abe156-f656-456c-b62f-53c7a92b59e7	289dfe76-a450-4bb9-9d5e-f373a513e773
4bec1498-0b52-42b9-a098-67fd1957b8cf	dc12d1f0-f54b-41c6-a95e-f072ec21cddc	289dfe76-a450-4bb9-9d5e-f373a513e773
14dd4f52-d7ef-4412-8825-5f23896e1bf3	edaca912-5f41-4dda-b254-5fa738e544a5	289dfe76-a450-4bb9-9d5e-f373a513e773
8bd6af09-a6ae-411e-a8f6-9cbcb5b6ff99	a154193b-175f-4ca9-b5cb-9523cc8f29d5	289dfe76-a450-4bb9-9d5e-f373a513e773
1b1a0dc4-53cf-4365-b5be-047c81d5baa8	db5cb0f6-abe4-468c-9081-4ce431e1628b	289dfe76-a450-4bb9-9d5e-f373a513e773
d58b3d78-f94b-4977-b408-5d4ac8e94392	91184985-1094-48fa-b08a-6e8920547ee5	289dfe76-a450-4bb9-9d5e-f373a513e773
dd91e781-f491-493d-aaed-e04f60a7e96a	96eb8194-8532-46cf-88b8-a6ee21f22dfa	289dfe76-a450-4bb9-9d5e-f373a513e773
b48faebd-dbdc-4eb9-9eeb-ecca6f428a99	fedf8cdb-4fc9-4f5f-871b-fea26a228745	289dfe76-a450-4bb9-9d5e-f373a513e773
ed1dbd3b-89d1-4240-b9a4-50d5b6ae2a8c	79b60802-52c4-4d0a-9038-8a8b7481fd46	289dfe76-a450-4bb9-9d5e-f373a513e773
0c23b5e3-f16a-4ea9-a725-174496e21e39	f6ab3540-39ba-4da7-827b-6922f026b37b	289dfe76-a450-4bb9-9d5e-f373a513e773
588def01-262b-431a-a3bf-b6820e8db5cd	1e43e68d-f824-402a-865e-8eeec260c036	289dfe76-a450-4bb9-9d5e-f373a513e773
d41d7da0-1134-40be-b0d6-3bbf29b59d1b	7a2ae588-a07e-4e3e-a5d4-e209cc69f6ee	289dfe76-a450-4bb9-9d5e-f373a513e773
5746bd2b-bf40-48cf-a4a7-31856ab4958c	db7649ac-3279-42e7-b016-5ea869483cc5	289dfe76-a450-4bb9-9d5e-f373a513e773
6f170bed-6cbd-44a5-bb36-b525c17f59be	84003aef-e4bc-45d9-a30b-80b29bc99ccf	289dfe76-a450-4bb9-9d5e-f373a513e773
4755a59e-9a12-46f6-8540-757b39430ac0	9a40364a-9e09-4b19-97d6-3f0e9349d930	289dfe76-a450-4bb9-9d5e-f373a513e773
a4a9eaaf-da49-44aa-9496-4e41b374004a	a4815ec8-0c2c-4e6b-a988-9740d5e64550	289dfe76-a450-4bb9-9d5e-f373a513e773
5ca1b435-f423-430a-9ee9-7b2ff8c2c89c	758e35c6-e374-4a3c-b1c2-e2d9d05ea3b2	289dfe76-a450-4bb9-9d5e-f373a513e773
a1208a9e-3694-4f84-a750-def9bbcd94e7	f53d77e9-f26c-40ef-8cbe-2d08d991adf0	289dfe76-a450-4bb9-9d5e-f373a513e773
252d74ce-3a2c-4726-9875-15a7806a69e5	91683c3b-b743-45b1-af6e-d99d5420c5ce	6e497eb8-a70b-4b39-a202-5c9d787056c9
33d82557-84eb-4f84-bb5f-c9e1a40abbd0	96eb8194-8532-46cf-88b8-a6ee21f22dfa	6e497eb8-a70b-4b39-a202-5c9d787056c9
\.


--
-- Data for Name: receipt; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.receipt (receipt_id, receipt_date, total_amount, supplier_id, note) FROM stdin;
293b0747-a76b-4866-ae0f-c1759c2cc8f1	2026-03-20 11:06:00	1000000.00	9bff5b0e-7f95-4bcc-b4a2-faa090b2fb7f	Hàng đợt 1, giao tại kho 1
\.


--
-- Data for Name: refresh_tokens; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.refresh_tokens (id, created_at, expiry_date, revoked, token, user_id) FROM stdin;
a0f0763a-4017-4a4a-8b83-59c84ba7c68e	2026-03-12 19:08:49.628243	2026-03-19 19:08:49.612908	f	26b94656-2a6c-4d06-b1a0-ac880c261549	78591210-c179-446a-946a-09af8f66bc1d
4cc9dfb2-51f4-4a45-906e-bee5154fd8ff	2026-03-12 19:29:36.978037	2026-03-19 19:29:36.977494	f	231a01b7-ef01-4902-afd4-7af68b81478d	78591210-c179-446a-946a-09af8f66bc1d
476634d0-0d6c-43b3-8159-ff484dbcd358	2026-03-12 20:03:54.176419	2026-03-19 20:03:54.175416	f	da54192f-1512-4dae-aff4-51c2b56a814b	e7e79c91-5aa9-498a-851d-051ee0161056
c14f0d70-fc21-4625-b11c-a2f49a38609d	2026-03-12 22:44:49.466776	2026-03-19 22:44:49.464777	f	6bcb6c99-25b4-439b-8f50-f476a3ec50dc	ea0de5b1-756a-41aa-a147-5d6049417fa5
38d1f0ba-9f7c-4ff4-89e4-29e4025ab286	2026-03-12 22:45:50.060554	2026-03-19 22:45:50.060554	f	5b0a5155-8127-4052-b513-cd133716e956	e7e79c91-5aa9-498a-851d-051ee0161056
b8be27c8-1f08-4b9c-b583-a21d044da641	2026-03-12 22:59:18.788658	2026-03-19 22:59:18.787288	f	a331880d-ed77-4cfa-ac7b-ed6b6fea7aad	e7e79c91-5aa9-498a-851d-051ee0161056
5a4b17c6-d0b7-4829-9300-0a8edc0f4b4b	2026-03-12 22:59:30.936721	2026-03-19 22:59:30.934774	f	aeedfd1e-2d43-4f10-82d2-0808d21bd20a	ea0de5b1-756a-41aa-a147-5d6049417fa5
0d8e4cfe-779f-49b2-8bf4-b0da2e19f770	2026-03-12 23:10:50.633742	2026-03-19 23:10:50.632734	f	02931553-406f-407f-a5e4-1f33047034bb	e7e79c91-5aa9-498a-851d-051ee0161056
b9d91f71-196a-4586-8cff-719a75308396	2026-03-13 17:27:35.292481	2026-03-20 17:27:35.288718	f	e7d5ca4e-4764-49bd-8a44-23933f99fff5	78591210-c179-446a-946a-09af8f66bc1d
7f3b8253-2f0b-44b9-b5ed-b02a078300d4	2026-03-13 17:29:33.853092	2026-03-20 17:29:33.853092	f	278ea59e-bc87-4a46-a920-c444fdff548e	e7e79c91-5aa9-498a-851d-051ee0161056
498a3fb5-c085-4c56-a0e4-7486108cd415	2026-03-15 14:11:53.143803	2026-03-22 14:11:53.131976	f	61bc8d7e-5cbd-4243-8dbf-841b31268796	e7e79c91-5aa9-498a-851d-051ee0161056
b95f4f52-d272-4957-910a-0d40df566943	2026-03-15 14:15:11.329858	2026-03-22 14:15:11.329858	f	bce55169-0af6-4ddc-863f-cb1d0e4153e6	78591210-c179-446a-946a-09af8f66bc1d
2e236409-0f01-4f32-b242-cd48bcb1f0ff	2026-03-15 14:15:44.628609	2026-03-22 14:15:44.628609	f	688f2be0-fffb-4429-a2c6-e73338640d66	78591210-c179-446a-946a-09af8f66bc1d
0cb9281c-0717-4f84-b97a-2572fa9b2c4f	2026-03-15 14:15:57.176665	2026-03-22 14:15:57.176665	f	543f3750-d1a6-4462-94a1-8e5b8f39047b	e7e79c91-5aa9-498a-851d-051ee0161056
1573b902-4dc2-4ef8-ad37-c5f6b683badf	2026-03-15 14:18:38.354111	2026-03-22 14:18:38.354111	f	f3467f4b-ddc3-4041-961b-e889cddfefde	ea0de5b1-756a-41aa-a147-5d6049417fa5
cd2961b6-e5ac-46de-9647-ab72040386d9	2026-03-15 14:18:45.376221	2026-03-22 14:18:45.376221	f	6e87df0a-f5fa-4fc3-a55f-43b371f730b7	ea0de5b1-756a-41aa-a147-5d6049417fa5
011c570e-eb07-407b-b694-d6dbaf483f08	2026-03-15 14:20:03.618657	2026-03-22 14:20:03.615649	f	bab8f4a6-c302-403c-beb1-9deb4103a90e	ea0de5b1-756a-41aa-a147-5d6049417fa5
07fe912a-41bd-44a1-9901-8eac8b7d2fa9	2026-03-15 14:47:01.564252	2026-03-22 14:47:01.560975	f	d075667d-8ac0-44aa-a3c3-67e036dff980	ea0de5b1-756a-41aa-a147-5d6049417fa5
04ec0b22-6c7d-482b-a7e8-2f746f2d0bdf	2026-03-15 17:40:50.783853	2026-03-22 17:40:50.766789	f	261ce5fd-796c-4d3d-8531-1ea00e2c2e69	e7e79c91-5aa9-498a-851d-051ee0161056
76c903d9-59eb-445d-b32a-6e179599382f	2026-03-15 18:02:47.058865	2026-03-22 18:02:47.058865	f	7bbe6b96-d667-4064-b488-82fc237d6896	5a3ffc44-5fd4-4558-a456-18a87ca3b49d
8c7eeb12-1bcf-4da1-a634-21627f179aae	2026-03-15 18:22:16.975557	2026-03-22 18:22:16.968819	f	795097e6-a868-4dd3-9e9a-3d4fa459df9d	e7e79c91-5aa9-498a-851d-051ee0161056
aaf024c4-7af1-4c2e-a818-7b79c539dd43	2026-03-15 22:48:53.33966	2026-03-22 22:48:53.322947	f	b6385a09-d2c5-4445-ade0-347cf46f190c	e7e79c91-5aa9-498a-851d-051ee0161056
0bd8631a-7077-40be-a8ec-148df8540f7b	2026-03-17 02:43:28.241767	2026-03-24 02:43:28.237861	f	9b429935-f611-498e-9068-b9b147c14e89	ea0de5b1-756a-41aa-a147-5d6049417fa5
1ddc0171-2319-42e5-a6db-87a42782e339	2026-03-17 02:59:02.648896	2026-03-24 02:59:02.648896	f	201d2d25-f7bf-4eec-abc0-377ed341dede	ea0de5b1-756a-41aa-a147-5d6049417fa5
d9664bb3-e491-4633-9d2a-99661ff92e97	2026-03-18 17:32:27.296065	2026-03-25 17:32:27.277017	f	3adb3a12-535d-4f4c-9c3e-cab89da1703a	e7e79c91-5aa9-498a-851d-051ee0161056
03f3e922-cae5-46bb-82b5-bb331b26f185	2026-03-18 17:34:47.802284	2026-03-25 17:34:47.802284	f	9c517346-0cee-4ffd-a8d3-20df0e92a29c	e7e79c91-5aa9-498a-851d-051ee0161056
a2f1de34-8cff-4de5-814c-840582e43665	2026-03-18 18:52:08.432854	2026-03-25 18:52:08.421531	f	935889a0-4859-4106-ba9a-122302e7e803	e7e79c91-5aa9-498a-851d-051ee0161056
a5a17b3f-9d77-44ec-ab3b-7d1e09757d15	2026-03-18 18:55:00.722502	2026-03-25 18:55:00.7215	f	dc0e7577-c3f1-4915-aa9e-01d380f21f16	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
3a8429e2-3bf3-4b5e-aca9-a3677422f916	2026-03-18 18:55:13.355522	2026-03-25 18:55:13.354512	f	4586cfd4-b6b0-4e86-a9d1-047b9f1d1ab5	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
3f1c6c38-d186-4f9f-ad21-28b0b5a4261c	2026-03-18 19:09:40.675174	2026-03-25 19:09:40.668626	f	52bbec82-2c99-4591-8796-0d6c25b0b3ac	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
642a4d2f-3a84-47c6-a3a3-b53dcf1c03df	2026-03-18 19:14:31.976235	2026-03-25 19:14:31.97523	f	21bb9a8b-dc7e-4542-a8fc-ded09242e088	e7e79c91-5aa9-498a-851d-051ee0161056
f160cda8-7384-412c-b5c2-b4014498aa3e	2026-03-18 19:16:50.722911	2026-03-25 19:16:50.722911	f	c8d060e0-62dd-4524-9783-62aece4eebd8	78591210-c179-446a-946a-09af8f66bc1d
d6f83fe2-e123-4a11-a478-8ba1e332cf86	2026-03-19 21:33:27.767155	2026-03-26 21:33:27.762065	f	0ec277d1-893e-4277-8b9c-22219b2dacb1	78591210-c179-446a-946a-09af8f66bc1d
2cf633b1-3458-48b5-ac61-1496529506cc	2026-03-19 21:34:23.136129	2026-03-26 21:34:23.136129	f	0d2eadad-51db-4428-bb55-b8947ad48dda	e7e79c91-5aa9-498a-851d-051ee0161056
e0c0324d-5f06-46d5-b6a0-1b3976b5b382	2026-03-19 21:35:44.58083	2026-03-26 21:35:44.579833	f	8b40f9ad-763d-4fe4-9720-62a41180fdf8	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
c51cc0af-69e1-4aeb-b387-0f6fb39fbfaa	2026-03-20 00:30:35.78888	2026-03-27 00:30:35.782741	f	9211e003-8b36-49c3-a5d4-3ed05a18c411	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
29dee0ad-6124-4004-aa1a-9d7ff67d1f46	2026-03-20 02:07:45.760423	2026-03-27 02:07:45.760423	f	cfda4161-7383-4de8-bc94-7b5de60347f6	78591210-c179-446a-946a-09af8f66bc1d
5148dee6-261b-4f2c-932e-69062a1a8050	2026-03-20 03:07:37.475574	2026-03-27 03:07:37.472921	f	4fb619a4-3c26-44b8-8f7d-6384ade059e5	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
25563768-d7cb-4ed0-acc7-dee6c0c44117	2026-03-20 04:41:23.015616	2026-03-27 04:41:23.013524	f	ee5f4b05-3095-4c8e-8ffc-a3499a4ed0ce	5a3ffc44-5fd4-4558-a456-18a87ca3b49d
98807cf9-b406-46be-8df2-841a2623d757	2026-03-20 04:42:18.559059	2026-03-27 04:42:18.559059	f	0adbc8af-0428-4149-9fc9-34d674f7cd59	5a3ffc44-5fd4-4558-a456-18a87ca3b49d
209394c4-5e84-4b2d-9845-1f04d3dc9244	2026-03-20 04:46:44.317463	2026-03-27 04:46:44.317463	f	09a1a9dc-ded5-4cd3-b2b3-a60e3a724fbb	5a3ffc44-5fd4-4558-a456-18a87ca3b49d
b1949ff3-b8a4-43c9-811f-4062db41b050	2026-03-20 04:47:14.116573	2026-03-27 04:47:14.116573	f	8f13c44b-85ed-4e58-b4df-be6e6e424302	5a3ffc44-5fd4-4558-a456-18a87ca3b49d
6ac7d4c6-1f40-4268-871d-ae81c6cfe71a	2026-03-20 04:49:27.172528	2026-03-27 04:49:27.169515	f	3e7c5c36-3143-48bd-8cae-034e796849cb	5a3ffc44-5fd4-4558-a456-18a87ca3b49d
7066c436-2758-4da6-8743-1bbab0de8512	2026-03-20 04:54:03.224429	2026-03-27 04:54:03.224429	f	d94c0b39-6cd1-49aa-bb69-a1708e7a62aa	5a3ffc44-5fd4-4558-a456-18a87ca3b49d
68f3c5e3-6a8e-4a7c-bced-fab5ee4733d8	2026-03-20 13:41:27.109025	2026-03-27 13:41:27.105025	f	a6d9e419-03b2-41a5-b830-cf21db6f6bee	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
5bbe9d9e-85ea-4814-b4ed-25ad01cc464a	2026-03-20 13:42:28.081172	2026-03-27 13:42:28.081172	f	ba8c0edf-bd3c-4f32-ba93-0f4e7f1d59ab	e7e79c91-5aa9-498a-851d-051ee0161056
12e50253-96da-4bb2-8f41-9039bb55de58	2026-03-20 14:36:10.456994	2026-03-27 14:36:10.455884	f	5f0b0a19-402c-40c7-b139-9ef2c8c25212	5a3ffc44-5fd4-4558-a456-18a87ca3b49d
b0da7de3-a668-4941-8582-d8f439bbbea2	2026-03-20 14:38:35.634651	2026-03-27 14:38:35.634651	f	7d93309d-f644-4aca-a1db-12de850f1666	78591210-c179-446a-946a-09af8f66bc1d
eb39d5b6-0ac1-4f5a-85d1-6122a3756c20	2026-03-20 15:57:50.068097	2026-03-27 15:57:50.05794	f	a050b6cc-ca12-430b-bed4-d3cea68a9953	ea0de5b1-756a-41aa-a147-5d6049417fa5
70045636-c60e-44ea-a5d1-b86606e3e285	2026-03-20 15:58:39.623631	2026-03-27 15:58:39.623631	f	a164d715-898a-4024-abe3-03e740343ee0	ea0de5b1-756a-41aa-a147-5d6049417fa5
4dba6ab9-fedb-466d-9621-7e03f7150a57	2026-03-20 18:18:19.442255	2026-03-27 18:18:19.438646	f	a7a57118-3c19-4a1c-9c14-6d166d0dd11a	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
aeb09dcb-b386-458a-b267-9a5f628f8eda	2026-03-20 18:21:31.696381	2026-03-27 18:21:31.696381	f	86e06f0c-b852-42d9-806e-fa7b97c7815b	78591210-c179-446a-946a-09af8f66bc1d
d39320ce-a02b-4f8b-8ed4-30ea493436b5	2026-03-20 21:36:13.979652	2026-03-27 21:36:13.97654	f	cc328222-7969-45e5-9fa5-ff18f86f51e9	78591210-c179-446a-946a-09af8f66bc1d
36244511-13eb-42d2-831f-be5040189cdb	2026-03-20 21:36:39.156663	2026-03-27 21:36:39.156663	f	40718238-0732-4240-a324-29bf676b62eb	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
e3c75184-2ea1-4792-8eb6-6b1e793b506b	2026-03-20 22:00:22.519647	2026-03-27 22:00:22.514358	f	14e5f399-f5c6-4824-9710-37e91439cf59	78591210-c179-446a-946a-09af8f66bc1d
55aa1864-0e45-4f76-9fa5-003970b8511c	2026-03-20 22:01:23.399699	2026-03-27 22:01:23.399699	f	7fd2fc23-1c34-4237-8caf-91785821d966	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
2b7b457b-612a-4f47-8e3e-341a79f71fa6	2026-03-20 23:06:24.843442	2026-03-27 23:06:24.842431	f	ad8bce08-5fc0-455a-9c74-7649512c0344	e7e79c91-5aa9-498a-851d-051ee0161056
698613f4-352d-41fa-a730-326e9fb803a6	2026-03-20 23:38:57.241446	2026-03-27 23:38:57.241446	f	a8f422b6-41ba-432f-884c-54b086ee24bf	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
1bbf8855-3ca4-463a-a455-1d3bffb50cc3	2026-03-20 23:39:24.394862	2026-03-27 23:39:24.394862	f	8b151082-7d34-4c4d-add9-4d7ee559f2e7	e7e79c91-5aa9-498a-851d-051ee0161056
15dd9e62-3ec0-4685-ae98-d8879f497262	2026-03-20 23:39:55.229134	2026-03-27 23:39:55.229134	f	0eb1633a-2fe0-4f6c-84cc-bbdd7d5c33b7	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
2f26ea1e-f2cf-4fde-b3e7-371645549ab0	2026-03-20 23:53:22.67625	2026-03-27 23:53:22.675152	f	ec986529-6efc-4838-9708-85cdabffa4cf	e7e79c91-5aa9-498a-851d-051ee0161056
932df691-e34b-4340-857e-f63e7a5eb886	2026-03-21 14:46:16.7631	2026-03-28 14:46:16.762101	f	9de42996-f706-4a60-ab43-ee28dfd6b5e4	e7e79c91-5aa9-498a-851d-051ee0161056
b46589b7-6e1a-4885-9558-fbd8c4587f55	2026-03-21 16:16:03.588161	2026-03-28 16:16:03.588161	f	d3189fde-13e8-4c12-b845-f5a9d80e9b84	e7e79c91-5aa9-498a-851d-051ee0161056
7ad85929-1cdd-4620-ad61-afa813821221	2026-03-21 17:49:55.876342	2026-03-28 17:49:55.876342	f	c4e9246c-091a-47e8-ad6e-98f49c8ff46b	e7e79c91-5aa9-498a-851d-051ee0161056
cef929b4-8af2-4836-ad7f-b643376bac83	2026-03-21 19:13:53.254128	2026-03-28 19:13:53.254128	f	a8ad9551-9e6b-47b4-a15a-3605471d1554	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
bdde8a84-fbe8-416f-bb1a-3212edccfe52	2026-03-21 19:32:39.693232	2026-03-28 19:32:39.693232	f	46534d71-9b79-4c8e-9b60-389c00b68466	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
268868dc-2653-4339-8606-e75eb9b363eb	2026-03-21 19:46:01.242604	2026-03-28 19:46:01.241601	f	d2ea191d-8e75-40f6-9d9d-345045ff70f1	e7e79c91-5aa9-498a-851d-051ee0161056
29062bdb-9fc8-45aa-8161-e452b38f94f5	2026-03-21 19:54:47.417356	2026-03-28 19:54:47.416696	f	38633412-2340-4b50-b8e1-0f85eaedda32	3f73a23c-6b04-4807-af3d-9b3fd723dfe9
67893105-3b83-46cd-aff1-78c2b4668b78	2026-03-21 20:05:55.089613	2026-03-28 20:05:55.089613	f	9e4517d0-cfba-4747-aff2-90fe07e4879f	e7e79c91-5aa9-498a-851d-051ee0161056
843ba27b-e5c9-4814-a1b1-cd2e7940ea50	2026-03-21 20:27:52.233419	2026-03-28 20:27:52.233419	f	453c3e5b-2732-4604-a9fe-0742e3ddd910	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
6d4c498d-1d3d-40b5-9d6a-b11a95530cac	2026-03-21 20:33:48.005192	2026-03-28 20:33:48.005192	f	8a47496b-1ab5-463c-9706-b6c616600794	78591210-c179-446a-946a-09af8f66bc1d
7b687e05-b35b-4a5e-a7e9-2fc5d69b62d5	2026-03-21 20:53:17.483279	2026-03-28 20:53:17.483279	f	7803df6e-ad62-426a-9a88-f90c01acde2e	78591210-c179-446a-946a-09af8f66bc1d
22355bef-9d35-4277-b8ca-80e4c3c63b87	2026-03-21 20:35:11.34932	2026-03-28 20:35:11.34932	f	02088568-eaab-47f6-b2a2-2420d0c643a3	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
ab77896b-75f8-4bab-9331-392c89f925da	2026-03-21 20:36:10.708562	2026-03-28 20:36:10.693437	f	338f7a44-ebc2-460d-91b0-69bd3a444670	78591210-c179-446a-946a-09af8f66bc1d
061a5c85-4cac-4572-980a-4c8993d2fba6	2026-03-21 20:46:08.322508	2026-03-28 20:46:08.322508	f	f21c3e61-74a8-43b8-b0e3-20603c60591a	e7e79c91-5aa9-498a-851d-051ee0161056
bbefc535-b8f7-46e0-a110-fa5e1539abdb	2026-03-21 20:56:03.86586	2026-03-28 20:56:03.86586	f	c44df32b-3dbb-426f-b931-57daa42b9e54	e7e79c91-5aa9-498a-851d-051ee0161056
4cbfb753-7e1b-47a2-8494-ba4d8c4bcf7e	2026-03-21 20:56:56.095349	2026-03-28 20:56:56.095349	f	925d265d-8c5f-4624-8219-f660fa3a0188	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
60b0821d-0e81-4c87-9969-7d67fc3a1b5e	2026-03-21 20:57:52.68251	2026-03-28 20:57:52.68251	f	20691b9a-ea8c-49be-80b2-f98a9ee5f01c	e7e79c91-5aa9-498a-851d-051ee0161056
70bf6a70-820d-48a8-8c70-f7a618dfa352	2026-03-21 21:02:50.347378	2026-03-28 21:02:50.347378	f	d74beb04-50ca-49b2-9a46-1636afbfa5b5	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
3b327e52-d277-48b4-8023-1999ec4c9d88	2026-03-21 21:11:21.128212	2026-03-28 21:11:21.128212	f	7b051984-6895-4584-9586-4ca7801343da	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
7299c6ba-398c-4d76-a466-b3bb2d9b8858	2026-03-21 21:11:50.395408	2026-03-28 21:11:50.395408	f	6006d359-d451-4583-90c7-e1fd6b56b1d2	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
69faa758-e96f-4d1a-b3ab-0474d484037a	2026-03-21 21:28:05.980582	2026-03-28 21:28:05.980582	f	bda162a2-bc19-4697-bc00-2f13e63fd4ac	e7e79c91-5aa9-498a-851d-051ee0161056
eda8564e-7868-40ef-ab13-c0ba120f96a2	2026-03-21 21:33:49.596493	2026-03-28 21:33:49.596493	f	7f6f90f4-c618-45ef-9720-334c0eee912c	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
97ecd54f-8226-4f82-adb4-d29804bd1910	2026-03-21 21:35:10.005404	2026-03-28 21:35:10.005404	f	c4255511-2fc0-4fc7-807e-5a0a7e8fa4ee	78591210-c179-446a-946a-09af8f66bc1d
49a8e97b-b782-4ed4-92b3-db1c9ef5a386	2026-03-21 21:40:48.972857	2026-03-28 21:40:48.972857	f	66e57c1d-231c-4ca2-9240-253ee827dd41	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
c1941424-c756-4365-ad4b-a1ab3ff13253	2026-03-21 21:59:41.731074	2026-03-28 21:59:41.730073	f	29e2220f-b708-40de-a94b-d1f7ecdf27dc	78591210-c179-446a-946a-09af8f66bc1d
bb1eef78-cccd-49fb-8fe6-db2b2f11d86a	2026-03-21 22:05:57.847544	2026-03-28 22:05:57.847544	f	f7fbe0c3-e071-41d3-87f0-67e99b0e617d	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
783f1aab-aac1-4df5-91a1-f606b125b594	2026-03-21 22:27:10.395391	2026-03-28 22:27:10.389029	f	d792272b-0bd1-4207-b089-dc96aeac3cfb	78591210-c179-446a-946a-09af8f66bc1d
32cfe3d8-4491-4845-a298-042d021a5151	2026-03-21 22:41:20.884527	2026-03-28 22:41:20.88417	f	744accbe-c033-4f5b-a79a-9351e3166a40	e7e79c91-5aa9-498a-851d-051ee0161056
b1e94bac-fff8-467d-8042-05666a82645a	2026-03-21 23:00:18.979666	2026-03-28 23:00:18.979666	f	a5b2ca6c-2e19-475d-b354-149918892305	78591210-c179-446a-946a-09af8f66bc1d
a479bee0-10b8-4fa4-9736-5c0b37a221cb	2026-03-21 23:49:55.362065	2026-03-28 23:49:55.360758	f	f7b29f2e-c4fd-4468-b1a3-a8f865b025c8	e7e79c91-5aa9-498a-851d-051ee0161056
ebcbcdd4-12d8-42c2-af91-15c13abc46f6	2026-03-22 00:32:58.590536	2026-03-29 00:32:58.590536	f	b853abd2-70ce-48a8-b027-72659004ccb6	78591210-c179-446a-946a-09af8f66bc1d
26dd92b8-1776-45e3-8dd0-93ff5f7677b0	2026-03-22 00:46:01.062165	2026-03-29 00:46:01.062165	f	7cbeb88c-0da5-49e8-ac2e-b87aa3c9b63f	e7e79c91-5aa9-498a-851d-051ee0161056
16ce4607-3844-42a1-83e6-741b512ac5bc	2026-03-22 14:41:17.909759	2026-03-29 14:41:17.904751	f	4d1f34b2-720c-475c-b45a-2d7e5c991e9d	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
db5eeade-af2a-42a9-a140-a08363e093d7	2026-03-22 15:39:22.894645	2026-03-29 15:39:22.894645	f	fdf9fbc0-f485-48c3-832b-74904ad81b4d	e7e79c91-5aa9-498a-851d-051ee0161056
d73f549d-ee29-49db-96e6-31dae12d18fa	2026-03-22 15:44:51.52986	2026-03-29 15:44:51.524576	f	5b6ff319-a0a7-4d6f-ac1f-6f7bf34f2db6	78591210-c179-446a-946a-09af8f66bc1d
6b7186b1-c0f9-47eb-a99a-92c7057ae250	2026-03-22 15:45:35.061852	2026-03-29 15:45:35.061852	f	b6ecc25d-5e38-4a9b-8c4a-56fe1a880595	e7e79c91-5aa9-498a-851d-051ee0161056
872a5913-97f0-473a-a0b9-3b7c22e6d46a	2026-03-22 15:48:02.070855	2026-03-29 15:48:02.070855	f	86fd5031-ca95-4ee9-b86a-f14f3fb7aad2	e7e79c91-5aa9-498a-851d-051ee0161056
a88dac76-357a-4e75-a008-57b03bb55651	2026-03-22 16:58:05.657849	2026-03-29 16:58:05.65285	f	28855af2-c097-4bca-bd35-9192c0ee41ca	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
6fc6922e-c975-4cbf-8a8b-1bbc17911480	2026-03-22 17:01:36.762948	2026-03-29 17:01:36.761448	f	cf2e802c-79b2-4e56-ac92-ff4cc2cfa892	e7e79c91-5aa9-498a-851d-051ee0161056
1c3a760b-b741-44ec-909f-1a5a28abc198	2026-03-22 17:58:31.596908	2026-03-29 17:58:31.594153	f	44dd785f-686d-4d80-bc4c-80dc3cd2597f	e7e79c91-5aa9-498a-851d-051ee0161056
b7d41685-a028-4989-aef7-d0e48a86c25c	2026-03-22 17:59:36.953228	2026-03-29 17:59:36.953228	f	722b5073-6856-4005-87a5-2556c492e50c	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
10241b43-18d3-4d8f-a9eb-9547a875c6ce	2026-03-26 22:58:01.82147	2026-04-02 22:58:01.817493	f	247e9999-cbb3-4e9f-9ea8-ad9862634735	e7e79c91-5aa9-498a-851d-051ee0161056
4a1b7885-5009-4bcb-b612-0f9ec6920c01	2026-03-26 23:01:05.097863	2026-04-02 23:01:05.096865	f	52f746e0-6e59-4a45-b7ae-bf7c78a6522b	78591210-c179-446a-946a-09af8f66bc1d
e87c4967-b96d-4214-abef-a914aefd5e46	2026-03-26 23:48:54.118843	2026-04-02 23:48:54.117847	f	58809e95-5a6a-416b-ba1c-de21f0f6209f	e7e79c91-5aa9-498a-851d-051ee0161056
f281e92e-ad46-4f15-b5f9-02a7da501db2	2026-04-04 00:41:41.7093	2026-04-11 00:41:41.705295	f	43f95823-5074-49d5-a5ca-abc182a82bd6	e7e79c91-5aa9-498a-851d-051ee0161056
8a8b9657-34c3-4869-acee-2e68f21dd13f	2026-04-04 00:42:07.230054	2026-04-11 00:42:07.230054	f	31fff0e9-44a9-4a36-a3c0-170ed245a0c1	78591210-c179-446a-946a-09af8f66bc1d
36c988da-9e02-4656-81c9-71fb8894ef43	2026-04-04 00:48:24.93476	2026-04-11 00:48:24.93476	f	d0ab9c3b-cf09-4875-a593-c40338323692	e7e79c91-5aa9-498a-851d-051ee0161056
c020ca40-3842-4459-ad48-3a74e8033665	2026-04-04 01:37:07.797388	2026-04-11 01:37:07.795388	f	7e371dd8-98a2-4c32-beee-d7fec3876db7	78591210-c179-446a-946a-09af8f66bc1d
12c5a66d-3a14-4242-a499-59e6270bb4fc	2026-04-04 01:38:10.338482	2026-04-11 01:38:10.338482	f	b2a0b404-9120-48f7-9fb6-a344af0d603e	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
11514a20-f019-45f2-bea0-6003af0901d7	2026-04-04 02:09:05.09003	2026-04-11 02:09:05.09003	f	3c6a01ec-d196-473c-bac4-afaa18c9fb52	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
c4c93fec-e057-4749-9cee-0d2287f7c0dc	2026-04-04 02:28:33.436888	2026-04-11 02:28:33.429181	f	7fef1d4b-2510-46e9-88ba-b4f73f06d1c6	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
92f01688-8987-4c11-9928-b0cc705236f3	2026-04-04 11:17:02.373531	2026-04-11 11:17:02.368527	f	3eac3877-90b3-4bc9-ab67-a3cd47cfe4ee	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
b8efc4dd-6837-4510-9fbf-06be9afd7f52	2026-04-04 11:19:10.489043	2026-04-11 11:19:10.489043	f	e7802e4f-56e5-4cfd-81e8-af26c8de1f76	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
a33f9f5e-b633-4a4f-a946-c15537071a14	2026-04-04 16:58:44.564487	2026-04-11 16:58:44.558495	f	d9d32608-9fcc-4b3e-a73e-ead3d07e5204	78591210-c179-446a-946a-09af8f66bc1d
3e300ec4-e47a-49cf-b3ab-c0dbfcaf9348	2026-04-04 16:59:00.792902	2026-04-11 16:59:00.792902	f	a0b407c7-8fcf-4800-b0df-ba4d2d1f752c	e7e79c91-5aa9-498a-851d-051ee0161056
448cfca7-cc17-4eaf-a787-19d22d233fdf	2026-04-04 16:59:58.740559	2026-04-11 16:59:58.739466	f	bac33a7c-2765-4fb2-97ed-86105bc9995b	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
e0ae8b10-67d2-4b6d-b6e8-ac0bef3d5473	2026-04-04 17:00:46.954271	2026-04-11 17:00:46.954271	f	a6e1e60c-27b7-46aa-be16-1fdea906f003	e7e79c91-5aa9-498a-851d-051ee0161056
6ff40120-9299-4e55-8c17-b6987ed7b308	2026-04-04 17:01:33.098964	2026-04-11 17:01:33.098964	f	04f51044-36f9-45c0-9b95-dcdc30484d4a	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
d32a83fc-e038-43cf-8850-395cca55d5cb	2026-04-04 18:18:40.190634	2026-04-11 18:18:40.186634	f	2e4f7fea-68b4-407c-bb0a-faf00d555a60	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
70b47def-a2c3-4297-9abe-500eb8f15eb7	2026-04-04 18:19:36.129922	2026-04-11 18:19:36.129922	f	15e26cf3-0dbf-46dd-a18c-97071e4e172a	e7e79c91-5aa9-498a-851d-051ee0161056
fb109e45-31cb-48c9-b0bb-46ece0ef2b94	2026-04-04 19:18:01.394543	2026-04-11 19:18:01.394543	f	95c3c3c6-3671-43b6-89ec-8fa1ca39869e	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
3c0a633f-f963-40f2-acd6-f0c3abd2ac58	2026-04-04 19:18:40.493123	2026-04-11 19:18:40.493123	f	9a12b9c1-05ac-47e9-8853-ad4cb2a9e80b	e7e79c91-5aa9-498a-851d-051ee0161056
4125229f-b626-406e-9d2c-52a8c0884564	2026-04-04 19:20:04.867577	2026-04-11 19:20:04.867577	f	3febad0b-5580-4862-a87f-c6478d108e1f	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
351290a8-b932-44d8-a5bc-49ff133669f7	2026-04-04 21:03:31.920852	2026-04-11 21:03:31.913485	f	ce0ec008-9dcf-45eb-9ce7-2db7a97d1b47	e7e79c91-5aa9-498a-851d-051ee0161056
d169798a-c9e8-4e51-8d9f-ad5fbb375eef	2026-04-04 22:37:01.755904	2026-04-11 22:37:01.748916	f	20c3d0ae-116f-4188-98c4-948e6a851534	e7e79c91-5aa9-498a-851d-051ee0161056
9c3dd481-48ca-41f8-9dd1-906ead777d5e	2026-04-04 22:37:48.371007	2026-04-11 22:37:48.371007	f	df3ec6e1-d30f-4cbb-b4ac-d045879a8fae	ea0de5b1-756a-41aa-a147-5d6049417fa5
6bf77f51-70ac-4218-8be3-d74d9ef23cf5	2026-04-04 22:38:15.559595	2026-04-11 22:38:15.559595	f	23c86d18-ec1c-45ef-8eea-d9cfa4319ae4	ea0de5b1-756a-41aa-a147-5d6049417fa5
4ae3f64d-8fec-4d20-b14b-4554772cf3b8	2026-04-04 22:38:35.7795	2026-04-11 22:38:35.7795	f	430fc592-a328-4ccb-9cb2-241751023af8	ea0de5b1-756a-41aa-a147-5d6049417fa5
94d4b13c-4d79-4b6a-b23c-f00e2f0eaeb8	2026-04-04 22:39:05.724483	2026-04-11 22:39:05.723562	f	d210a355-1d07-4f48-b03d-87dc0b5df3a3	78591210-c179-446a-946a-09af8f66bc1d
c723ef44-9b42-4b9e-9ef5-932e7f522eb8	2026-04-04 22:40:21.135367	2026-04-11 22:40:21.135367	f	a5e6e1e8-fed4-4316-8fb1-d4647e04df57	e7e79c91-5aa9-498a-851d-051ee0161056
997ca62f-4a95-47e9-83b6-4a766dee1beb	2026-04-04 22:44:03.618423	2026-04-11 22:44:03.61743	f	91a9b753-8525-4b04-9946-d58fe506fc67	e7e79c91-5aa9-498a-851d-051ee0161056
691215de-acea-49e8-b296-e403b7a2c11a	2026-04-04 23:06:15.101449	2026-04-11 23:06:15.096458	f	fe2b4fac-7f60-4d6f-965f-f05c407d7ca4	e7e79c91-5aa9-498a-851d-051ee0161056
22b52a2d-fc35-43f4-a1a4-737615f7f93d	2026-04-04 23:09:53.872376	2026-04-11 23:09:53.872376	f	d9f60824-9034-478b-9c18-37fb0ad300ea	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
f2971487-59ed-408f-a5b3-fc148d11fc4b	2026-04-04 23:23:23.855516	2026-04-11 23:23:23.852509	f	773fe418-9156-41af-af54-cad16208835f	e7e79c91-5aa9-498a-851d-051ee0161056
d009b5af-54e3-41e0-8659-86bb3abe54e5	2026-04-04 23:42:26.194192	2026-04-11 23:42:26.190199	f	7e3cc32a-8efb-4d65-a1d0-70efddfb60bc	e7e79c91-5aa9-498a-851d-051ee0161056
5af66874-e83c-4ca1-8d9c-4c6327af0616	2026-04-04 23:42:39.129339	2026-04-11 23:42:39.129339	f	f7169e67-09fe-44fd-b360-d0c46cfeb6a4	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
64f092a1-1975-4ca6-b308-9b9cf0bb0440	2026-04-04 23:44:44.365263	2026-04-11 23:44:44.364312	f	e7b819b3-7a63-4e2b-8252-cf94a94acc25	e7e79c91-5aa9-498a-851d-051ee0161056
b4892f75-fc0f-4105-9345-2fe48fe6eaff	2026-04-04 23:51:10.197854	2026-04-11 23:51:10.192855	f	f1ad17e8-55ea-4b28-ac93-5f38dead1f06	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
91430ea4-4987-47e1-b6c7-d505dc0e4602	2026-04-05 08:49:21.840072	2026-04-12 08:49:21.839065	f	37890fb0-2889-4b68-8676-349db1d915b7	e7e79c91-5aa9-498a-851d-051ee0161056
0b9dcd2c-444f-4f48-a957-4e2ffef9fce8	2026-04-05 12:29:30.31243	2026-04-12 12:29:30.309414	f	638dc444-8866-4a6c-9894-99cd973eccd1	e7e79c91-5aa9-498a-851d-051ee0161056
8a6e19e6-bec6-43e5-903a-e7cb94a64058	2026-04-05 12:44:25.08946	2026-04-12 12:44:25.087353	f	bc598dd0-9e87-450d-9152-7eccf1fd8c43	ea0de5b1-756a-41aa-a147-5d6049417fa5
1c787c78-462d-4008-b1dc-f516b906597e	2026-04-05 12:44:51.581732	2026-04-12 12:44:51.580732	f	1b7375c0-8f8f-4068-8121-820fdfac71d7	ea0de5b1-756a-41aa-a147-5d6049417fa5
788cf3ef-3bff-40af-8ae9-53c6315d1294	2026-04-05 12:50:20.96486	2026-04-12 12:50:20.960886	f	b45e70e5-53fb-4754-ac6e-51a5bebf5153	ea0de5b1-756a-41aa-a147-5d6049417fa5
845f1971-0f3a-4b58-9d8b-3a0f8558861a	2026-04-05 12:50:21.200846	2026-04-12 12:50:21.199843	f	dd471e81-4c57-496c-8964-afb1f6516a7b	ea0de5b1-756a-41aa-a147-5d6049417fa5
3ea1e54d-0113-4bec-b2a9-fa0d3537a4c5	2026-04-05 12:53:23.692756	2026-04-12 12:53:23.690758	f	ad24d9a1-e944-46f5-a447-eb878d3712f5	ea0de5b1-756a-41aa-a147-5d6049417fa5
e3ce1c38-1be6-4691-a362-6d8d67c9f2ff	2026-04-05 12:54:32.199046	2026-04-12 12:54:32.197045	f	225f437d-2989-4aad-8a65-1068f69956b9	ea0de5b1-756a-41aa-a147-5d6049417fa5
4280d697-b2a2-4386-bd9c-5f3c0b1a19e5	2026-04-05 12:55:42.50809	2026-04-12 12:55:42.505103	f	386e88b8-bf2b-4e3f-b24d-4acbfb674845	ea0de5b1-756a-41aa-a147-5d6049417fa5
bd795c18-22a7-40c0-bc8f-82067543b4a7	2026-04-05 12:56:35.582073	2026-04-12 12:56:35.582073	f	83943207-a779-47a1-a487-f51888711cd7	e7e79c91-5aa9-498a-851d-051ee0161056
e0f787ef-e403-4b9a-bd7c-5d6d36716427	2026-04-05 13:01:31.119117	2026-04-12 13:01:31.118114	f	fda3f202-078b-4b7f-b6aa-90d6c76833ef	e7e79c91-5aa9-498a-851d-051ee0161056
df6f3346-e2d2-4372-addb-3f52ea9028fc	2026-04-05 13:04:55.249437	2026-04-12 13:04:55.249437	f	cce89bde-c9b0-4ff8-9e0d-7d8a67bf3da5	e7e79c91-5aa9-498a-851d-051ee0161056
ba95ccbe-bfba-42d5-9984-4ffb177e7fbe	2026-04-05 13:07:01.613321	2026-04-12 13:07:01.613321	f	1c276a8d-d8fd-4111-88f4-640386a69273	e7e79c91-5aa9-498a-851d-051ee0161056
4205e58b-1b4b-4831-aff7-42a8bfc3bd1e	2026-04-05 13:08:50.209016	2026-04-12 13:08:50.209016	f	ea537a18-7e86-47b4-9930-bd630e0617f4	e7e79c91-5aa9-498a-851d-051ee0161056
1b368b14-71ca-4464-a9b8-2d9414878952	2026-04-05 20:12:29.483425	2026-04-12 20:12:29.483425	f	6c8e1cae-8d88-442b-aedc-d36f2be3c546	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
5f630ccc-b816-4cd7-9a4d-4550ab84b9eb	2026-04-05 20:15:10.759251	2026-04-12 20:15:10.756041	f	d456b5ff-1e55-451f-8562-d9bd5ff63e0d	ea0de5b1-756a-41aa-a147-5d6049417fa5
8ba1f77f-1af6-4ab4-bf4d-15b2eb471857	2026-04-05 21:02:07.497057	2026-04-12 21:02:07.49556	f	1186b9a2-c59b-4f85-8938-fd87ede892b0	e7e79c91-5aa9-498a-851d-051ee0161056
b04ee05d-e8f0-4717-a0a9-c3d175175f8b	2026-04-05 22:44:10.312618	2026-04-12 22:44:10.309627	f	76c8584a-5ead-4b21-b660-b12654cc9423	78591210-c179-446a-946a-09af8f66bc1d
e8905c77-6450-488c-811a-d34ed9854bbe	2026-04-07 18:19:38.667956	2026-04-14 18:19:38.662608	f	2a0629ec-10a9-4676-9b2a-2e708fc40f9e	e7e79c91-5aa9-498a-851d-051ee0161056
7aa14cc1-d3d3-4b9f-a5b5-905f5d8410d0	2026-04-07 18:37:33.074181	2026-04-14 18:37:33.070128	f	f3dad7e0-0268-4aee-965d-2bed2c274bb9	e7e79c91-5aa9-498a-851d-051ee0161056
8bf51745-9753-4f27-b013-18c2e271aa8f	2026-04-07 19:31:21.432261	2026-04-14 19:31:21.430742	f	f4b547ba-455b-4155-806b-4dbec51ef4ff	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
859a860b-16f5-4265-95ec-8c09d253e95a	2026-04-07 19:35:11.669993	2026-04-14 19:35:11.669993	f	376c9fca-6841-41b9-8b5d-3a5681adfad4	78591210-c179-446a-946a-09af8f66bc1d
4283c3c2-fd5f-4b91-b473-2837393e3ad2	2026-04-07 19:36:46.49636	2026-04-14 19:36:46.49636	f	94781734-d9fa-45a7-bfbd-6e7e4d0c0f90	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
6c3a7fc1-88c1-4307-a980-435e41f75ddf	2026-04-07 19:38:50.960453	2026-04-14 19:38:50.960453	f	11084ba4-98c7-474b-b43c-3ad68fc66504	e7e79c91-5aa9-498a-851d-051ee0161056
2a67605d-779b-4648-adf1-95dd7be5b83d	2026-04-07 19:44:59.115517	2026-04-14 19:44:59.114423	f	d4ab815f-8d2a-438b-9922-24c728468481	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
93209463-8bf6-4db2-a0a0-09235ec2c372	2026-04-07 20:30:51.508491	2026-04-14 20:30:51.507491	f	5f01bbcb-2320-4319-86b6-9d3741efce81	e7e79c91-5aa9-498a-851d-051ee0161056
e9667b8c-0920-438b-9b0a-cff5b86f85c2	2026-04-07 20:54:21.879118	2026-04-14 20:54:21.879118	f	e75ee699-b993-432d-a644-33bc393effd1	78591210-c179-446a-946a-09af8f66bc1d
\.


--
-- Data for Name: roles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.roles (role_id, role_name, role_note, created_at) FROM stdin;
9ed26ef0-c8dc-456a-9f25-0cd1dd10c39b	admin	Administrator role	2026-03-15 17:20:17.649874+07
4c510cb3-4721-4694-853f-e970371e7ead	staff	Staff role	2026-03-15 17:20:17.649874+07
42949f37-6eff-43f0-a8ee-db06a3e5dc53	customer	Customer role	2026-03-15 17:20:17.649874+07
\.


--
-- Data for Name: supplier; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.supplier (supplier_id, name, phone, address_id, email, created_at) FROM stdin;
9bff5b0e-7f95-4bcc-b4a2-faa090b2fb7f	Otaku	090945689	\N	\N	2026-03-21 00:19:43.517387+07
\.


--
-- Data for Name: user_profiles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.user_profiles (id, address, bio, city, country, created_at, postal_code, updated_at, user_id) FROM stdin;
bb8ef199-3430-47a6-8ef1-94290563fbdb	\N	\N	\N	\N	2026-03-22 15:47:42.674069+07	\N	2026-03-22 15:47:53.721941+07	e7e79c91-5aa9-498a-851d-051ee0161056
fabf884c-e111-4c44-ac50-f6feeebd147f	\N	\N	\N	\N	2026-03-21 19:14:58.359925+07	\N	2026-04-04 02:40:54.874285+07	38c710b0-d95b-4ccd-8ff1-3f38bddfd99e
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (user_id, username, email, password, phone, avt, role_id, is_active, created_at) FROM stdin;
2575930e-09f6-4205-85ac-f1148a2719f6	minh_nguyen	minh@example.com	$2a$10$jWSHnzianeWQjSqaPHWeFO3GFEQHjgZpMiPAiN8f3txJpZ2Cwfhzy	0123456781	\N	42949f37-6eff-43f0-a8ee-db06a3e5dc53	t	2026-03-21 14:24:50.054968+07
b1d03ff2-d6d5-47a0-ab63-2fb3e10f4f1e	lan_pham	lan@example.com	$2a$10$4bERRSdnRVLfh5eIBOIVXOY50oS72irz6AzKyVTbxRdFqMCnxd3AO	0123456782	\N	42949f37-6eff-43f0-a8ee-db06a3e5dc53	t	2026-03-21 14:24:50.173795+07
820f0e27-536a-4728-beaf-89a3104fb5d7	huy_tran	huy@example.com	$2a$10$nYx9Ks1YZm.GvAS1wZGHh.3i8R9zH98EsWr4pugc4DEbLHb12ZjoW	0123456783	\N	42949f37-6eff-43f0-a8ee-db06a3e5dc53	t	2026-03-21 14:24:50.277823+07
bb86abed-2044-47e7-96e8-a33e586607d5	mai_le	mai@example.com	$2a$10$BaTf4F7q8OFGwTzQ0jhCKuwURiPWXwU6hfBDglCDweDMS034PdqB6	0123456784	\N	42949f37-6eff-43f0-a8ee-db06a3e5dc53	t	2026-03-21 14:24:50.373742+07
74ed4b46-dcde-42f0-b8a3-2fde08278414	tuannn	tuan@example.com	$2a$10$T.mZuT1GVa2ZLjOamNqnpOABQKhJh57bHQvToI9j3uvsiS6/Pfthe	0123456785	\N	42949f37-6eff-43f0-a8ee-db06a3e5dc53	t	2026-03-21 14:24:50.458272+07
3f73a23c-6b04-4807-af3d-9b3fd723dfe9	haodubaii_dongthai	haodubaii.dongthai@gmail.com	$2a$10$dliR8dieH/EtwTsyO02eDuWHrR2IraAWBkkytk0fJfjCJ3gu3BtJK	+84969513657	\N	42949f37-6eff-43f0-a8ee-db06a3e5dc53	t	2026-03-21 19:54:47.414163+07
e7e79c91-5aa9-498a-851d-051ee0161056	NV Dubai	staff@toytoishop.com	$2a$06$EvbqPeFV/pd9kiN5ymRN0.nr6.T2.SGzizhqsX.dv/SCH0JmLN70q	0900000002	staff.png	4c510cb3-4721-4694-853f-e970371e7ead	t	2026-03-15 17:20:17.649874+07
ee057613-3358-4a02-92b6-ba0a32e996e6	user1	user1@gmail.com	$2a$06$PXwrBBQZdv4DdXgC1FZb0.L/tUE5y8VwVrCj4BoLvkt/pfOyxZJz6	0900000003	user.png	42949f37-6eff-43f0-a8ee-db06a3e5dc53	t	2026-03-15 17:20:17.649874+07
40615aac-c494-48af-b768-c81d727e9947	user2	user2@gmail.com	$2a$06$mheLHgsGfa1JuVp2AiB9He8Z1Mzfx7vygCxe.vWoCC4KNuUmkGw/S	0900000004	user.png	42949f37-6eff-43f0-a8ee-db06a3e5dc53	t	2026-03-15 17:20:17.649874+07
5a3ffc44-5fd4-4558-a456-18a87ca3b49d	testuser	test@example.com	$2a$06$XLRJGzjGvP/YJppiF9u1ceeP30IAkcLFUGd4gMYdswUhwppn5IVYe	0123456789	\N	42949f37-6eff-43f0-a8ee-db06a3e5dc53	t	2026-03-15 17:20:17.649874+07
78591210-c179-446a-946a-09af8f66bc1d	admin	admin@toytoishop.com	$2a$10$uDE4OCTX4fXks4w4LOlp1OPRqWPDKp.z8mX/O/UVTlnGu//ap8C1a	0900000001	admin.png	9ed26ef0-c8dc-456a-9f25-0cd1dd10c39b	t	2026-03-15 17:20:17.649874+07
ea0de5b1-756a-41aa-a147-5d6049417fa5	admin	admin@example.com	$2a$06$PLYVk2B/ePsE5CDFqrHMeOIJ9JXFEQFzHv1PV11I4UZOqI7pvdRRu	0987654321	\N	9ed26ef0-c8dc-456a-9f25-0cd1dd10c39b	t	2026-03-15 17:20:17.649874+07
38c710b0-d95b-4ccd-8ff1-3f38bddfd99e	Nguyễn Hoàng Hào	hau05.ruan@gmail.com	$2a$10$vBhz/T1H.N1rmY1xlL5lSeGA4oOuk59dffCqLthgTLCUO6t4mMDry	0990909090	/api/users/images/103e6f32-7aa8-42b1-9183-ed7ef1bd36fe.jpg	42949f37-6eff-43f0-a8ee-db06a3e5dc53	t	2026-03-18 18:55:00.718384+07
\.


--
-- Data for Name: wallet_transactions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.wallet_transactions (wt_id, amount, created_at, description, reference_id, type, w_id) FROM stdin;
\.


--
-- Data for Name: wallets; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.wallets (w_id, balance, frozen_balance, updated_at, u_id) FROM stdin;
\.


--
-- Data for Name: warehouse; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.warehouse (warehouse_id, name, location, created_at) FROM stdin;
c7c2085a-d886-40a3-abc5-5265e4c81472	Default Warehouse	\N	2026-03-15 17:20:17.649874+07
88d25a45-121b-4676-bc54-992d54119a68	Kho chính	HCM main stock	2026-04-07 17:54:12.737973+07
\.


--
-- Name: address address_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.address
    ADD CONSTRAINT address_pkey PRIMARY KEY (address_id);


--
-- Name: banner_targets banner_targets_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.banner_targets
    ADD CONSTRAINT banner_targets_pkey PRIMARY KEY (bt_id);


--
-- Name: banners banners_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.banners
    ADD CONSTRAINT banners_pkey PRIMARY KEY (b_id);


--
-- Name: cart cart_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cart
    ADD CONSTRAINT cart_pkey PRIMARY KEY (cart_id);


--
-- Name: category category_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.category
    ADD CONSTRAINT category_pkey PRIMARY KEY (category_id);


--
-- Name: comment comment_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.comment
    ADD CONSTRAINT comment_pkey PRIMARY KEY (comment_id);


--
-- Name: contact_messages contact_messages_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.contact_messages
    ADD CONSTRAINT contact_messages_pkey PRIMARY KEY (id);


--
-- Name: conversations conversations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.conversations
    ADD CONSTRAINT conversations_pkey PRIMARY KEY (conv_id);


--
-- Name: entry_detail entry_detail_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.entry_detail
    ADD CONSTRAINT entry_detail_pkey PRIMARY KEY (receipt_id, variant_id);


--
-- Name: flyway_schema_history flyway_schema_history_pk; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.flyway_schema_history
    ADD CONSTRAINT flyway_schema_history_pk PRIMARY KEY (installed_rank);


--
-- Name: fraud_logs fraud_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fraud_logs
    ADD CONSTRAINT fraud_logs_pkey PRIMARY KEY (f_id);


--
-- Name: image_product image_product_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.image_product
    ADD CONSTRAINT image_product_pkey PRIMARY KEY (image_product_id);


--
-- Name: in_the_cart in_the_cart_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.in_the_cart
    ADD CONSTRAINT in_the_cart_pkey PRIMARY KEY (cart_id, variant_id);


--
-- Name: inventory inventory_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.inventory
    ADD CONSTRAINT inventory_pkey PRIMARY KEY (warehouse_id, variant_id);


--
-- Name: likes likes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.likes
    ADD CONSTRAINT likes_pkey PRIMARY KEY (user_id, product_id);


--
-- Name: messages messages_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.messages
    ADD CONSTRAINT messages_pkey PRIMARY KEY (msg_id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (noti_id);


--
-- Name: order_detail order_detail_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_detail
    ADD CONSTRAINT order_detail_pkey PRIMARY KEY (order_id, variant_id);


--
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (order_id);


--
-- Name: payment_method payment_method_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment_method
    ADD CONSTRAINT payment_method_pkey PRIMARY KEY (payment_method_id);


--
-- Name: payments payments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_pkey PRIMARY KEY (pay_id);


--
-- Name: price price_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.price
    ADD CONSTRAINT price_pkey PRIMARY KEY (price_id);


--
-- Name: product product_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product
    ADD CONSTRAINT product_pkey PRIMARY KEY (product_id);


--
-- Name: product_recommendation product_recommendation_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_recommendation
    ADD CONSTRAINT product_recommendation_pkey PRIMARY KEY (id);


--
-- Name: product_variant product_variant_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_variant
    ADD CONSTRAINT product_variant_pkey PRIMARY KEY (variant_id);


--
-- Name: product_view product_view_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_view
    ADD CONSTRAINT product_view_pkey PRIMARY KEY (user_id, product_id, view_time);


--
-- Name: promotion promotion_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.promotion
    ADD CONSTRAINT promotion_pkey PRIMARY KEY (promotion_id);


--
-- Name: promotion_products promotion_products_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.promotion_products
    ADD CONSTRAINT promotion_products_pkey PRIMARY KEY (pp_id);


--
-- Name: receipt receipt_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.receipt
    ADD CONSTRAINT receipt_pkey PRIMARY KEY (receipt_id);


--
-- Name: refresh_tokens refresh_tokens_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.refresh_tokens
    ADD CONSTRAINT refresh_tokens_pkey PRIMARY KEY (id);


--
-- Name: roles roles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_pkey PRIMARY KEY (role_id);


--
-- Name: supplier supplier_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.supplier
    ADD CONSTRAINT supplier_pkey PRIMARY KEY (supplier_id);


--
-- Name: wallets uk_assxmvuu1e1bfs1xab3uk4b6n; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallets
    ADD CONSTRAINT uk_assxmvuu1e1bfs1xab3uk4b6n UNIQUE (u_id);


--
-- Name: user_profiles uk_e5h89rk3ijvdmaiig4srogdc6; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_profiles
    ADD CONSTRAINT uk_e5h89rk3ijvdmaiig4srogdc6 UNIQUE (user_id);


--
-- Name: refresh_tokens uk_ghpmfn23vmxfu3spu3lfg4r2d; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.refresh_tokens
    ADD CONSTRAINT uk_ghpmfn23vmxfu3spu3lfg4r2d UNIQUE (token);


--
-- Name: roles uk_hq3ev79c2qo1x8hbjuq6pp9gu; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT uk_hq3ev79c2qo1x8hbjuq6pp9gu UNIQUE (role_name);


--
-- Name: promotion uk_lomfalb6gsh66ox4gy0t2g7qw; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.promotion
    ADD CONSTRAINT uk_lomfalb6gsh66ox4gy0t2g7qw UNIQUE (code);


--
-- Name: user_profiles user_profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_profiles
    ADD CONSTRAINT user_profiles_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (user_id);


--
-- Name: wallet_transactions wallet_transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT wallet_transactions_pkey PRIMARY KEY (wt_id);


--
-- Name: wallets wallets_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallets
    ADD CONSTRAINT wallets_pkey PRIMARY KEY (w_id);


--
-- Name: warehouse warehouse_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.warehouse
    ADD CONSTRAINT warehouse_pkey PRIMARY KEY (warehouse_id);


--
-- Name: flyway_schema_history_s_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX flyway_schema_history_s_idx ON public.flyway_schema_history USING btree (success);


--
-- Name: idx_contact_created; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_contact_created ON public.contact_messages USING btree (created_at DESC);


--
-- Name: idx_contact_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_contact_status ON public.contact_messages USING btree (status);


--
-- Name: idx_image_product_variant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_image_product_variant_id ON public.image_product USING btree (variant_id);


--
-- Name: idx_inventory_variant_available; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_inventory_variant_available ON public.inventory USING btree (variant_id, quantity, reserved_quantity);


--
-- Name: idx_inventory_variant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_inventory_variant_id ON public.inventory USING btree (variant_id);


--
-- Name: idx_order_detail_order_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_order_detail_order_id ON public.order_detail USING btree (order_id);


--
-- Name: idx_order_detail_variant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_order_detail_variant_id ON public.order_detail USING btree (variant_id);


--
-- Name: idx_orders_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_orders_status ON public.orders USING btree (status);


--
-- Name: idx_orders_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_orders_user_id ON public.orders USING btree (user_id);


--
-- Name: idx_orders_user_status_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_orders_user_status_date ON public.orders USING btree (user_id, status, order_date DESC);


--
-- Name: idx_payments_order_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_payments_order_status ON public.payments USING btree (o_id, pay_status);


--
-- Name: idx_product_sellable; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_product_sellable ON public.product USING btree (is_active, deleted_at);


--
-- Name: idx_product_variant_sellable; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_product_variant_sellable ON public.product_variant USING btree (product_id, is_active, deleted_at);


--
-- Name: idx_product_view_time; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_product_view_time ON public.product_view USING btree (view_time DESC);


--
-- Name: idx_product_view_user_product; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_product_view_user_product ON public.product_view USING btree (user_id, product_id);


--
-- Name: idx_users_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_users_email ON public.users USING btree (email);


--
-- Name: idx_users_username; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_users_username ON public.users USING btree (username);


--
-- Name: uq_promotion_code_upper; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX uq_promotion_code_upper ON public.promotion USING btree (upper((code)::text));


--
-- Name: address address_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.address
    ADD CONSTRAINT address_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- Name: cart cart_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cart
    ADD CONSTRAINT cart_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- Name: category category_parent_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.category
    ADD CONSTRAINT category_parent_category_id_fkey FOREIGN KEY (parent_category_id) REFERENCES public.category(category_id);


--
-- Name: comment comment_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.comment
    ADD CONSTRAINT comment_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.product(product_id);


--
-- Name: comment comment_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.comment
    ADD CONSTRAINT comment_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- Name: entry_detail entry_detail_receipt_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.entry_detail
    ADD CONSTRAINT entry_detail_receipt_id_fkey FOREIGN KEY (receipt_id) REFERENCES public.receipt(receipt_id);


--
-- Name: entry_detail entry_detail_variant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.entry_detail
    ADD CONSTRAINT entry_detail_variant_id_fkey FOREIGN KEY (variant_id) REFERENCES public.product_variant(variant_id);


--
-- Name: promotion_products fk1atcig5tsn1008o716r39snpn; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.promotion_products
    ADD CONSTRAINT fk1atcig5tsn1008o716r39snpn FOREIGN KEY (p_id) REFERENCES public.product(product_id);


--
-- Name: refresh_tokens fk1lih5y2npsf8u5o3vhdb9y0os; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.refresh_tokens
    ADD CONSTRAINT fk1lih5y2npsf8u5o3vhdb9y0os FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- Name: banner_targets fk4drj2moy43yx8v7f8lxq9s4d3; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.banner_targets
    ADD CONSTRAINT fk4drj2moy43yx8v7f8lxq9s4d3 FOREIGN KEY (b_id) REFERENCES public.banners(b_id);


--
-- Name: messages fk4ui4nnwntodh6wjvck53dbk9m; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.messages
    ADD CONSTRAINT fk4ui4nnwntodh6wjvck53dbk9m FOREIGN KEY (sender_id) REFERENCES public.users(user_id);


--
-- Name: conversations fk5hl8oq7jokdfplkgxycpxxy5f; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.conversations
    ADD CONSTRAINT fk5hl8oq7jokdfplkgxycpxxy5f FOREIGN KEY (user_2_id) REFERENCES public.users(user_id);


--
-- Name: messages fk65epysgaw10lo5hfuc2eg6pfq; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.messages
    ADD CONSTRAINT fk65epysgaw10lo5hfuc2eg6pfq FOREIGN KEY (conv_id) REFERENCES public.conversations(conv_id);


--
-- Name: notifications fk73m1fc7iaapmpm2lhui0xlxt0; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT fk73m1fc7iaapmpm2lhui0xlxt0 FOREIGN KEY (u_id) REFERENCES public.users(user_id);


--
-- Name: payments fk8d37bcwwq1d4m1pkew5744125; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT fk8d37bcwwq1d4m1pkew5744125 FOREIGN KEY (o_id) REFERENCES public.orders(order_id);


--
-- Name: promotion_products fk9cid5ybg4ac2whfls772iqimj; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.promotion_products
    ADD CONSTRAINT fk9cid5ybg4ac2whfls772iqimj FOREIGN KEY (promo_id) REFERENCES public.promotion(promotion_id);


--
-- Name: banners fk9wqm4atkchxa3bqbw977vkpwi; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.banners
    ADD CONSTRAINT fk9wqm4atkchxa3bqbw977vkpwi FOREIGN KEY (b_created_by) REFERENCES public.users(user_id);


--
-- Name: image_product fk_image_product_variant; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.image_product
    ADD CONSTRAINT fk_image_product_variant FOREIGN KEY (variant_id) REFERENCES public.product_variant(variant_id);


--
-- Name: price fk_price_variant; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.price
    ADD CONSTRAINT fk_price_variant FOREIGN KEY (variant_id) REFERENCES public.product_variant(variant_id);


--
-- Name: wallets fke9dig9b4l91wmmeex2w8yharn; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallets
    ADD CONSTRAINT fke9dig9b4l91wmmeex2w8yharn FOREIGN KEY (u_id) REFERENCES public.users(user_id);


--
-- Name: conversations fklqk9po83v3m88osrfc4jb3goo; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.conversations
    ADD CONSTRAINT fklqk9po83v3m88osrfc4jb3goo FOREIGN KEY (user_1_id) REFERENCES public.users(user_id);


--
-- Name: wallet_transactions fkqsoo04rbhg7tbrh2ch51rv2p; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT fkqsoo04rbhg7tbrh2ch51rv2p FOREIGN KEY (w_id) REFERENCES public.wallets(w_id);


--
-- Name: fraud_logs fkqwgh3dnmpr25qsvti4uudvbj; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fraud_logs
    ADD CONSTRAINT fkqwgh3dnmpr25qsvti4uudvbj FOREIGN KEY (u_id) REFERENCES public.users(user_id);


--
-- Name: in_the_cart in_the_cart_cart_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.in_the_cart
    ADD CONSTRAINT in_the_cart_cart_id_fkey FOREIGN KEY (cart_id) REFERENCES public.cart(cart_id);


--
-- Name: in_the_cart in_the_cart_variant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.in_the_cart
    ADD CONSTRAINT in_the_cart_variant_id_fkey FOREIGN KEY (variant_id) REFERENCES public.product_variant(variant_id);


--
-- Name: inventory inventory_variant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.inventory
    ADD CONSTRAINT inventory_variant_id_fkey FOREIGN KEY (variant_id) REFERENCES public.product_variant(variant_id);


--
-- Name: inventory inventory_warehouse_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.inventory
    ADD CONSTRAINT inventory_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES public.warehouse(warehouse_id);


--
-- Name: likes likes_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.likes
    ADD CONSTRAINT likes_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.product(product_id);


--
-- Name: likes likes_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.likes
    ADD CONSTRAINT likes_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- Name: order_detail order_detail_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_detail
    ADD CONSTRAINT order_detail_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(order_id);


--
-- Name: order_detail order_detail_variant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_detail
    ADD CONSTRAINT order_detail_variant_id_fkey FOREIGN KEY (variant_id) REFERENCES public.product_variant(variant_id);


--
-- Name: orders orders_payment_method_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_payment_method_id_fkey FOREIGN KEY (payment_method_id) REFERENCES public.payment_method(payment_method_id);


--
-- Name: orders orders_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- Name: product product_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product
    ADD CONSTRAINT product_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.category(category_id);


--
-- Name: product product_promotion_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product
    ADD CONSTRAINT product_promotion_id_fkey FOREIGN KEY (promotion_id) REFERENCES public.promotion(promotion_id);


--
-- Name: product_variant product_variant_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_variant
    ADD CONSTRAINT product_variant_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.product(product_id);


--
-- Name: product_view product_view_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_view
    ADD CONSTRAINT product_view_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.product(product_id);


--
-- Name: product_view product_view_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_view
    ADD CONSTRAINT product_view_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- Name: receipt receipt_supplier_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.receipt
    ADD CONSTRAINT receipt_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES public.supplier(supplier_id);


--
-- Name: supplier supplier_address_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.supplier
    ADD CONSTRAINT supplier_address_id_fkey FOREIGN KEY (address_id) REFERENCES public.address(address_id);


--
-- Name: users users_role_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_role_id_fkey FOREIGN KEY (role_id) REFERENCES public.roles(role_id);


--
-- PostgreSQL database dump complete
--

