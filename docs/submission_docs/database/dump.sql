--
-- PostgreSQL database dump
--

\restrict rr7mntXKIzAWcbod0bao8IseXQf20377Aps28DzlwRYfQEyb8RA7nOIY9CU8Z71

-- Dumped from database version 16.16
-- Dumped by pg_dump version 16.16

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: postgres
--

-- *not* creating schema, since initdb creates it


ALTER SCHEMA public OWNER TO postgres;

--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: postgres
--

COMMENT ON SCHEMA public IS '';


--
-- Name: uuid-ossp; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public;


--
-- Name: EXTENSION "uuid-ossp"; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION "uuid-ossp" IS 'generate universally unique identifiers (UUIDs)';


--
-- Name: auth_tokens_type_enum; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.auth_tokens_type_enum AS ENUM (
    'VERIFY_EMAIL',
    'RESET_PASSWORD',
    'REFRESH'
);


ALTER TYPE public.auth_tokens_type_enum OWNER TO postgres;

--
-- Name: checkouts_status_enum; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.checkouts_status_enum AS ENUM (
    'HELD',
    'COMPLETED',
    'CANCELLED',
    'EXPIRED'
);


ALTER TYPE public.checkouts_status_enum OWNER TO postgres;

--
-- Name: media_mediatype_enum; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.media_mediatype_enum AS ENUM (
    'IMAGE',
    'VIDEO'
);


ALTER TYPE public.media_mediatype_enum OWNER TO postgres;

--
-- Name: product_media_role_enum; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.product_media_role_enum AS ENUM (
    'COVER',
    'GALLERY'
);


ALTER TYPE public.product_media_role_enum OWNER TO postgres;

--
-- Name: products_condition_enum; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.products_condition_enum AS ENUM (
    'FAIR',
    'GOOD',
    'EXCELLENT',
    'PRISTINE'
);


ALTER TYPE public.products_condition_enum OWNER TO postgres;

--
-- Name: products_status_enum; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.products_status_enum AS ENUM (
    'DRAFT',
    'PENDING_REVIEW',
    'SUSPENDED',
    'ACTIVE',
    'HELD',
    'SOLD',
    'INACTIVE'
);


ALTER TYPE public.products_status_enum OWNER TO postgres;

--
-- Name: shop_members_memberrole_enum; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.shop_members_memberrole_enum AS ENUM (
    'OWNER',
    'STAFF'
);


ALTER TYPE public.shop_members_memberrole_enum OWNER TO postgres;

--
-- Name: shops_status_enum; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.shops_status_enum AS ENUM (
    'ACTIVE',
    'INACTIVE'
);


ALTER TYPE public.shops_status_enum OWNER TO postgres;

--
-- Name: users_provider_enum; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.users_provider_enum AS ENUM (
    'credentials',
    'google'
);


ALTER TYPE public.users_provider_enum OWNER TO postgres;

--
-- Name: users_role_enum; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.users_role_enum AS ENUM (
    'USER',
    'ADMIN'
);


ALTER TYPE public.users_role_enum OWNER TO postgres;

--
-- Name: users_status_enum; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.users_status_enum AS ENUM (
    'ACTIVE',
    'INACTIVE'
);


ALTER TYPE public.users_status_enum OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: auth_tokens; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.auth_tokens (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "tokenHash" character varying(64) NOT NULL,
    type public.auth_tokens_type_enum NOT NULL,
    "expiresAt" timestamp without time zone NOT NULL,
    "usedAt" timestamp with time zone,
    "userId" uuid NOT NULL
);


ALTER TABLE public.auth_tokens OWNER TO postgres;

--
-- Name: cart_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.cart_items (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "userId" uuid NOT NULL,
    "productId" uuid NOT NULL
);


ALTER TABLE public.cart_items OWNER TO postgres;

--
-- Name: categories; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.categories (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    name character varying(100) NOT NULL,
    slug character varying(120) NOT NULL,
    "requiredMeasurements" jsonb DEFAULT '[]'::jsonb NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL
);


ALTER TABLE public.categories OWNER TO postgres;

--
-- Name: chat_conversations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.chat_conversations (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "buyerId" uuid NOT NULL,
    "shopId" uuid NOT NULL,
    "buyerLastReadAt" timestamp with time zone,
    "shopLastReadAt" timestamp with time zone,
    "lastMessageAt" timestamp with time zone
);


ALTER TABLE public.chat_conversations OWNER TO postgres;

--
-- Name: chat_message_media; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.chat_message_media (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "messageId" uuid NOT NULL,
    "mediaId" uuid NOT NULL,
    "sortOrder" integer DEFAULT 0 NOT NULL
);


ALTER TABLE public.chat_message_media OWNER TO postgres;

--
-- Name: chat_messages; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.chat_messages (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "conversationId" uuid NOT NULL,
    "senderId" uuid NOT NULL,
    text text
);


ALTER TABLE public.chat_messages OWNER TO postgres;

--
-- Name: checkout_orders; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.checkout_orders (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "checkoutId" uuid NOT NULL,
    "shopId" uuid NOT NULL,
    address jsonb NOT NULL,
    items jsonb NOT NULL,
    subtotal bigint NOT NULL,
    "shippingFee" bigint
);


ALTER TABLE public.checkout_orders OWNER TO postgres;

--
-- Name: checkouts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.checkouts (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "coinDiscount" integer DEFAULT 0 NOT NULL,
    "buyerId" uuid NOT NULL,
    "requestId" uuid NOT NULL,
    "addressId" uuid NOT NULL,
    "requestedProductIds" jsonb NOT NULL,
    address jsonb NOT NULL,
    status public.checkouts_status_enum NOT NULL,
    "expiresAt" timestamp with time zone,
    "holdSeconds" integer DEFAULT 600 NOT NULL,
    "removedItems" jsonb DEFAULT '[]'::jsonb NOT NULL
);


ALTER TABLE public.checkouts OWNER TO postgres;

--
-- Name: cod_receipts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.cod_receipts (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "orderId" uuid NOT NULL,
    "actorId" uuid NOT NULL,
    "cashAmount" bigint NOT NULL,
    "feeDeducted" bigint NOT NULL,
    "bankReference" character varying(200) NOT NULL,
    evidence text NOT NULL,
    "evidenceMediaId" uuid,
    CONSTRAINT "CHK_cod_receipts_amounts" CHECK ((("cashAmount" > 0) AND ("feeDeducted" >= 0)))
);


ALTER TABLE public.cod_receipts OWNER TO postgres;

--
-- Name: coin_accounts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.coin_accounts (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "userId" uuid NOT NULL,
    balance bigint DEFAULT '0'::bigint NOT NULL,
    CONSTRAINT "CHK_coin_account_nonnegative" CHECK ((balance >= 0))
);


ALTER TABLE public.coin_accounts OWNER TO postgres;

--
-- Name: coin_transactions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.coin_transactions (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "buyerId" uuid NOT NULL,
    "orderId" uuid,
    type character varying(16) NOT NULL,
    amount bigint NOT NULL,
    CONSTRAINT "CHK_coin_tx_positive" CHECK ((amount > 0))
);


ALTER TABLE public.coin_transactions OWNER TO postgres;

--
-- Name: dispute_appeals; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.dispute_appeals (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "decisionId" uuid NOT NULL,
    "actorId" uuid NOT NULL,
    party character varying(16) NOT NULL,
    reason text NOT NULL,
    "mediaIds" jsonb DEFAULT '[]'::jsonb NOT NULL,
    "filedAt" timestamp with time zone NOT NULL,
    "reviewDueAt" timestamp with time zone NOT NULL,
    "reviewOverdue" boolean DEFAULT false NOT NULL
);


ALTER TABLE public.dispute_appeals OWNER TO postgres;

--
-- Name: dispute_cases; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.dispute_cases (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "orderId" uuid NOT NULL,
    "buyerId" uuid NOT NULL,
    "shopId" uuid NOT NULL,
    "previousOrderStatus" character varying(24) NOT NULL,
    state character varying(16) NOT NULL
);


ALTER TABLE public.dispute_cases OWNER TO postgres;

--
-- Name: dispute_decisions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.dispute_decisions (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "issueId" uuid NOT NULL,
    "actorId" uuid NOT NULL,
    outcome character varying(24) NOT NULL,
    responsibility character varying(16) NOT NULL,
    reason text NOT NULL,
    "itemPrice" bigint NOT NULL,
    "refundAmount" bigint,
    "decidedAt" timestamp with time zone NOT NULL,
    "appealUntil" timestamp with time zone NOT NULL,
    "finalizedAt" timestamp with time zone,
    "finalOutcome" character varying(24),
    "finalRefundAmount" bigint,
    "finalReason" text,
    "finalActorId" uuid,
    CONSTRAINT "CHK_dispute_decision_item_price" CHECK (("itemPrice" >= 0))
);


ALTER TABLE public.dispute_decisions OWNER TO postgres;

--
-- Name: dispute_issues; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.dispute_issues (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "caseId" uuid NOT NULL,
    "productId" uuid NOT NULL,
    kind character varying(24) NOT NULL,
    description text NOT NULL,
    "mediaIds" jsonb DEFAULT '[]'::jsonb NOT NULL,
    status character varying(24) NOT NULL,
    "sellerRespondBy" timestamp with time zone NOT NULL,
    "reviewDueAt" timestamp with time zone NOT NULL,
    "maxReviewDueAt" timestamp with time zone NOT NULL,
    "extendedAt" timestamp with time zone,
    "extensionReason" text,
    "reviewOverdue" boolean DEFAULT false NOT NULL
);


ALTER TABLE public.dispute_issues OWNER TO postgres;

--
-- Name: dispute_messages; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.dispute_messages (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "issueId" uuid NOT NULL,
    "actorId" uuid NOT NULL,
    party character varying(16) NOT NULL,
    text text NOT NULL,
    "mediaIds" jsonb DEFAULT '[]'::jsonb NOT NULL
);


ALTER TABLE public.dispute_messages OWNER TO postgres;

--
-- Name: dispute_refund_credits; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.dispute_refund_credits (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "decisionId" uuid NOT NULL,
    "orderId" uuid NOT NULL,
    "buyerId" uuid NOT NULL,
    "shopId" uuid NOT NULL,
    amount bigint NOT NULL,
    "coinAmount" bigint DEFAULT '0'::bigint NOT NULL,
    "commissionReversed" bigint NOT NULL,
    "sellerDebit" bigint NOT NULL,
    CONSTRAINT "CHK_dispute_refund_coin_amount" CHECK ((("coinAmount" >= 0) AND ("coinAmount" <= amount))),
    CONSTRAINT "CHK_dispute_refund_credit_money" CHECK (((amount >= 0) AND ("commissionReversed" >= 0) AND ("sellerDebit" >= 0) AND (amount = ("commissionReversed" + "sellerDebit"))))
);


ALTER TABLE public.dispute_refund_credits OWNER TO postgres;

--
-- Name: dispute_returns; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.dispute_returns (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "decisionId" uuid NOT NULL,
    "orderId" uuid NOT NULL,
    "productId" uuid NOT NULL,
    "buyerId" uuid NOT NULL,
    "shopId" uuid NOT NULL,
    state character varying(24) NOT NULL,
    "labelCode" text,
    "ghnBookingShopId" integer,
    "ghnCanceledWaybillCode" text,
    "labelIssuedBy" uuid,
    instructions text,
    "handoverBy" timestamp with time zone,
    "handoverAt" timestamp with time zone,
    "deliveredAt" timestamp with time zone,
    "readyAt" timestamp with time zone
);


ALTER TABLE public.dispute_returns OWNER TO postgres;

--
-- Name: event_deliveries; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.event_deliveries (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    event_id uuid NOT NULL,
    consumer_name character varying(100) NOT NULL
);


ALTER TABLE public.event_deliveries OWNER TO postgres;

--
-- Name: media; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.media (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "uploadedById" uuid NOT NULL,
    "storageKey" character varying(512) NOT NULL,
    visibility character varying(7) DEFAULT 'public'::character varying NOT NULL,
    "mediaType" public.media_mediatype_enum NOT NULL,
    "mimeType" character varying(100) NOT NULL,
    "retiredAt" timestamp with time zone,
    "sizeBytes" integer NOT NULL,
    "isAttached" boolean DEFAULT true NOT NULL
);


ALTER TABLE public.media OWNER TO postgres;

--
-- Name: migrations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.migrations (
    id integer NOT NULL,
    "timestamp" bigint NOT NULL,
    name character varying NOT NULL
);


ALTER TABLE public.migrations OWNER TO postgres;

--
-- Name: migrations_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.migrations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.migrations_id_seq OWNER TO postgres;

--
-- Name: migrations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.migrations_id_seq OWNED BY public.migrations.id;


--
-- Name: moderations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.moderations (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "productId" uuid NOT NULL,
    version integer DEFAULT 1 NOT NULL,
    reason text
);


ALTER TABLE public.moderations OWNER TO postgres;

--
-- Name: notifications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.notifications (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    recipient_id uuid NOT NULL,
    type character varying(100) NOT NULL,
    title text NOT NULL,
    body text NOT NULL,
    entity_type character varying(50) NOT NULL,
    entity_id uuid NOT NULL,
    is_read boolean DEFAULT false NOT NULL
);


ALTER TABLE public.notifications OWNER TO postgres;

--
-- Name: order_events; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.order_events (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "orderId" uuid NOT NULL,
    action character varying(40) NOT NULL,
    "actorId" uuid,
    reason character varying(1000)
);


ALTER TABLE public.order_events OWNER TO postgres;

--
-- Name: orders; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.orders (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "orderCode" character varying(13) DEFAULT ('RW-'::text || upper(substr(replace((gen_random_uuid())::text, '-'::text, ''::text), 1, 10))) NOT NULL,
    "coinDiscount" bigint DEFAULT '0'::bigint NOT NULL,
    "walletDebitId" uuid,
    "disputeDeadlineAt" timestamp with time zone,
    "checkoutOrderId" uuid NOT NULL,
    "paymentId" uuid,
    "checkoutId" uuid,
    "paymentMethod" character varying(10) DEFAULT 'PAYOS'::character varying NOT NULL,
    "handoverBy" timestamp with time zone,
    "handoverReviewRequired" boolean DEFAULT false NOT NULL,
    "deliveryObservedAt" timestamp with time zone,
    "carrierReturnedAt" timestamp with time zone,
    "cancelState" character varying(20),
    "buyerId" uuid NOT NULL,
    "shopId" uuid NOT NULL,
    "shopName" character varying(255) NOT NULL,
    status character varying(24) NOT NULL,
    subtotal bigint NOT NULL,
    "shippingFee" bigint NOT NULL,
    total bigint NOT NULL,
    address jsonb NOT NULL,
    items jsonb NOT NULL,
    "commissionBasisPoints" integer DEFAULT 300 NOT NULL,
    "sellerConfirmBy" timestamp with time zone NOT NULL,
    "expiryRetryAt" timestamp with time zone
);


ALTER TABLE public.orders OWNER TO postgres;

--
-- Name: outbox_events; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.outbox_events (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    event_type character varying(100) NOT NULL,
    resource_id uuid NOT NULL,
    payload jsonb NOT NULL,
    status character varying(30) DEFAULT 'pending'::character varying NOT NULL
);


ALTER TABLE public.outbox_events OWNER TO postgres;

--
-- Name: payment_attempts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.payment_attempts (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    provider character varying(16) DEFAULT 'PAYOS'::character varying NOT NULL,
    "checkoutId" uuid NOT NULL,
    "buyerId" uuid NOT NULL,
    "requestId" uuid NOT NULL,
    "providerOrderCode" bigint,
    amount bigint NOT NULL,
    orders jsonb NOT NULL,
    state character varying(24) NOT NULL,
    "payUrl" text,
    "providerTransId" character varying(64),
    "providerStatus" character varying(24),
    "capturedAmount" bigint,
    "nextQueryAt" timestamp with time zone NOT NULL,
    "paidAt" timestamp with time zone
);


ALTER TABLE public.payment_attempts OWNER TO postgres;

--
-- Name: pickup_locations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.pickup_locations (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "shopId" uuid NOT NULL,
    "ghnShopId" integer,
    "ghnSyncStatus" character varying(20) DEFAULT 'NOT_CONNECTED'::character varying NOT NULL,
    "contactName" character varying(100) NOT NULL,
    phone character varying(16) NOT NULL,
    "addressLine1" character varying(255) NOT NULL,
    "countryCode" character varying(2) DEFAULT 'VN'::character varying NOT NULL,
    "provinceId" integer NOT NULL,
    "provinceName" character varying(100) NOT NULL,
    "districtId" integer NOT NULL,
    "districtName" character varying(100) NOT NULL,
    "wardCode" character varying(20) NOT NULL,
    "wardName" character varying(100) NOT NULL
);


ALTER TABLE public.pickup_locations OWNER TO postgres;

--
-- Name: product_media; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.product_media (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "productId" uuid NOT NULL,
    "mediaId" uuid NOT NULL,
    role public.product_media_role_enum NOT NULL,
    angle character varying(30),
    "sortOrder" integer DEFAULT 0 NOT NULL,
    CONSTRAINT "CHK_product_media_sort_order_non_negative" CHECK (("sortOrder" >= 0))
);


ALTER TABLE public.product_media OWNER TO postgres;

--
-- Name: products; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.products (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "categoryId" uuid NOT NULL,
    "shopId" uuid NOT NULL,
    title character varying(150),
    description character varying(5000),
    condition public.products_condition_enum,
    size character varying(50),
    color character varying(50),
    brand character varying(100),
    price bigint,
    "shippingPackage" jsonb,
    measurements jsonb DEFAULT '{}'::jsonb NOT NULL,
    repairs character varying(2000),
    defects jsonb DEFAULT '[]'::jsonb NOT NULL,
    status public.products_status_enum DEFAULT 'DRAFT'::public.products_status_enum NOT NULL,
    "publishedAt" timestamp with time zone,
    "reservationId" uuid,
    "heldUntil" timestamp with time zone,
    "soldAt" timestamp with time zone,
    "soldOrderId" uuid,
    "reservedOrderId" uuid,
    CONSTRAINT "CHK_products_price_non_negative" CHECK ((price >= 0))
);


ALTER TABLE public.products OWNER TO postgres;

--
-- Name: shipments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.shipments (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "orderId" uuid NOT NULL,
    state character varying(30) NOT NULL,
    "orderCode" character varying(50),
    payload jsonb NOT NULL,
    input jsonb NOT NULL,
    "quotedParcel" jsonb NOT NULL,
    "codAmount" bigint NOT NULL,
    "carrierFee" bigint,
    "nextQueryAt" timestamp with time zone,
    "providerStatus" character varying(64),
    "providerUpdatedAt" timestamp with time zone,
    "pickedObservedAt" timestamp with time zone,
    "cancelRequestedAt" timestamp with time zone,
    "returnRequestedAt" timestamp with time zone,
    "codCollectedAt" timestamp with time zone,
    "carrierTransferredAt" timestamp with time zone,
    "reviewReason" text,
    "deliveryEvidence" text
);


ALTER TABLE public.shipments OWNER TO postgres;

--
-- Name: shop_bank_accounts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.shop_bank_accounts (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "shopId" uuid NOT NULL,
    "bankCode" character varying(40) NOT NULL,
    "accountNumber" character varying(40) NOT NULL,
    "accountName" character varying(150) NOT NULL,
    "confirmedBy" uuid NOT NULL,
    "confirmedAt" timestamp with time zone NOT NULL,
    "isDefault" boolean DEFAULT false NOT NULL,
    "deletedAt" timestamp with time zone
);


ALTER TABLE public.shop_bank_accounts OWNER TO postgres;

--
-- Name: shop_follows; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.shop_follows (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "userId" uuid NOT NULL,
    "shopId" uuid NOT NULL
);


ALTER TABLE public.shop_follows OWNER TO postgres;

--
-- Name: shop_invitations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.shop_invitations (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "shopId" uuid NOT NULL,
    "userId" uuid NOT NULL,
    "roleIds" uuid[] DEFAULT '{}'::uuid[] NOT NULL,
    "expiresAt" timestamp with time zone NOT NULL
);


ALTER TABLE public.shop_invitations OWNER TO postgres;

--
-- Name: shop_kyc; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.shop_kyc (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "shopId" uuid NOT NULL,
    "applicantId" uuid NOT NULL,
    "frontMediaId" uuid,
    "backMediaId" uuid,
    "documentNumber" character varying(20) NOT NULL,
    "submittedAt" timestamp with time zone,
    "reviewedById" uuid,
    "reviewedAt" timestamp with time zone,
    reason text
);


ALTER TABLE public.shop_kyc OWNER TO postgres;

--
-- Name: shop_ledger_entries; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.shop_ledger_entries (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "shopId" uuid NOT NULL,
    "orderId" uuid NOT NULL,
    "collectionId" uuid,
    type character varying(32) NOT NULL,
    amount bigint NOT NULL,
    "actorId" uuid,
    CONSTRAINT "CHK_shop_ledger_nonnegative" CHECK ((amount >= 0))
);


ALTER TABLE public.shop_ledger_entries OWNER TO postgres;

--
-- Name: shop_member_roles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.shop_member_roles (
    "memberId" uuid NOT NULL,
    "roleId" uuid NOT NULL
);


ALTER TABLE public.shop_member_roles OWNER TO postgres;

--
-- Name: shop_members; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.shop_members (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "shopId" uuid NOT NULL,
    "userId" uuid NOT NULL,
    "memberRole" public.shop_members_memberrole_enum NOT NULL
);


ALTER TABLE public.shop_members OWNER TO postgres;

--
-- Name: shop_payouts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.shop_payouts (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "shopId" uuid NOT NULL,
    "ownerId" uuid NOT NULL,
    "requestId" character varying(100) NOT NULL,
    status character varying(20) DEFAULT 'PENDING'::character varying NOT NULL,
    amount bigint NOT NULL,
    "bankAccountId" uuid NOT NULL,
    "recipientSnapshot" jsonb NOT NULL,
    "dueAt" timestamp with time zone,
    "processedAt" timestamp with time zone,
    "completedAt" timestamp with time zone,
    "bankReference" character varying(200),
    "bankTransferredAt" timestamp with time zone,
    "transferEvidence" text,
    "transferEvidenceMediaId" uuid,
    reason text,
    CONSTRAINT "CHK_shop_payout_amount" CHECK ((amount > 0))
);


ALTER TABLE public.shop_payouts OWNER TO postgres;

--
-- Name: shop_ratings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.shop_ratings (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "buyerId" uuid NOT NULL,
    "shopId" uuid NOT NULL,
    "orderId" uuid NOT NULL,
    stars integer NOT NULL,
    comment text,
    "mediaIds" jsonb DEFAULT '[]'::jsonb NOT NULL,
    invalidated boolean DEFAULT false NOT NULL,
    reply text,
    CONSTRAINT "CHK_e5eb0d3b80be9b42380b570de0" CHECK (((stars >= 1) AND (stars <= 5)))
);


ALTER TABLE public.shop_ratings OWNER TO postgres;

--
-- Name: shop_role_permissions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.shop_role_permissions (
    "roleId" uuid NOT NULL,
    "permissionKey" character varying(100) NOT NULL
);


ALTER TABLE public.shop_role_permissions OWNER TO postgres;

--
-- Name: shop_roles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.shop_roles (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "shopId" uuid NOT NULL,
    name character varying(80) NOT NULL,
    "isDefault" boolean DEFAULT false NOT NULL
);


ALTER TABLE public.shop_roles OWNER TO postgres;

--
-- Name: shop_settlements; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.shop_settlements (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "orderId" uuid NOT NULL,
    "shopId" uuid NOT NULL,
    "creditId" uuid NOT NULL,
    amount bigint NOT NULL,
    "refundDebit" bigint DEFAULT '0'::bigint NOT NULL,
    CONSTRAINT "CHK_shop_settlement_nonnegative" CHECK ((amount >= 0))
);


ALTER TABLE public.shop_settlements OWNER TO postgres;

--
-- Name: shops; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.shops (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    name character varying(100) NOT NULL,
    description character varying(1000),
    "logoMediaId" uuid NOT NULL,
    status public.shops_status_enum DEFAULT 'ACTIVE'::public.shops_status_enum NOT NULL
);


ALTER TABLE public.shops OWNER TO postgres;

--
-- Name: user_addresses; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.user_addresses (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "userId" uuid NOT NULL,
    "recipientName" character varying(100) NOT NULL,
    phone character varying(16) NOT NULL,
    "addressLine" character varying(255) NOT NULL,
    "provinceId" integer NOT NULL,
    "provinceName" character varying(100) NOT NULL,
    "districtId" integer NOT NULL,
    "districtName" character varying(100) NOT NULL,
    "wardCode" character varying(20) NOT NULL,
    "wardName" character varying(100) NOT NULL,
    "isDefault" boolean DEFAULT false NOT NULL
);


ALTER TABLE public.user_addresses OWNER TO postgres;

--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    email character varying NOT NULL,
    password character varying,
    "fullName" character varying NOT NULL,
    provider public.users_provider_enum NOT NULL,
    "providerAccountId" character varying,
    role public.users_role_enum DEFAULT 'USER'::public.users_role_enum NOT NULL,
    status public.users_status_enum DEFAULT 'INACTIVE'::public.users_status_enum NOT NULL
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: violation_reports; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.violation_reports (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "reporterId" uuid NOT NULL,
    "targetType" character varying(16) NOT NULL,
    "targetId" uuid NOT NULL,
    target jsonb NOT NULL,
    reason character varying(32) NOT NULL,
    description text NOT NULL,
    "mediaIds" jsonb DEFAULT '[]'::jsonb NOT NULL,
    status character varying(16) NOT NULL,
    "assignedAdminId" uuid,
    outcome character varying(16),
    measure character varying(32),
    "resolutionReason" text,
    "adminNote" text,
    "resolvedAt" timestamp with time zone
);


ALTER TABLE public.violation_reports OWNER TO postgres;

--
-- Name: wallet_accounts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.wallet_accounts (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "userId" uuid NOT NULL,
    balance bigint DEFAULT '0'::bigint NOT NULL,
    CONSTRAINT "CHK_wallet_balance_safe" CHECK (((balance >= 0) AND (balance <= '9007199254740991'::bigint)))
);


ALTER TABLE public.wallet_accounts OWNER TO postgres;

--
-- Name: wallet_transactions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.wallet_transactions (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    type character varying(16) NOT NULL,
    "userId" uuid NOT NULL,
    "orderId" uuid,
    "paymentId" uuid,
    "checkoutId" uuid,
    amount bigint NOT NULL,
    "coinAmount" bigint DEFAULT '0'::bigint NOT NULL,
    reason character varying(32),
    orders jsonb DEFAULT '[]'::jsonb NOT NULL,
    CONSTRAINT "CHK_wallet_tx_coin_nonnegative" CHECK (("coinAmount" >= 0)),
    CONSTRAINT "CHK_wallet_tx_positive" CHECK ((amount > 0))
);


ALTER TABLE public.wallet_transactions OWNER TO postgres;

--
-- Name: wishlist_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.wishlist_items (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "userId" uuid NOT NULL,
    "productId" uuid NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.wishlist_items OWNER TO postgres;

--
-- Name: migrations id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.migrations ALTER COLUMN id SET DEFAULT nextval('public.migrations_id_seq'::regclass);


--
-- Data for Name: auth_tokens; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.auth_tokens (id, "createdAt", "updatedAt", "tokenHash", type, "expiresAt", "usedAt", "userId") FROM stdin;
103dacb7-de95-46b2-b608-0877c0312273	2026-12-21 09:37:52.308768	2026-12-21 09:47:54.293367	167f18a38b8bae74b5f31643ec77bcd5b5eb52c578c128696781e6dd0829e54a	REFRESH	2026-12-28 16:37:52.322	2026-12-21 09:47:54.309+00	c387a9a1-1393-4dc4-8666-2c7929b84557
146cab63-0a50-463f-90ed-102368fe5b6f	2026-12-21 09:48:06.847355	2026-12-21 09:55:59.549692	d555676cb4e172103923eb41347020e5f4a364af4264758b049869aa48dcb156	REFRESH	2026-12-28 09:48:06.861	2026-12-21 09:55:59.568+00	afd3a346-b88b-4e09-936c-53b8be416978
0a6cc2fc-81fb-455f-a959-4c31f2b67b2b	2026-12-21 09:57:39.349025	2026-12-21 10:01:12.99916	7292ecddbcb6a479bd62fd2197702d07ca13230cfee71f1508d04be44cc14d7a	REFRESH	2026-12-28 09:57:39.365	2026-12-21 10:01:13.017+00	c387a9a1-1393-4dc4-8666-2c7929b84557
629b1205-a684-4948-826c-5f3b363933eb	2026-12-21 10:01:17.665536	2026-12-21 10:01:22.045085	4e29ddfdca6a3fb2bb30e402fbde2f2950e83000f7a809fab05f856dbaa6fb39	REFRESH	2026-12-28 10:01:17.683	2026-12-21 10:01:22.063+00	afd3a346-b88b-4e09-936c-53b8be416978
4dce35a1-561d-459c-bbe9-3d1a3975eb71	2026-12-21 10:04:38.661424	2026-12-21 10:04:38.661424	d4c99bbdfabebf41a325ef3f3d79edc84a78765415e0ff757d0505e2426027dc	REFRESH	2026-12-28 10:04:38.679	\N	cc5a7039-5f19-40c8-99fb-babaf61d1e67
eabc3eeb-dd77-44b9-91e2-9241158b3e2c	2026-12-21 10:02:08.963993	2026-12-21 10:14:20.71133	5a9f3d3cb98f91257a78b9e7b24416beff144349788b9b806a1476f17ace2156	REFRESH	2026-12-28 10:02:08.981	2026-12-21 10:14:20.732+00	afd3a346-b88b-4e09-936c-53b8be416978
5dedaa2f-8621-4ced-b0fe-d320765ae9f5	2026-12-21 10:14:24.241109	2026-12-21 10:14:24.241109	95a1b072c9c262908bb7680c7dad628967f0c3d969d6a408c7ed5a4bf9bc05f0	REFRESH	2026-12-28 10:14:24.261	\N	c387a9a1-1393-4dc4-8666-2c7929b84557
638dcd54-0c09-45d0-8fb6-c857919b040c	2026-12-21 10:01:43.552723	2026-12-21 10:19:16.287769	917b8aef75cbffac92d893ad6b7c15ff87fcfed118228e190d9fe24a987092fd	REFRESH	2026-12-28 10:01:43.57	2026-12-21 10:19:16.305+00	c387a9a1-1393-4dc4-8666-2c7929b84557
b050d139-fc71-4f9a-a1f3-ac71a16bfc83	2026-12-21 10:19:34.725386	2026-12-21 10:21:55.713744	51a9d2ff40a1b7f2c0bc070bbcd1e6414fc43c6ac55273cbe78bd01327b96889	REFRESH	2026-12-28 10:19:34.745	2026-12-21 10:21:55.736+00	afd3a346-b88b-4e09-936c-53b8be416978
79c9266c-62ad-47c2-9c39-a0e979dab634	2026-12-21 10:22:02.88971	2026-12-21 10:22:17.940026	cda39267a669c947afc8d9f2d691f04ab56134c4047e517ec04940e49c84f21a	REFRESH	2026-12-28 10:22:02.912	2026-12-21 10:22:17.963+00	c387a9a1-1393-4dc4-8666-2c7929b84557
f8fd9893-3dea-4414-8b62-c5127f6589ab	2026-12-21 10:22:25.270114	2026-12-21 17:44:08.699655	2ac0701365da2779efc630ab57265d42e2abc13148b4fcc573a8abded6f7c899	REFRESH	2026-12-28 10:22:25.291	2026-12-21 17:44:08.726+00	afd3a346-b88b-4e09-936c-53b8be416978
d9f4e481-cf57-4de6-baca-81f92529a849	2026-12-21 17:44:24.867793	2026-12-21 17:44:38.608071	44e56d989317cd6b1920b4746d888c65aa36e2cd8bdf30b69855fd98832bf460	REFRESH	2026-12-28 17:44:24.893	2026-12-21 17:44:38.635+00	c387a9a1-1393-4dc4-8666-2c7929b84557
c38c7c79-394d-44aa-81a3-d46fcb3e0f8d	2026-12-21 17:44:44.665939	2026-12-21 17:44:44.665939	99efb9f58fbcf34122e5d8b4671f8e1e62842a551d6ef279bd04c767657a20ca	REFRESH	2026-12-28 17:44:44.692	\N	afd3a346-b88b-4e09-936c-53b8be416978
\.


--
-- Data for Name: cart_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.cart_items (id, "createdAt", "updatedAt", "userId", "productId") FROM stdin;
2ba6680f-6615-4f46-8878-a62abf35fde9	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	cc5a7039-5f19-40c8-99fb-babaf61d1e67	b970aade-df56-45f3-bcd5-7721c4ab90f0
ddd44976-6b0e-4bb5-b89f-434e4cf4a544	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	cc5a7039-5f19-40c8-99fb-babaf61d1e67	a0e9ad74-2642-4a7d-b971-d37277e43cae
4d9abd88-dc1a-4567-9eb1-8cec1b9c4bda	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	cc5a7039-5f19-40c8-99fb-babaf61d1e67	7a69468c-ff3e-46d6-8b8e-7ff3be36fc46
\.


--
-- Data for Name: categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.categories (id, "createdAt", "updatedAt", name, slug, "requiredMeasurements", "isActive") FROM stdin;
9f08e4a9-bb1e-4e45-87d5-f9c17df35be0	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	Tops	seed-demo-tops	["chest", "length"]	t
c076d5d5-fceb-46fb-80b1-8ae438be1af1	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	Bottoms	seed-demo-bottoms	["waist", "inseam"]	t
d954e658-d7c9-4706-8582-3f6ec7548147	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	Dresses	seed-demo-dresses	["chest", "waist", "length"]	t
dec869c4-291c-40cf-9138-1facb41f1819	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	Outerwear	seed-demo-outerwear	["chest", "shoulder", "length"]	t
b2b437df-a078-4dc5-b37a-5cd0985d4956	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	Footwear	seed-demo-footwear	[]	t
ee17a99b-c46b-466b-90eb-703f73bcd458	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	Accessories	seed-demo-accessories	[]	t
\.


--
-- Data for Name: chat_conversations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.chat_conversations (id, "createdAt", "updatedAt", "buyerId", "shopId", "buyerLastReadAt", "shopLastReadAt", "lastMessageAt") FROM stdin;
10369a5e-f9be-494f-8067-0911f643f04d	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	c387a9a1-1393-4dc4-8666-2c7929b84557	f500d3c3-843b-47df-98b7-0aa9e5623f9d	2026-12-21 09:36:54.123+00	\N	2026-12-21 09:36:54.123+00
990661b6-2cf6-48d4-971f-df0fc8f91ba8	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	c387a9a1-1393-4dc4-8666-2c7929b84557	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	2026-12-21 09:36:54.124+00	\N	2026-12-21 09:36:54.124+00
5186cb9d-1bb4-4c8e-86a9-307a40542a49	2026-12-21 09:36:53.714905	2026-12-21 16:50:28.100415	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	2026-12-21 09:36:54.121+00	2026-12-21 16:50:28.12+00	2026-12-21 09:36:54.121+00
\.


--
-- Data for Name: chat_message_media; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.chat_message_media (id, "createdAt", "updatedAt", "messageId", "mediaId", "sortOrder") FROM stdin;
\.


--
-- Data for Name: chat_messages; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.chat_messages (id, "createdAt", "updatedAt", "conversationId", "senderId", text) FROM stdin;
f1712caf-d478-460e-ab77-0209ab81b322	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	5186cb9d-1bb4-4c8e-86a9-307a40542a49	c387a9a1-1393-4dc4-8666-2c7929b84557	Hello! Is this item still available?
05f76b05-9d60-4bdd-805f-b40b7b6b3f6d	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	10369a5e-f9be-494f-8067-0911f643f04d	c387a9a1-1393-4dc4-8666-2c7929b84557	Hello! Is this item still available?
a3ba4c98-76e8-4f4d-8c0e-86312231b424	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	990661b6-2cf6-48d4-971f-df0fc8f91ba8	c387a9a1-1393-4dc4-8666-2c7929b84557	Hello! Is this item still available?
\.


--
-- Data for Name: checkout_orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.checkout_orders (id, "createdAt", "updatedAt", "checkoutId", "shopId", address, items, subtotal, "shippingFee") FROM stdin;
4b207f60-70da-44a1-b6ef-30904627b566	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	e1d191f9-8f86-40bc-af89-c7e653641782	3922d2c3-2b44-409d-a995-5a51bb404b02	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "One size", "price": 200000, "title": "Cream open-knit poncho", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1434389677669-e08b4cac3105-order-0-pending.jpg", "condition": "GOOD", "productId": "f5e6d9d5-6ee1-4843-bf1d-7d7d4926e1f6", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	200000	30000
4d561c35-498b-40e8-9c2f-e1493ab2ff59	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	6dd66ab0-f878-45bb-8126-25bca7081390	3922d2c3-2b44-409d-a995-5a51bb404b02	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "price": 200000, "title": "Classic denim jeans", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1542272604-787c3835535d-order-1-preparing.jpg", "condition": "GOOD", "productId": "42d91bbe-2875-46fa-b800-eff9b3d8ba5d", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	200000	30000
e6296873-8f1d-4872-87af-9eb07db870ba	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	45bdfcbd-0d32-4f89-8edf-776865d9a3a3	3922d2c3-2b44-409d-a995-5a51bb404b02	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "price": 200000, "title": "Blue floral summer dress", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1760097679488-f808c6aca11d-order-2-shipping.jpg", "condition": "GOOD", "productId": "b4e54d3f-e07f-47b7-b89f-b3f619a27046", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	200000	30000
765ba82f-beae-464a-ba4b-fef772476299	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	cb97a770-a603-45f4-bf6f-29109344b238	3922d2c3-2b44-409d-a995-5a51bb404b02	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "price": 200000, "title": "Black biker jacket", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1551028719-00167b16eac5-order-3-delivered.jpg", "condition": "GOOD", "productId": "27f35b5c-9b44-4375-826b-7b4612d50652", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	200000	30000
25b3de11-b436-4599-b53b-a8b78a2014a8	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	c3b667d3-00ec-4452-af5c-80690ce437d7	3922d2c3-2b44-409d-a995-5a51bb404b02	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "One size", "price": 200000, "title": "Cream open-knit poncho", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1434389677669-e08b4cac3105-0.jpg", "condition": "GOOD", "productId": "460d719f-ed69-440b-a9cb-24a26c6f1083", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	200000	30000
fe9e7d9f-be93-4688-9720-c066ee4e5690	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	5a80551f-25ef-4129-87ea-71bb488f3567	f500d3c3-843b-47df-98b7-0aa9e5623f9d	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "price": 200000, "title": "Classic denim jeans", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1542272604-787c3835535d-1.jpg", "condition": "GOOD", "productId": "d5fe59d8-797c-4661-b5c2-ddaf1f37fc3d", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	200000	30000
adc461c8-ca64-4548-95c0-eb67f6254ed4	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	15e6c2b9-98c0-49d6-98ee-1992ea6ec699	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "price": 200000, "title": "Blue floral summer dress", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1760097679488-f808c6aca11d-2.jpg", "condition": "GOOD", "productId": "87028cf6-0ea2-4e46-b722-8390abfb9c14", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	200000	30000
37f298b5-d719-4c19-8e2f-6fa058ff9570	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	649ef8b8-0a4a-435b-9bb9-5dc825caa0ea	3922d2c3-2b44-409d-a995-5a51bb404b02	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "price": 200000, "title": "Black biker jacket", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1551028719-00167b16eac5-3.jpg", "condition": "GOOD", "productId": "52dcfa3f-7572-42f7-9997-e7edb645fee8", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	200000	30000
4ca8d227-acf8-4df6-8f9a-456aafd61023	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	1f868d24-a437-412f-a4b8-58ea07b70a6f	f500d3c3-843b-47df-98b7-0aa9e5623f9d	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "EU 40", "price": 200000, "title": "Brown lace-up sneakers", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1549298916-b41d501d3772-4.jpg", "condition": "GOOD", "productId": "9e715d60-5ce4-4499-97b0-4e1181d000e4", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	200000	30000
1ae29c02-ae3a-4db3-92a9-6b0f068e6fd9	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	6653937c-8172-4768-ba74-7f8f9c56710c	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "One size", "price": 200000, "title": "Navy everyday backpack", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1553062407-98eeb64c6a62-5.jpg", "condition": "GOOD", "productId": "faa33348-0ad3-4c57-91b1-9a0c0fb69cce", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	200000	30000
ad4bb088-978d-4b7c-932b-b07ed2bab41b	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b4b59d81-cc67-4b4a-8333-9ce0602c52a7	3922d2c3-2b44-409d-a995-5a51bb404b02	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "One size", "price": 200000, "title": "Cream open-knit poncho", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1434389677669-e08b4cac3105-0.jpg", "condition": "GOOD", "productId": "b0b2fe87-33da-4b93-8cd0-e235af7141a6", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	200000	30000
5e74fe02-f78f-4d0d-aa03-5c23b9475856	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	c08ecea0-c7de-4795-8401-0a6183d9e368	f500d3c3-843b-47df-98b7-0aa9e5623f9d	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "price": 200000, "title": "Classic denim jeans", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1542272604-787c3835535d-1.jpg", "condition": "GOOD", "productId": "56454631-34a2-4ba4-aa42-adc9d088330a", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	200000	30000
12346fc3-e29e-465b-a9b4-042d87a8d52f	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	328908bc-ffd3-4626-b850-a25697fc5bad	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "price": 200000, "title": "Blue floral summer dress", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1760097679488-f808c6aca11d-2.jpg", "condition": "GOOD", "productId": "9d35c7ee-ef5e-46c5-aa4a-a2625978462d", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	200000	30000
c82c5931-7c12-4d0e-9b99-3a1fb15283c1	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	1524f6f8-3cd0-4cb0-b96d-3be217ef7732	3922d2c3-2b44-409d-a995-5a51bb404b02	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "price": 200000, "title": "Black biker jacket", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1551028719-00167b16eac5-3.jpg", "condition": "GOOD", "productId": "55754b5c-b99c-4c1b-bacb-994ceb4ef296", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	200000	30000
25b7c7dc-ffb1-48d5-bd33-818b6a21e28a	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	a716d9a8-973c-402c-933d-0f737fbe6afc	f500d3c3-843b-47df-98b7-0aa9e5623f9d	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "EU 40", "price": 200000, "title": "Brown lace-up sneakers", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1549298916-b41d501d3772-4.jpg", "condition": "GOOD", "productId": "e8d9008e-3430-44ee-a3d7-f2457d3599b9", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	200000	30000
c80e0101-9925-441f-9b16-9a24d4b1e417	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	dc7ada69-15f1-45cd-9078-c0ff2ff13f28	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "One size", "price": 200000, "title": "Navy everyday backpack", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1553062407-98eeb64c6a62-5.jpg", "condition": "GOOD", "productId": "15088c70-041c-407e-8db6-ffb69fe9b440", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	200000	30000
a8e29345-f02f-49e9-b312-4074a0160c38	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	e28ac73c-630a-423d-b4a7-e50019b0c3c2	3922d2c3-2b44-409d-a995-5a51bb404b02	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "One size", "price": 200000, "title": "Cream open-knit poncho", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1434389677669-e08b4cac3105-0.jpg", "condition": "GOOD", "productId": "157c7065-4d74-4039-a160-f4056212a10a", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	200000	30000
820bf240-3f93-4e81-80f2-f70157b8f02c	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	a8a5b5e7-1cfc-490f-921a-16ac40ec8e6f	f500d3c3-843b-47df-98b7-0aa9e5623f9d	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "price": 200000, "title": "Classic denim jeans", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1542272604-787c3835535d-1.jpg", "condition": "GOOD", "productId": "94d6bd1a-f9cb-4c7a-b989-3397fb8e4d7f", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	200000	30000
91939ab9-b59c-4ab9-b5fa-ee5b845da426	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	463db1bb-bd40-40d5-b0f2-2b5ed8966b96	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "price": 200000, "title": "Blue floral summer dress", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1760097679488-f808c6aca11d-2.jpg", "condition": "GOOD", "productId": "9fbfa48f-e5fd-4dd5-b7f6-f9d09bca80f7", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	200000	30000
efb35d0e-b007-4597-912e-aee7efed392a	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	aa2847bb-a2ad-4e29-8426-0faa54d4524a	3922d2c3-2b44-409d-a995-5a51bb404b02	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "price": 200000, "title": "Black biker jacket", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1551028719-00167b16eac5-3.jpg", "condition": "GOOD", "productId": "9d825b3f-7efe-4ae5-988b-0d8921a7d212", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	200000	30000
ed4efdd6-0888-495a-b4be-1530373d85fb	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	61da850c-a25d-4171-8c87-ec112b3f0aee	f500d3c3-843b-47df-98b7-0aa9e5623f9d	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "EU 40", "price": 200000, "title": "Brown lace-up sneakers", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1549298916-b41d501d3772-4.jpg", "condition": "GOOD", "productId": "ad8ccc2e-bfee-4bf2-b22f-ec805da2d200", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	200000	30000
72e6864b-3baa-4df0-9ad4-c89e5ec92a1b	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	4b5e0176-f7aa-4ba3-8fc6-541e9f620af8	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "One size", "price": 200000, "title": "Navy everyday backpack", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1553062407-98eeb64c6a62-5.jpg", "condition": "GOOD", "productId": "dd893801-d8e8-4046-a704-2b7dc857494e", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	200000	30000
0c7caa21-8a40-45be-95c9-2f6be7c0a493	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	2e59fd8b-2f7e-4a8a-99a6-fa59c6a1c1d4	3922d2c3-2b44-409d-a995-5a51bb404b02	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "One size", "price": 200000, "title": "Cream open-knit poncho", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1434389677669-e08b4cac3105-0.jpg", "condition": "GOOD", "productId": "b9bf9fee-a1d3-42ac-abb9-3c68183a7703", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	200000	30000
7220f80b-b0f7-487e-964a-c05bac4ad418	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	694a1d50-5a64-42fe-8845-88daf5451507	f500d3c3-843b-47df-98b7-0aa9e5623f9d	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "price": 200000, "title": "Classic denim jeans", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1542272604-787c3835535d-1.jpg", "condition": "GOOD", "productId": "06fdc6c7-75cc-4273-b286-472e5a3e7dc2", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	200000	30000
a5767449-48e3-4687-a507-8f94480e6275	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	a4f16c20-c069-4385-9c72-5f133cc8cea5	3922d2c3-2b44-409d-a995-5a51bb404b02	{"phone": "0903334455", "wardCode": "21620", "wardName": "Phường 28", "provinceId": 202, "addressLine": "88 Bình Quới", "provinceName": "Hồ Chí Minh", "recipientName": "Tuấn Trần"}	[{"size": "One size", "price": 220000, "title": "Cream open-knit poncho", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1434389677669-e08b4cac3105-0.jpg", "condition": "GOOD", "productId": "360a88ee-ee55-45b4-a2f4-d674bf3640e5", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	220000	25000
01b61c83-159a-4ce2-a73c-4b33507027ad	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	8eaf6215-0ea4-49ba-bbff-9a7efc3133e2	3922d2c3-2b44-409d-a995-5a51bb404b02	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "provinceId": 202, "addressLine": "123 Bình Quới", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh"}	[{"size": "M", "price": 220000, "title": "Classic denim jeans", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1542272604-787c3835535d-1.jpg", "condition": "GOOD", "productId": "f0f225d6-1f1c-4628-8cd0-8c24a817bfe3", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	220000	25000
cd25f86f-f637-44ba-b402-55639c21fd5b	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	a134c606-336d-4ec6-8cb7-b7f02f0ba103	3922d2c3-2b44-409d-a995-5a51bb404b02	{"phone": "0904445566", "wardCode": "1A0914", "wardName": "Phường Việt Hưng", "provinceId": 201, "addressLine": "24 Việt Hưng", "provinceName": "Hà Nội", "recipientName": "Hà Phạm"}	[{"size": "M", "price": 220000, "title": "Blue floral summer dress", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1760097679488-f808c6aca11d-2.jpg", "condition": "GOOD", "productId": "caa07f70-833d-4d38-b1bc-412f3c53d765", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	220000	25000
0edb3396-2d6f-40d8-8ca2-2e21dc519f70	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	62ad10b2-6cdd-44ee-aec0-b521faea0202	3922d2c3-2b44-409d-a995-5a51bb404b02	{"phone": "0901112233", "wardCode": "1A0508", "wardName": "Phường Yên Phụ", "provinceId": 201, "addressLine": "18 Yên Phụ", "provinceName": "Hà Nội", "recipientName": "Seed Admin"}	[{"size": "M", "price": 220000, "title": "Black biker jacket", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1551028719-00167b16eac5-3.jpg", "condition": "GOOD", "productId": "99062657-27a5-4424-8c88-3c5d058391ce", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	220000	25000
6a8432ed-c882-4adf-9e2b-9ccbbe58cad1	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	15bbecd5-06a5-49d8-934c-b7d8f0ed9394	f500d3c3-843b-47df-98b7-0aa9e5623f9d	{"phone": "0901112233", "wardCode": "1A0508", "wardName": "Phường Yên Phụ", "provinceId": 201, "addressLine": "18 Yên Phụ", "provinceName": "Hà Nội", "recipientName": "Seed Admin"}	[{"size": "M", "price": 220000, "title": "Classic denim jeans", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1542272604-787c3835535d-1.jpg", "condition": "GOOD", "productId": "7c57f043-1341-48bc-932f-e277c4271669", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	220000	25000
ba50c239-1f67-429e-a3d7-048474e7bc20	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	97475838-59ef-4d0c-a5af-90afddeaf26f	f500d3c3-843b-47df-98b7-0aa9e5623f9d	{"phone": "0904445566", "wardCode": "1A0914", "wardName": "Phường Việt Hưng", "provinceId": 201, "addressLine": "24 Việt Hưng", "provinceName": "Hà Nội", "recipientName": "Hà Phạm"}	[{"size": "M", "price": 220000, "title": "Blue floral summer dress", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1760097679488-f808c6aca11d-2.jpg", "condition": "GOOD", "productId": "b87bc039-ada4-4515-899f-d259f325d83e", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	220000	25000
58021687-ba35-470f-bd1f-bc9d6f4d663d	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b48a7650-4374-4cd6-a4d6-d7994d149112	f500d3c3-843b-47df-98b7-0aa9e5623f9d	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "provinceId": 202, "addressLine": "123 Bình Quới", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh"}	[{"size": "M", "price": 220000, "title": "Black biker jacket", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1551028719-00167b16eac5-3.jpg", "condition": "GOOD", "productId": "93294b02-c287-41f4-8ad8-f59d82a70a20", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	220000	25000
61b7e8f5-bc91-4f2b-bce1-c933139a93f1	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	6088d6ac-b71f-431a-b6dd-8c2807c7baa1	f500d3c3-843b-47df-98b7-0aa9e5623f9d	{"phone": "0902223344", "wardCode": "90768", "wardName": "Phường An Khánh", "provinceId": 202, "addressLine": "158 An Khánh", "provinceName": "Hồ Chí Minh", "recipientName": "Linh Nguyễn"}	[{"size": "EU 40", "price": 220000, "title": "Brown lace-up sneakers", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1549298916-b41d501d3772-4.jpg", "condition": "GOOD", "productId": "24ad1572-6cbd-4e3d-9b96-7716397be254", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	220000	25000
0138bfbc-b97f-4b63-ba06-e83127d9b9ed	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	3bb3e914-9e95-44f3-8033-d817f701a148	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	{"phone": "0902223344", "wardCode": "90768", "wardName": "Phường An Khánh", "provinceId": 202, "addressLine": "158 An Khánh", "provinceName": "Hồ Chí Minh", "recipientName": "Linh Nguyễn"}	[{"size": "M", "price": 220000, "title": "Blue floral summer dress", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1760097679488-f808c6aca11d-2.jpg", "condition": "GOOD", "productId": "bce92774-ce2d-470b-8e5b-4aeebd2248d5", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	220000	25000
192ce3fb-8d92-4699-81b9-50b716e6ddda	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b7630380-ef2d-44fc-af90-755dfcb9859f	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	{"phone": "0901112233", "wardCode": "1A0508", "wardName": "Phường Yên Phụ", "provinceId": 201, "addressLine": "18 Yên Phụ", "provinceName": "Hà Nội", "recipientName": "Seed Admin"}	[{"size": "M", "price": 220000, "title": "Black biker jacket", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1551028719-00167b16eac5-3.jpg", "condition": "GOOD", "productId": "3c1b5b7d-2048-4ddc-ae68-6422bf8c01c8", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	220000	25000
b2819c21-401d-42db-b2b7-1459fb6ef884	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	23193a0f-9e80-4b77-9570-3a56b99d331c	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "provinceId": 202, "addressLine": "123 Bình Quới", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh"}	[{"size": "EU 40", "price": 220000, "title": "Brown lace-up sneakers", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1549298916-b41d501d3772-4.jpg", "condition": "GOOD", "productId": "028ec013-cf27-4976-8897-5455c1b5dc9c", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	220000	25000
5dd23e9d-24aa-4ce6-88e0-dc944fc5a0c7	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	3bd9a5d2-6096-41da-88aa-bdcc3bee473e	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	{"phone": "0903334455", "wardCode": "21620", "wardName": "Phường 28", "provinceId": 202, "addressLine": "88 Bình Quới", "provinceName": "Hồ Chí Minh", "recipientName": "Tuấn Trần"}	[{"size": "One size", "price": 220000, "title": "Cream open-knit poncho", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1434389677669-e08b4cac3105-0.jpg", "condition": "GOOD", "productId": "77e1534c-32ea-4cfe-a86a-a5d0e6e8d86f", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	220000	25000
2f798ba8-12ff-43b7-9734-f3f9e4a92bd8	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b829070c-0706-4995-823b-b8fad1311ac0	3922d2c3-2b44-409d-a995-5a51bb404b02	{"phone": "0905556677", "wardCode": "20101", "wardName": "Phường Bến Nghé", "districtId": 1442, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "42 Nguyễn Huệ", "addressLine2": null, "districtName": "Quận 1", "provinceName": "Hồ Chí Minh", "recipientName": "Hoàng Nam", "deliveryInstructions": null}	[{"size": "One size", "price": 2000, "title": "Cream open-knit poncho", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1434389677669-e08b4cac3105-0.jpg", "condition": "GOOD", "productId": "b970aade-df56-45f3-bcd5-7721c4ab90f0", "shippingPackage": {"widthCm": 18, "heightCm": 4, "lengthCm": 24, "weightGrams": 350}}]	2000	30000
e0e4d479-a5c7-4d70-b2ed-fa5729b93c24	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	26db4084-9a2c-4154-a75f-26051bc8b3c5	3922d2c3-2b44-409d-a995-5a51bb404b02	{"phone": "0905556677", "wardCode": "20101", "wardName": "Phường Bến Nghé", "districtId": 1442, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "42 Nguyễn Huệ", "addressLine2": null, "districtName": "Quận 1", "provinceName": "Hồ Chí Minh", "recipientName": "Hoàng Nam", "deliveryInstructions": null}	[{"size": "One size", "price": 2000, "title": "Cream open-knit poncho", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1434389677669-e08b4cac3105-0.jpg", "condition": "GOOD", "productId": "b970aade-df56-45f3-bcd5-7721c4ab90f0", "shippingPackage": {"widthCm": 18, "heightCm": 4, "lengthCm": 24, "weightGrams": 350}}]	2000	30000
439b6565-a79f-41c5-9577-3fa9f4a86938	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	3cabdd61-be14-4385-bc82-28811e2dac37	3922d2c3-2b44-409d-a995-5a51bb404b02	{"phone": "0905556677", "wardCode": "20101", "wardName": "Phường Bến Nghé", "districtId": 1442, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "42 Nguyễn Huệ", "addressLine2": null, "districtName": "Quận 1", "provinceName": "Hồ Chí Minh", "recipientName": "Hoàng Nam", "deliveryInstructions": null}	[{"size": "One size", "price": 2000, "title": "Cream open-knit poncho", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1434389677669-e08b4cac3105-0.jpg", "condition": "GOOD", "productId": "b970aade-df56-45f3-bcd5-7721c4ab90f0", "shippingPackage": {"widthCm": 18, "heightCm": 4, "lengthCm": 24, "weightGrams": 350}}]	2000	30000
66b142df-388f-456e-8262-b90c066b1d21	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	d34d19e5-6f73-46aa-a101-630087fcbc41	3922d2c3-2b44-409d-a995-5a51bb404b02	{"phone": "0905556677", "wardCode": "20101", "wardName": "Phường Bến Nghé", "districtId": 1442, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "42 Nguyễn Huệ", "addressLine2": null, "districtName": "Quận 1", "provinceName": "Hồ Chí Minh", "recipientName": "Hoàng Nam", "deliveryInstructions": null}	[{"size": "One size", "price": 2000, "title": "Cream open-knit poncho", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1434389677669-e08b4cac3105-0.jpg", "condition": "GOOD", "productId": "b970aade-df56-45f3-bcd5-7721c4ab90f0", "shippingPackage": {"widthCm": 18, "heightCm": 4, "lengthCm": 24, "weightGrams": 350}}]	2000	30000
0d7f685d-d15b-441b-90e0-63d9cc32a7f9	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	8c4367fa-1f28-4ad8-adb6-2dc04dfc6bb6	3922d2c3-2b44-409d-a995-5a51bb404b02	{"phone": "0905556677", "wardCode": "20101", "wardName": "Phường Bến Nghé", "districtId": 1442, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "42 Nguyễn Huệ", "addressLine2": null, "districtName": "Quận 1", "provinceName": "Hồ Chí Minh", "recipientName": "Hoàng Nam", "deliveryInstructions": null}	[{"size": "One size", "price": 2000, "title": "Cream open-knit poncho", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1434389677669-e08b4cac3105-0.jpg", "condition": "GOOD", "productId": "b970aade-df56-45f3-bcd5-7721c4ab90f0", "shippingPackage": {"widthCm": 18, "heightCm": 4, "lengthCm": 24, "weightGrams": 350}}]	2000	30000
f94b898e-15a7-49ad-bab3-77c2e3bb085e	2026-12-21 09:38:25.742389	2026-12-21 09:38:25.742389	de20b13d-be60-4be0-9d72-74d64564b623	3922d2c3-2b44-409d-a995-5a51bb404b02	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "color": "Blue", "price": 2000, "title": "Blue floral summer dress", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1760097679488-f808c6aca11d-2.jpg", "condition": "GOOD", "productId": "41c8c280-2c0c-4e78-8c7c-313653556234", "shippingPackage": {"widthCm": 25, "heightCm": 10, "lengthCm": 32, "weightGrams": 1400}}]	2000	\N
4588a779-8723-41a1-a50e-bb9b7459ac4f	2026-12-21 10:01:49.336968	2026-12-21 10:01:49.336968	ceb7c4bc-b465-4ca5-aada-959ed25707d8	f500d3c3-843b-47df-98b7-0aa9e5623f9d	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "color": "Blue", "price": 980000, "title": "Classic denim jeans", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1542272604-787c3835535d-7.jpg", "condition": "GOOD", "productId": "072f4f94-20ed-466c-8e1c-a0467c0bcd89", "shippingPackage": {"widthCm": 25, "heightCm": 10, "lengthCm": 32, "weightGrams": 1400}}]	980000	\N
4913a5a9-ba78-4597-af9c-983ba3c1092f	2026-12-21 10:02:25.460369	2026-12-21 10:02:25.460369	461f4a24-e405-4a67-afcf-d0727023813b	3922d2c3-2b44-409d-a995-5a51bb404b02	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "EU 40", "color": "Brown", "price": 260000, "title": "Brown lace-up sneakers", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1549298916-b41d501d3772-22.jpg", "condition": "GOOD", "productId": "fa5c35fd-2732-4669-8983-bdc0f9177948", "shippingPackage": {"widthCm": 25, "heightCm": 10, "lengthCm": 32, "weightGrams": 1400}}]	260000	\N
fa8f1145-20b6-45e1-a67a-53763ad511ae	2026-12-21 12:40:48.051804	2026-12-21 12:40:48.051804	ea5b173e-a54c-4644-8894-1891b6f9031b	3922d2c3-2b44-409d-a995-5a51bb404b02	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "EU 40", "color": "Brown", "price": 260000, "title": "Brown lace-up sneakers", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1549298916-b41d501d3772-22.jpg", "condition": "GOOD", "productId": "fa5c35fd-2732-4669-8983-bdc0f9177948", "shippingPackage": {"widthCm": 25, "heightCm": 10, "lengthCm": 32, "weightGrams": 1400}}]	260000	\N
91fb77b0-4659-4505-a7d0-8b4c914be58c	2026-12-21 13:01:19.688244	2026-12-21 13:01:19.688244	384611da-b5fd-4c21-a073-2277dc627b12	3922d2c3-2b44-409d-a995-5a51bb404b02	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "One size", "color": "Cream", "price": 200000, "title": "Cream open-knit poncho", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1434389677669-e08b4cac3105-order-0-pending.jpg", "condition": "GOOD", "productId": "f5e6d9d5-6ee1-4843-bf1d-7d7d4926e1f6", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	200000	\N
2c90fd8b-2b6e-4d41-b541-a1d6500876bf	2026-12-21 14:54:11.639582	2026-12-21 14:54:11.639582	13e44783-8f8a-4cb3-acba-b6c77cb9ebd3	3922d2c3-2b44-409d-a995-5a51bb404b02	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "One size", "color": "Cream", "price": 2000, "title": "Cream open-knit poncho", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1434389677669-e08b4cac3105-0.jpg", "condition": "GOOD", "productId": "b970aade-df56-45f3-bcd5-7721c4ab90f0", "shippingPackage": {"widthCm": 18, "heightCm": 4, "lengthCm": 24, "weightGrams": 350}}]	2000	\N
f3f3f61c-2984-46c3-bc46-f033bc5344fa	2026-12-21 15:41:20.721433	2026-12-21 15:41:20.721433	9596076a-829b-433f-bfef-bdb75ce21342	3922d2c3-2b44-409d-a995-5a51bb404b02	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "color": "Blue", "price": 145000, "title": "Blue floral summer dress", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1760097679488-f808c6aca11d-20.jpg", "condition": "GOOD", "productId": "e3c8cb27-8b9e-4f78-909a-16456ca49d33", "shippingPackage": {"widthCm": 18, "heightCm": 4, "lengthCm": 24, "weightGrams": 350}}]	145000	\N
eb94d5ca-30d9-442b-9c11-e779f44402c0	2026-12-21 15:53:29.102129	2026-12-21 15:53:29.102129	63713944-7c15-447f-908a-f1ca865be067	3922d2c3-2b44-409d-a995-5a51bb404b02	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "color": "Blue", "price": 1850000, "title": "Classic denim jeans", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1542272604-787c3835535d-19.jpg", "condition": "GOOD", "productId": "bf196224-50e4-499f-bc84-56aacd39815b", "shippingPackage": {"widthCm": 32, "heightCm": 18, "lengthCm": 42, "weightGrams": 4200}}]	1850000	\N
f7b784b9-d539-4bb4-a958-f1d04eff157b	2026-12-21 16:13:54.656063	2026-12-21 16:13:54.656063	2064bca8-0fc8-4396-8516-15451ae3e5fc	3922d2c3-2b44-409d-a995-5a51bb404b02	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "One size", "color": "Navy", "price": 340000, "title": "Navy everyday backpack", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1553062407-98eeb64c6a62-23.jpg", "condition": "GOOD", "productId": "461f3ba0-032e-4751-9370-645753e37700", "shippingPackage": {"widthCm": 28, "heightCm": 14, "lengthCm": 38, "weightGrams": 2600}}]	340000	\N
2cb8fefa-a483-4b0a-9664-65a0e9bfb261	2026-12-21 16:16:00.390187	2026-12-21 16:16:00.390187	aef43c8b-90c9-4664-8347-7545f669d78f	3922d2c3-2b44-409d-a995-5a51bb404b02	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "color": "Blue", "price": 2000, "title": "Classic denim jeans", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1542272604-787c3835535d-1.jpg", "condition": "GOOD", "productId": "a0e9ad74-2642-4a7d-b971-d37277e43cae", "shippingPackage": {"widthCm": 22, "heightCm": 6, "lengthCm": 28, "weightGrams": 750}}]	2000	\N
d93a0eec-af5d-4894-a94b-69913d9a8d19	2026-12-21 16:35:08.348455	2026-12-21 16:35:08.348455	9c00948a-3616-49ae-b9c3-2d3d8f94560d	3922d2c3-2b44-409d-a995-5a51bb404b02	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "One size", "color": "Navy", "price": 2000, "title": "Navy everyday backpack", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1553062407-98eeb64c6a62-5.jpg", "condition": "GOOD", "productId": "16450d4e-a143-4342-bfc6-d1124145a630", "shippingPackage": {"widthCm": 18, "heightCm": 4, "lengthCm": 24, "weightGrams": 350}}]	2000	\N
b49bbb7e-3787-4496-8b15-61a779c5e6f4	2026-12-21 16:56:44.378178	2026-12-21 16:56:44.378178	336d12b5-0623-43c8-a58a-b03fd48e4147	3922d2c3-2b44-409d-a995-5a51bb404b02	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "EU 40", "color": "Brown", "price": 2000, "title": "Brown lace-up sneakers", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1549298916-b41d501d3772-4.jpg", "condition": "GOOD", "productId": "339f3c54-e409-4950-9ce6-6fcdc4422b01", "shippingPackage": {"widthCm": 32, "heightCm": 18, "lengthCm": 42, "weightGrams": 4200}}]	2000	\N
\.


--
-- Data for Name: checkouts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.checkouts (id, "createdAt", "updatedAt", "coinDiscount", "buyerId", "requestId", "addressId", "requestedProductIds", address, status, "expiresAt", "holdSeconds", "removedItems") FROM stdin;
e1d191f9-8f86-40bc-af89-c7e653641782	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	c387a9a1-1393-4dc4-8666-2c7929b84557	836d53eb-c346-4e44-bc81-9cc326e4ff75	ec04859d-4178-4a63-bee4-82ae84133b5a	["f5e6d9d5-6ee1-4843-bf1d-7d7d4926e1f6"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	\N	600	[]
6dd66ab0-f878-45bb-8126-25bca7081390	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	c387a9a1-1393-4dc4-8666-2c7929b84557	67075464-0a84-4f47-aef2-f7001c247ba5	ec04859d-4178-4a63-bee4-82ae84133b5a	["42d91bbe-2875-46fa-b800-eff9b3d8ba5d"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	\N	600	[]
45bdfcbd-0d32-4f89-8edf-776865d9a3a3	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	c387a9a1-1393-4dc4-8666-2c7929b84557	b0cb1ca5-b1d3-4e4d-89f6-79c947adf12c	ec04859d-4178-4a63-bee4-82ae84133b5a	["b4e54d3f-e07f-47b7-b89f-b3f619a27046"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	\N	600	[]
cb97a770-a603-45f4-bf6f-29109344b238	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	c387a9a1-1393-4dc4-8666-2c7929b84557	c8583659-02a1-42d1-871f-d8ef16afb728	ec04859d-4178-4a63-bee4-82ae84133b5a	["27f35b5c-9b44-4375-826b-7b4612d50652"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	\N	600	[]
c3b667d3-00ec-4452-af5c-80690ce437d7	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	c387a9a1-1393-4dc4-8666-2c7929b84557	a581902f-41fc-4256-98f6-54686458f5c0	ec04859d-4178-4a63-bee4-82ae84133b5a	["460d719f-ed69-440b-a9cb-24a26c6f1083"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	\N	600	[]
5a80551f-25ef-4129-87ea-71bb488f3567	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	c387a9a1-1393-4dc4-8666-2c7929b84557	f14ba82b-0636-4ef6-bd33-33f52180cabc	ec04859d-4178-4a63-bee4-82ae84133b5a	["d5fe59d8-797c-4661-b5c2-ddaf1f37fc3d"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	\N	600	[]
15e6c2b9-98c0-49d6-98ee-1992ea6ec699	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	c387a9a1-1393-4dc4-8666-2c7929b84557	a11d28e4-3d1e-4486-a320-b96dc23f1198	ec04859d-4178-4a63-bee4-82ae84133b5a	["87028cf6-0ea2-4e46-b722-8390abfb9c14"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	\N	600	[]
649ef8b8-0a4a-435b-9bb9-5dc825caa0ea	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	c387a9a1-1393-4dc4-8666-2c7929b84557	b83ba0eb-8c95-4c0c-93f5-1d62e0d44ce1	ec04859d-4178-4a63-bee4-82ae84133b5a	["52dcfa3f-7572-42f7-9997-e7edb645fee8"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	\N	600	[]
1f868d24-a437-412f-a4b8-58ea07b70a6f	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	c387a9a1-1393-4dc4-8666-2c7929b84557	2a42e359-25d6-436b-b2a7-0569d2a4aee8	ec04859d-4178-4a63-bee4-82ae84133b5a	["9e715d60-5ce4-4499-97b0-4e1181d000e4"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	\N	600	[]
6653937c-8172-4768-ba74-7f8f9c56710c	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	c387a9a1-1393-4dc4-8666-2c7929b84557	e73393c6-b7bb-4837-8a1c-a6357d9884bd	ec04859d-4178-4a63-bee4-82ae84133b5a	["faa33348-0ad3-4c57-91b1-9a0c0fb69cce"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	\N	600	[]
b4b59d81-cc67-4b4a-8333-9ce0602c52a7	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	c387a9a1-1393-4dc4-8666-2c7929b84557	0c2f63e4-1250-46ff-ac6d-ab638646959b	ec04859d-4178-4a63-bee4-82ae84133b5a	["b0b2fe87-33da-4b93-8cd0-e235af7141a6"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	\N	600	[]
c08ecea0-c7de-4795-8401-0a6183d9e368	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	c387a9a1-1393-4dc4-8666-2c7929b84557	3f0d0d93-5087-4747-9376-a04c53f821a3	ec04859d-4178-4a63-bee4-82ae84133b5a	["56454631-34a2-4ba4-aa42-adc9d088330a"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	\N	600	[]
328908bc-ffd3-4626-b850-a25697fc5bad	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	c387a9a1-1393-4dc4-8666-2c7929b84557	44278ddb-ad81-4f97-8620-0b1d719b1db2	ec04859d-4178-4a63-bee4-82ae84133b5a	["9d35c7ee-ef5e-46c5-aa4a-a2625978462d"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	\N	600	[]
1524f6f8-3cd0-4cb0-b96d-3be217ef7732	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	c387a9a1-1393-4dc4-8666-2c7929b84557	350c5701-0052-4a21-82f9-f32a2a67cb33	ec04859d-4178-4a63-bee4-82ae84133b5a	["55754b5c-b99c-4c1b-bacb-994ceb4ef296"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	\N	600	[]
b48a7650-4374-4cd6-a4d6-d7994d149112	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	c387a9a1-1393-4dc4-8666-2c7929b84557	fa94cd46-6b39-4702-bb45-3b4af10e661b	ec04859d-4178-4a63-bee4-82ae84133b5a	["93294b02-c287-41f4-8ad8-f59d82a70a20"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "provinceId": 202, "addressLine": "123 Bình Quới", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh"}	COMPLETED	\N	600	[]
a716d9a8-973c-402c-933d-0f737fbe6afc	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	c387a9a1-1393-4dc4-8666-2c7929b84557	c2f30f2f-9c37-47d0-b48e-71f494930ea0	ec04859d-4178-4a63-bee4-82ae84133b5a	["e8d9008e-3430-44ee-a3d7-f2457d3599b9"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	\N	600	[]
dc7ada69-15f1-45cd-9078-c0ff2ff13f28	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	c387a9a1-1393-4dc4-8666-2c7929b84557	01f9e4c9-57f4-4ae0-aca4-d65ea0f0ddae	ec04859d-4178-4a63-bee4-82ae84133b5a	["15088c70-041c-407e-8db6-ffb69fe9b440"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	\N	600	[]
e28ac73c-630a-423d-b4a7-e50019b0c3c2	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	c387a9a1-1393-4dc4-8666-2c7929b84557	1e8db9b6-27c0-4033-a1d6-d9ad7ac158c7	ec04859d-4178-4a63-bee4-82ae84133b5a	["157c7065-4d74-4039-a160-f4056212a10a"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	\N	600	[]
a8a5b5e7-1cfc-490f-921a-16ac40ec8e6f	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	c387a9a1-1393-4dc4-8666-2c7929b84557	7524d623-dd1f-4fdd-8ff6-0ea50e57bc97	ec04859d-4178-4a63-bee4-82ae84133b5a	["94d6bd1a-f9cb-4c7a-b989-3397fb8e4d7f"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	\N	600	[]
463db1bb-bd40-40d5-b0f2-2b5ed8966b96	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	c387a9a1-1393-4dc4-8666-2c7929b84557	09012dc5-451f-4e81-9d4e-1a10c82db3f6	ec04859d-4178-4a63-bee4-82ae84133b5a	["9fbfa48f-e5fd-4dd5-b7f6-f9d09bca80f7"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	\N	600	[]
aa2847bb-a2ad-4e29-8426-0faa54d4524a	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	c387a9a1-1393-4dc4-8666-2c7929b84557	2c9fab92-d5ae-40fb-9cbc-15e57de130d4	ec04859d-4178-4a63-bee4-82ae84133b5a	["9d825b3f-7efe-4ae5-988b-0d8921a7d212"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	\N	600	[]
61da850c-a25d-4171-8c87-ec112b3f0aee	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	c387a9a1-1393-4dc4-8666-2c7929b84557	75bc682f-3145-49a7-9c54-4a27f401222f	ec04859d-4178-4a63-bee4-82ae84133b5a	["ad8ccc2e-bfee-4bf2-b22f-ec805da2d200"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	\N	600	[]
4b5e0176-f7aa-4ba3-8fc6-541e9f620af8	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	c387a9a1-1393-4dc4-8666-2c7929b84557	0b3d996c-d419-442f-8618-d4803e359e1e	ec04859d-4178-4a63-bee4-82ae84133b5a	["dd893801-d8e8-4046-a704-2b7dc857494e"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	\N	600	[]
2e59fd8b-2f7e-4a8a-99a6-fa59c6a1c1d4	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	c387a9a1-1393-4dc4-8666-2c7929b84557	bbcd7d9f-9f74-4399-add7-8757c8c329f6	ec04859d-4178-4a63-bee4-82ae84133b5a	["b9bf9fee-a1d3-42ac-abb9-3c68183a7703"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	\N	600	[]
694a1d50-5a64-42fe-8845-88daf5451507	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	c387a9a1-1393-4dc4-8666-2c7929b84557	d96bc5e6-3c3a-4404-921f-69e8714e28c1	ec04859d-4178-4a63-bee4-82ae84133b5a	["06fdc6c7-75cc-4273-b286-472e5a3e7dc2"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	\N	600	[]
a4f16c20-c069-4385-9c72-5f133cc8cea5	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	2799ec6a-9fd8-4533-9cac-681630bc215a	6e7ee6c4-c81e-4c3a-91f2-048fe751582e	d612cb85-b5fc-44fc-873d-a659705e9a19	["360a88ee-ee55-45b4-a2f4-d674bf3640e5"]	{"phone": "0903334455", "wardCode": "21620", "wardName": "Phường 28", "provinceId": 202, "addressLine": "88 Bình Quới", "provinceName": "Hồ Chí Minh", "recipientName": "Tuấn Trần"}	COMPLETED	\N	600	[]
8eaf6215-0ea4-49ba-bbff-9a7efc3133e2	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	c387a9a1-1393-4dc4-8666-2c7929b84557	d1b8b624-408d-46cb-a160-49050a25eaba	ec04859d-4178-4a63-bee4-82ae84133b5a	["f0f225d6-1f1c-4628-8cd0-8c24a817bfe3"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "provinceId": 202, "addressLine": "123 Bình Quới", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh"}	COMPLETED	\N	600	[]
a134c606-336d-4ec6-8cb7-b7f02f0ba103	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	4a38f7c7-39ab-466a-a110-37806fbd5a35	b030c8f7-4bfa-42ff-8f7a-7d819c3128aa	9290f32f-9c45-4018-96cc-919e49e84ca2	["caa07f70-833d-4d38-b1bc-412f3c53d765"]	{"phone": "0904445566", "wardCode": "1A0914", "wardName": "Phường Việt Hưng", "provinceId": 201, "addressLine": "24 Việt Hưng", "provinceName": "Hà Nội", "recipientName": "Hà Phạm"}	COMPLETED	\N	600	[]
62ad10b2-6cdd-44ee-aec0-b521faea0202	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	cc5a7039-5f19-40c8-99fb-babaf61d1e67	7c9417be-b3bd-43cb-b6b2-a1066b379e67	ab2a09fd-1811-4359-a07f-0b1621c4c52a	["99062657-27a5-4424-8c88-3c5d058391ce"]	{"phone": "0901112233", "wardCode": "1A0508", "wardName": "Phường Yên Phụ", "provinceId": 201, "addressLine": "18 Yên Phụ", "provinceName": "Hà Nội", "recipientName": "Seed Admin"}	COMPLETED	\N	600	[]
15bbecd5-06a5-49d8-934c-b7d8f0ed9394	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	cc5a7039-5f19-40c8-99fb-babaf61d1e67	dad1bc5f-379b-4db0-9a4a-24a965f82b38	ab2a09fd-1811-4359-a07f-0b1621c4c52a	["7c57f043-1341-48bc-932f-e277c4271669"]	{"phone": "0901112233", "wardCode": "1A0508", "wardName": "Phường Yên Phụ", "provinceId": 201, "addressLine": "18 Yên Phụ", "provinceName": "Hà Nội", "recipientName": "Seed Admin"}	COMPLETED	\N	600	[]
97475838-59ef-4d0c-a5af-90afddeaf26f	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	4a38f7c7-39ab-466a-a110-37806fbd5a35	c8c5359a-3ca8-4079-8100-0f72f62d073d	9290f32f-9c45-4018-96cc-919e49e84ca2	["b87bc039-ada4-4515-899f-d259f325d83e"]	{"phone": "0904445566", "wardCode": "1A0914", "wardName": "Phường Việt Hưng", "provinceId": 201, "addressLine": "24 Việt Hưng", "provinceName": "Hà Nội", "recipientName": "Hà Phạm"}	COMPLETED	\N	600	[]
6088d6ac-b71f-431a-b6dd-8c2807c7baa1	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	afd3a346-b88b-4e09-936c-53b8be416978	c0c15ad7-13c3-4afb-bc03-a56f482cdadf	c228fb8f-af3f-4a2a-9e72-30eda0fb849d	["24ad1572-6cbd-4e3d-9b96-7716397be254"]	{"phone": "0902223344", "wardCode": "90768", "wardName": "Phường An Khánh", "provinceId": 202, "addressLine": "158 An Khánh", "provinceName": "Hồ Chí Minh", "recipientName": "Linh Nguyễn"}	COMPLETED	\N	600	[]
3bb3e914-9e95-44f3-8033-d817f701a148	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	afd3a346-b88b-4e09-936c-53b8be416978	44c9e1fe-e428-4c01-ae69-238d4e326c90	c228fb8f-af3f-4a2a-9e72-30eda0fb849d	["bce92774-ce2d-470b-8e5b-4aeebd2248d5"]	{"phone": "0902223344", "wardCode": "90768", "wardName": "Phường An Khánh", "provinceId": 202, "addressLine": "158 An Khánh", "provinceName": "Hồ Chí Minh", "recipientName": "Linh Nguyễn"}	COMPLETED	\N	600	[]
b7630380-ef2d-44fc-af90-755dfcb9859f	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	cc5a7039-5f19-40c8-99fb-babaf61d1e67	3539c740-a90a-42ce-b313-9416d642377b	ab2a09fd-1811-4359-a07f-0b1621c4c52a	["3c1b5b7d-2048-4ddc-ae68-6422bf8c01c8"]	{"phone": "0901112233", "wardCode": "1A0508", "wardName": "Phường Yên Phụ", "provinceId": 201, "addressLine": "18 Yên Phụ", "provinceName": "Hà Nội", "recipientName": "Seed Admin"}	COMPLETED	\N	600	[]
23193a0f-9e80-4b77-9570-3a56b99d331c	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	c387a9a1-1393-4dc4-8666-2c7929b84557	6cb5a5f3-dc05-4f0d-ba66-512f7a9dfa99	ec04859d-4178-4a63-bee4-82ae84133b5a	["028ec013-cf27-4976-8897-5455c1b5dc9c"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "provinceId": 202, "addressLine": "123 Bình Quới", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh"}	COMPLETED	\N	600	[]
3bd9a5d2-6096-41da-88aa-bdcc3bee473e	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	2799ec6a-9fd8-4533-9cac-681630bc215a	e60271a0-5a4d-4e11-8865-9d68699107e6	d612cb85-b5fc-44fc-873d-a659705e9a19	["77e1534c-32ea-4cfe-a86a-a5d0e6e8d86f"]	{"phone": "0903334455", "wardCode": "21620", "wardName": "Phường 28", "provinceId": 202, "addressLine": "88 Bình Quới", "provinceName": "Hồ Chí Minh", "recipientName": "Tuấn Trần"}	COMPLETED	\N	600	[]
b829070c-0706-4995-823b-b8fad1311ac0	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	446ce7ce-042c-4314-9ad3-7180166867a7	41f38aa5-7578-4dd7-b674-031520fd5533	d7500327-be00-44d9-ac62-c4c4c4b05d34	["b970aade-df56-45f3-bcd5-7721c4ab90f0"]	{"phone": "0905556677", "wardCode": "20101", "wardName": "Phường Bến Nghé", "districtId": 1442, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "42 Nguyễn Huệ", "addressLine2": null, "districtName": "Quận 1", "provinceName": "Hồ Chí Minh", "recipientName": "Hoàng Nam", "deliveryInstructions": null}	COMPLETED	\N	600	[]
26db4084-9a2c-4154-a75f-26051bc8b3c5	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	446ce7ce-042c-4314-9ad3-7180166867a7	85a2edfa-239f-4bd1-bafd-c58acda9c528	d7500327-be00-44d9-ac62-c4c4c4b05d34	["b970aade-df56-45f3-bcd5-7721c4ab90f0"]	{"phone": "0905556677", "wardCode": "20101", "wardName": "Phường Bến Nghé", "districtId": 1442, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "42 Nguyễn Huệ", "addressLine2": null, "districtName": "Quận 1", "provinceName": "Hồ Chí Minh", "recipientName": "Hoàng Nam", "deliveryInstructions": null}	COMPLETED	\N	600	[]
3cabdd61-be14-4385-bc82-28811e2dac37	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	446ce7ce-042c-4314-9ad3-7180166867a7	bf63b9a7-1c12-4c24-b70b-3b4b05f16aba	d7500327-be00-44d9-ac62-c4c4c4b05d34	["b970aade-df56-45f3-bcd5-7721c4ab90f0"]	{"phone": "0905556677", "wardCode": "20101", "wardName": "Phường Bến Nghé", "districtId": 1442, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "42 Nguyễn Huệ", "addressLine2": null, "districtName": "Quận 1", "provinceName": "Hồ Chí Minh", "recipientName": "Hoàng Nam", "deliveryInstructions": null}	COMPLETED	\N	600	[]
d34d19e5-6f73-46aa-a101-630087fcbc41	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	446ce7ce-042c-4314-9ad3-7180166867a7	46ef501a-35e5-42fa-b5ec-4351564d84c5	d7500327-be00-44d9-ac62-c4c4c4b05d34	["b970aade-df56-45f3-bcd5-7721c4ab90f0"]	{"phone": "0905556677", "wardCode": "20101", "wardName": "Phường Bến Nghé", "districtId": 1442, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "42 Nguyễn Huệ", "addressLine2": null, "districtName": "Quận 1", "provinceName": "Hồ Chí Minh", "recipientName": "Hoàng Nam", "deliveryInstructions": null}	COMPLETED	\N	600	[]
8c4367fa-1f28-4ad8-adb6-2dc04dfc6bb6	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0	446ce7ce-042c-4314-9ad3-7180166867a7	8a6f2f50-e4fc-4666-8cd8-f8f7b486f911	d7500327-be00-44d9-ac62-c4c4c4b05d34	["b970aade-df56-45f3-bcd5-7721c4ab90f0"]	{"phone": "0905556677", "wardCode": "20101", "wardName": "Phường Bến Nghé", "districtId": 1442, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "42 Nguyễn Huệ", "addressLine2": null, "districtName": "Quận 1", "provinceName": "Hồ Chí Minh", "recipientName": "Hoàng Nam", "deliveryInstructions": null}	COMPLETED	\N	600	[]
de20b13d-be60-4be0-9d72-74d64564b623	2026-12-21 09:38:25.742389	2026-12-21 09:42:13.698948	0	c387a9a1-1393-4dc4-8666-2c7929b84557	5df9aa62-2efd-4789-b080-73c1bbc94b54	ec04859d-4178-4a63-bee4-82ae84133b5a	["41c8c280-2c0c-4e78-8c7c-313653556234"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	2026-12-21 09:48:25.767+00	600	[]
ceb7c4bc-b465-4ca5-aada-959ed25707d8	2026-12-21 10:01:49.336968	2026-12-21 10:01:55.3331	98000	c387a9a1-1393-4dc4-8666-2c7929b84557	f9d490b6-6558-464b-ac3b-3acaf4c077fa	ec04859d-4178-4a63-bee4-82ae84133b5a	["072f4f94-20ed-466c-8e1c-a0467c0bcd89"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	2026-12-21 10:11:49.367+00	600	[]
461f4a24-e405-4a67-afcf-d0727023813b	2026-12-21 10:02:25.460369	2026-12-21 10:02:29.503628	26000	c387a9a1-1393-4dc4-8666-2c7929b84557	9b68b0d9-430e-42fd-a3fb-f7d37f484d70	ec04859d-4178-4a63-bee4-82ae84133b5a	["fa5c35fd-2732-4669-8983-bdc0f9177948"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	2026-12-21 10:12:25.485+00	600	[]
ea5b173e-a54c-4644-8894-1891b6f9031b	2026-12-21 12:40:48.051804	2026-12-21 12:41:10.069761	0	c387a9a1-1393-4dc4-8666-2c7929b84557	04080857-759f-47ca-ab9c-e9551c4f6de3	ec04859d-4178-4a63-bee4-82ae84133b5a	["fa5c35fd-2732-4669-8983-bdc0f9177948"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	2026-12-21 12:50:48.06+00	600	[]
384611da-b5fd-4c21-a073-2277dc627b12	2026-12-21 13:01:19.688244	2026-12-21 13:01:38.54519	0	c387a9a1-1393-4dc4-8666-2c7929b84557	a8efc094-0034-4d57-aeb1-376a4e5a8a39	ec04859d-4178-4a63-bee4-82ae84133b5a	["f5e6d9d5-6ee1-4843-bf1d-7d7d4926e1f6"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	2026-12-21 13:11:19.693+00	600	[]
13e44783-8f8a-4cb3-acba-b6c77cb9ebd3	2026-12-21 14:54:11.639582	2026-12-21 14:54:32.968181	0	c387a9a1-1393-4dc4-8666-2c7929b84557	d0886ee3-a795-4e2a-9c55-6a3dde074fd3	ec04859d-4178-4a63-bee4-82ae84133b5a	["b970aade-df56-45f3-bcd5-7721c4ab90f0"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	2026-12-21 15:04:11.654+00	600	[]
9596076a-829b-433f-bfef-bdb75ce21342	2026-12-21 15:41:20.721433	2026-12-21 15:41:24.802204	0	c387a9a1-1393-4dc4-8666-2c7929b84557	a1f21763-b99f-4762-bae5-154c21708fb0	ec04859d-4178-4a63-bee4-82ae84133b5a	["e3c8cb27-8b9e-4f78-909a-16456ca49d33"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	2026-12-21 15:51:20.738+00	600	[]
63713944-7c15-447f-908a-f1ca865be067	2026-12-21 15:53:29.102129	2026-12-21 15:53:33.179412	0	c387a9a1-1393-4dc4-8666-2c7929b84557	27f19bb0-be18-461c-8840-cbc3a67626a6	ec04859d-4178-4a63-bee4-82ae84133b5a	["bf196224-50e4-499f-bc84-56aacd39815b"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	2026-12-21 16:03:29.121+00	600	[]
2064bca8-0fc8-4396-8516-15451ae3e5fc	2026-12-21 16:13:54.656063	2026-12-21 16:13:59.354807	0	c387a9a1-1393-4dc4-8666-2c7929b84557	050e1f4c-b7a3-410b-b07c-f1646aff89ef	ec04859d-4178-4a63-bee4-82ae84133b5a	["461f3ba0-032e-4751-9370-645753e37700"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	2026-12-21 16:23:54.678+00	600	[]
aef43c8b-90c9-4664-8347-7545f669d78f	2026-12-21 16:16:00.390187	2026-12-21 16:16:03.604468	0	c387a9a1-1393-4dc4-8666-2c7929b84557	9bd7846b-9a79-4255-9fdd-1fc3f9196b31	ec04859d-4178-4a63-bee4-82ae84133b5a	["a0e9ad74-2642-4a7d-b971-d37277e43cae"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	2026-12-21 16:26:00.412+00	600	[]
9c00948a-3616-49ae-b9c3-2d3d8f94560d	2026-12-21 16:35:08.348455	2026-12-21 16:35:18.497726	0	c387a9a1-1393-4dc4-8666-2c7929b84557	a7f087a8-6bf6-4c0d-8912-15efa2f472d7	ec04859d-4178-4a63-bee4-82ae84133b5a	["16450d4e-a143-4342-bfc6-d1124145a630"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	2026-12-21 16:45:08.376+00	600	[]
336d12b5-0623-43c8-a58a-b03fd48e4147	2026-12-21 16:56:44.378178	2026-12-21 16:56:48.941967	0	c387a9a1-1393-4dc4-8666-2c7929b84557	1c1c3882-0ea7-4ae8-a627-c952dc3b84cc	ec04859d-4178-4a63-bee4-82ae84133b5a	["339f3c54-e409-4950-9ce6-6fcdc4422b01"]	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	COMPLETED	2026-12-21 17:06:44.409+00	600	[]
\.


--
-- Data for Name: cod_receipts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.cod_receipts (id, "createdAt", "updatedAt", "orderId", "actorId", "cashAmount", "feeDeducted", "bankReference", evidence, "evidenceMediaId") FROM stdin;
39df4e2a-6109-4dda-8286-db6270cb9d59	2026-12-21 17:07:21.53355	2026-12-21 17:07:21.53355	76088b72-c5fc-4d8d-819d-a9b50a361b21	c387a9a1-1393-4dc4-8666-2c7929b84557	2000	34100	SIM-COD-RW-FB01D41EB1	Simulated 72h settlement COD reconciliation	\N
\.


--
-- Data for Name: coin_accounts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.coin_accounts (id, "createdAt", "updatedAt", "userId", balance) FROM stdin;
ac081f76-ac93-48a0-a4a0-63938960ff73	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	cc5a7039-5f19-40c8-99fb-babaf61d1e67	500000
0d177f8c-c36a-40cb-adec-4e158e49920e	2026-12-21 09:36:53.714905	2026-12-21 17:08:20.065009	c387a9a1-1393-4dc4-8666-2c7929b84557	514010
\.


--
-- Data for Name: coin_transactions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.coin_transactions (id, "createdAt", "updatedAt", "buyerId", "orderId", type, amount) FROM stdin;
3fb727ba-031e-42fb-ae47-bcb819d209c5	2026-12-21 09:37:04.981254	2026-12-21 09:37:04.981254	c387a9a1-1393-4dc4-8666-2c7929b84557	0cc56a11-2a53-47cc-9e88-78100329cffa	REWARD	1000
df35964c-500d-473f-a893-211679371606	2026-12-21 09:37:04.997072	2026-12-21 09:37:04.997072	c387a9a1-1393-4dc4-8666-2c7929b84557	2b3dbbd3-da33-49df-822b-caf20c5a6131	REWARD	1000
09824844-c31d-4afc-ab8a-839bea4af9bf	2026-12-21 09:37:05.007178	2026-12-21 09:37:05.007178	c387a9a1-1393-4dc4-8666-2c7929b84557	35e700c1-d19e-457f-84bc-45671492f643	REWARD	1000
a038ad42-68b7-4a16-8f86-3de652c983ec	2026-12-21 09:37:05.013994	2026-12-21 09:37:05.013994	c387a9a1-1393-4dc4-8666-2c7929b84557	39cdc859-ae31-4d50-b896-a82f896db77b	REWARD	1000
39b019d2-41cc-4c50-a7c4-2f0417ef9ff5	2026-12-21 09:37:05.020682	2026-12-21 09:37:05.020682	c387a9a1-1393-4dc4-8666-2c7929b84557	41c0a461-50c0-4695-8d1e-4aad18a477ac	REWARD	1000
6484fa30-82bd-44a1-9431-7fd20d23a384	2026-12-21 09:37:05.026552	2026-12-21 09:37:05.026552	c387a9a1-1393-4dc4-8666-2c7929b84557	4f0c4630-94dd-4ff7-a9cf-dc87095ef6a1	REWARD	1000
b193c6fa-4e1f-4383-9904-9aae3e9fdc75	2026-12-21 09:37:05.031465	2026-12-21 09:37:05.031465	c387a9a1-1393-4dc4-8666-2c7929b84557	57aad1c4-04c8-437d-ba07-40d8605e4e87	REWARD	1000
9a6a05a2-ca26-4341-ab68-d9bfb42ae625	2026-12-21 09:37:05.036134	2026-12-21 09:37:05.036134	c387a9a1-1393-4dc4-8666-2c7929b84557	72341daf-e6e6-48c1-a307-646f6cdaa7c4	REWARD	1000
9ae27bcc-ceaf-4ad1-88fd-a7ce985996e7	2026-12-21 09:37:05.043129	2026-12-21 09:37:05.043129	c387a9a1-1393-4dc4-8666-2c7929b84557	7e3cf0a0-5eee-4cf0-9c66-88008bd0dc7c	REWARD	1000
3906b8d2-1795-40ca-b004-c84ddc8e2a0d	2026-12-21 09:37:05.048367	2026-12-21 09:37:05.048367	c387a9a1-1393-4dc4-8666-2c7929b84557	903820bb-a863-4a8a-8770-da72a716f932	REWARD	1000
a0cbef00-511d-456d-b9e0-9c2f5e225a58	2026-12-21 09:37:05.052962	2026-12-21 09:37:05.052962	c387a9a1-1393-4dc4-8666-2c7929b84557	c1a6de76-892f-4d1f-83c5-0bcb0e4f347e	REWARD	1000
8ac3bc99-64f3-4fe6-8a9d-914aeb20d8f9	2026-12-21 09:37:05.057656	2026-12-21 09:37:05.057656	c387a9a1-1393-4dc4-8666-2c7929b84557	d0b79181-02df-4b0d-b47c-c62bad4d09aa	REWARD	1000
c482c3af-c7c7-4303-bc7a-de8625bbb982	2026-12-21 09:37:05.061687	2026-12-21 09:37:05.061687	c387a9a1-1393-4dc4-8666-2c7929b84557	f0c2b836-9f61-4a3e-bb20-abdf63948fa1	REWARD	1000
1d7f085e-5d18-4b33-b67f-841ab9db7170	2026-12-21 09:37:05.065101	2026-12-21 09:37:05.065101	c387a9a1-1393-4dc4-8666-2c7929b84557	fb3d6658-cdd7-4fa4-8475-381e77c7965e	REWARD	1000
01385036-73db-444a-9061-800b9ad67cf4	2026-12-21 10:01:55.3331	2026-12-21 10:01:55.3331	c387a9a1-1393-4dc4-8666-2c7929b84557	cf30b34e-83b3-4175-b11c-da09ea13af6b	DEBIT	98000
3a666b72-371d-4bd2-9b75-74f9eb25e109	2026-12-21 10:02:29.503628	2026-12-21 10:02:29.503628	c387a9a1-1393-4dc4-8666-2c7929b84557	605b5546-be05-4df9-b094-29950e19bc38	DEBIT	26000
829e4b6a-f8fd-483a-8e5c-c2cd7f9b1362	2026-12-21 10:05:24.858132	2026-12-21 10:05:24.858132	c387a9a1-1393-4dc4-8666-2c7929b84557	605b5546-be05-4df9-b094-29950e19bc38	REFUND	26000
b0218a1c-fdeb-45f3-a41e-0b9b669f3f9d	2026-12-21 10:16:55.52894	2026-12-21 10:16:55.52894	c387a9a1-1393-4dc4-8666-2c7929b84557	cf30b34e-83b3-4175-b11c-da09ea13af6b	REFUND	98000
45e4308c-528d-4703-a080-21d24f4d4acf	2026-12-21 17:08:20.065009	2026-12-21 17:08:20.065009	c387a9a1-1393-4dc4-8666-2c7929b84557	76088b72-c5fc-4d8d-819d-a9b50a361b21	REWARD	10
\.


--
-- Data for Name: dispute_appeals; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.dispute_appeals (id, "createdAt", "updatedAt", "decisionId", "actorId", party, reason, "mediaIds", "filedAt", "reviewDueAt", "reviewOverdue") FROM stdin;
\.


--
-- Data for Name: dispute_cases; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.dispute_cases (id, "createdAt", "updatedAt", "orderId", "buyerId", "shopId", "previousOrderStatus", state) FROM stdin;
0c8d3812-3e07-4745-9f2e-260fc667fd78	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0db2fac3-68d5-4ed5-9d65-c3534ae6182d	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	delivered	OPEN
805bd7fc-db09-4175-b78f-f075c6b956ab	2026-12-21 13:54:25.395148	2026-12-21 14:18:05.640385	6d450e19-6c9e-418a-bb8e-c212135ae223	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	delivered	CLOSED
a03480ff-927f-49c2-8a0d-091878fa135a	2026-12-21 09:36:53.714905	2026-12-21 14:21:51.695037	7b29c15f-b0f0-470c-a5d4-253cb2a79f8a	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	delivered	CLOSED
8365101f-54bc-4d53-9727-ef17b89ad592	2026-12-21 14:51:51.649451	2026-12-21 14:51:51.649451	c0470d4e-92e4-4857-bbf1-62451ad06c5e	c387a9a1-1393-4dc4-8666-2c7929b84557	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	delivered	OPEN
39c7e0fe-496e-4460-b150-244b605a26c6	2026-12-21 14:55:55.09318	2026-12-21 15:02:29.264736	acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	delivered	CLOSED
17a4ebf3-01da-401e-80dc-0be6b59db83e	2026-12-21 09:36:53.714905	2026-12-21 15:30:38.969365	e6d934b1-4a4d-470f-8528-27fc989b58fd	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	delivered	CLOSED
9a233e1d-4186-45c7-9e9d-7f1aaa74f4c7	2026-12-21 15:49:10.732385	2026-12-21 15:51:59.346699	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	completed	CLOSED
4a5c5ea3-a2c1-4ce8-b14a-60a02fd21cc7	2026-12-21 15:54:56.457467	2026-12-21 15:55:12.240794	2d7c4963-ba82-4303-98eb-80a01c5f9af1	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	delivered	CLOSED
45fc7405-1837-4603-865f-1152fa299157	2026-12-21 17:22:16.881065	2026-12-21 17:26:41.584536	7f65c56f-4add-4391-8e0e-95d45fb8194c	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	delivered	CLOSED
\.


--
-- Data for Name: dispute_decisions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.dispute_decisions (id, "createdAt", "updatedAt", "issueId", "actorId", outcome, responsibility, reason, "itemPrice", "refundAmount", "decidedAt", "appealUntil", "finalizedAt", "finalOutcome", "finalRefundAmount", "finalReason", "finalActorId") FROM stdin;
60e44d21-0d28-4e8f-baad-107ce3920c94	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0dda6313-ec82-47a8-a5be-6441ad3a8451	cc5a7039-5f19-40c8-99fb-babaf61d1e67	REQUIRE_RETURN	SELLER	Size tag in unboxing evidence does not match listing; return approved.	200000	200000	2026-12-20 09:36:54.127+00	2026-12-21 08:36:54.127+00	2026-12-21 09:36:54.127+00	REQUIRE_RETURN	200000	Return shipment issued.	cc5a7039-5f19-40c8-99fb-babaf61d1e67
80f0a3b2-ef37-402d-abd3-9a2a5426a907	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b312d0f7-4030-4da6-aa7a-91842186f845	cc5a7039-5f19-40c8-99fb-babaf61d1e67	REJECT_CLAIM	UNDETERMINED	Garment itself is intact; buyer may submit additional evidence within 2 business days.	200000	\N	2026-12-21 09:36:54.127+00	2026-12-23 09:36:54.127+00	\N	\N	\N	\N	\N
2f2fa94d-577f-41a6-ab5e-cc02f253662d	2026-12-21 14:21:51.695037	2026-12-21 14:21:51.695037	a5fa513d-ef0b-4ecf-977a-6aa1009bc60a	afd3a346-b88b-4e09-936c-53b8be416978	UPHOLD_CLAIM	SELLER	Seller accepted the claim and approved a full refund.	200000	200000	2026-12-21 14:21:51.7+00	2026-12-21 14:21:51.7+00	2026-12-21 14:21:51.7+00	UPHOLD_CLAIM	200000	Seller accepted the claim and approved a full refund.	afd3a346-b88b-4e09-936c-53b8be416978
fde69690-36cb-421d-a918-e075916620e4	2026-12-21 15:00:38.493251	2026-12-21 15:00:38.493251	aed9168b-3b76-478b-80cb-6d9b67b9fc2b	afd3a346-b88b-4e09-936c-53b8be416978	REQUIRE_RETURN	SELLER	Seller accepted the claim and requested item return for a full refund.	2000	2000	2026-12-21 15:00:38.501+00	2026-12-21 15:00:38.501+00	2026-12-21 15:00:38.501+00	REQUIRE_RETURN	2000	Seller accepted the claim and requested item return for a full refund.	afd3a346-b88b-4e09-936c-53b8be416978
4fee27f9-ba1c-4fdf-b169-a72ca7b245f9	2026-12-21 15:49:50.255921	2026-12-21 15:49:50.255921	b2e893be-e224-459b-8730-8a0a1075d731	afd3a346-b88b-4e09-936c-53b8be416978	REQUIRE_RETURN	SELLER	Seller accepted the claim and requested item return for a full refund.	145000	145000	2026-12-21 15:49:50.268+00	2026-12-21 15:49:50.268+00	2026-12-21 15:49:50.268+00	REQUIRE_RETURN	145000	Seller accepted the claim and requested item return for a full refund.	afd3a346-b88b-4e09-936c-53b8be416978
a2a86a5c-0a7c-483d-bb9d-7464fe03305d	2026-12-21 15:55:12.240794	2026-12-21 15:55:12.240794	79c4e29c-dd49-4804-81a7-a9d6d1a59498	afd3a346-b88b-4e09-936c-53b8be416978	UPHOLD_CLAIM	SELLER	Seller accepted the claim and approved a full refund.	1850000	1850000	2026-12-21 15:55:12.255+00	2026-12-21 15:55:12.255+00	2026-12-21 15:55:12.255+00	UPHOLD_CLAIM	1850000	Seller accepted the claim and approved a full refund.	afd3a346-b88b-4e09-936c-53b8be416978
\.


--
-- Data for Name: dispute_issues; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.dispute_issues (id, "createdAt", "updatedAt", "caseId", "productId", kind, description, "mediaIds", status, "sellerRespondBy", "reviewDueAt", "maxReviewDueAt", "extendedAt", "extensionReason", "reviewOverdue") FROM stdin;
b312d0f7-4030-4da6-aa7a-91842186f845	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0c8d3812-3e07-4745-9f2e-260fc667fd78	b0b2fe87-33da-4b93-8cd0-e235af7141a6	TRANSIT_DAMAGE	Outer packaging had a tear on arrival; requesting review.	[]	AWAITING_APPEAL	2026-12-20 09:36:54.127+00	2026-12-23 09:36:54.127+00	2026-12-25 09:36:54.127+00	\N	\N	f
20d56eeb-7771-428c-935d-68c0e76e6c13	2026-12-21 13:54:25.398	2026-12-21 14:18:05.640385	805bd7fc-db09-4175-b78f-f075c6b956ab	fa5c35fd-2732-4669-8983-bdc0f9177948	NOT_AS_DESCRIBED	not as described	["65eeff8c-0f1c-44a2-bc4e-5948a5720b7b"]	RESOLVED_NO_REFUND	2026-12-22 10:00:00+00	2026-12-24 10:00:00+00	2026-12-28 10:00:00+00	\N	\N	f
a5fa513d-ef0b-4ecf-977a-6aa1009bc60a	2026-12-21 09:36:53.714905	2026-12-21 14:21:51.695037	a03480ff-927f-49c2-8a0d-091878fa135a	460d719f-ed69-440b-a9cb-24a26c6f1083	NOT_AS_DESCRIBED	Cuff has a faint stain that was not disclosed in the listing photos.	[]	RESOLVED_REFUND	2026-12-22 09:36:54.127+00	2026-12-24 09:36:54.127+00	2026-12-26 09:36:54.127+00	\N	\N	f
f15649fe-54cb-4100-b5ee-b68a44b3a1f4	2026-12-21 14:51:51.657	2026-12-21 14:51:51.649451	8365101f-54bc-4d53-9727-ef17b89ad592	028ec013-cf27-4976-8897-5455c1b5dc9c	NOT_AS_DESCRIBED	wrong	["b14457c5-7acc-4b93-84e0-fce93e1644a0"]	ACTIVE	2026-12-22 10:00:00+00	2026-12-24 10:00:00+00	2026-12-28 10:00:00+00	\N	\N	f
aed9168b-3b76-478b-80cb-6d9b67b9fc2b	2026-12-21 14:55:55.101	2026-12-21 15:02:29.264736	39c7e0fe-496e-4460-b150-244b605a26c6	b970aade-df56-45f3-bcd5-7721c4ab90f0	NOT_AS_DESCRIBED	wrong	["96e91f50-a113-4148-ba45-16c88e3106e8"]	RESOLVED_REFUND	2026-12-22 10:00:00+00	2026-12-24 10:00:00+00	2026-12-28 10:00:00+00	\N	\N	f
0dda6313-ec82-47a8-a5be-6441ad3a8451	2026-12-21 09:36:53.714905	2026-12-21 15:30:38.969365	17a4ebf3-01da-401e-80dc-0be6b59db83e	52dcfa3f-7572-42f7-9997-e7edb645fee8	WRONG_ITEM	Received size S instead of the size M listed on the product page.	[]	RESOLVED_REFUND	2026-12-20 09:36:54.127+00	2026-12-23 09:36:54.127+00	2026-12-25 09:36:54.127+00	\N	\N	f
b2e893be-e224-459b-8730-8a0a1075d731	2026-12-21 15:49:10.745	2026-12-21 15:51:59.346699	9a233e1d-4186-45c7-9e9d-7f1aaa74f4c7	e3c8cb27-8b9e-4f78-909a-16456ca49d33	NOT_AS_DESCRIBED	wrong	["c9fab5b2-3915-4277-bf84-cffb94f9d12a"]	RESOLVED_REFUND	2026-12-22 10:00:00+00	2026-12-24 10:00:00+00	2026-12-28 10:00:00+00	\N	\N	f
79c4e29c-dd49-4804-81a7-a9d6d1a59498	2026-12-21 15:54:56.472	2026-12-21 15:55:12.240794	4a5c5ea3-a2c1-4ce8-b14a-60a02fd21cc7	bf196224-50e4-499f-bc84-56aacd39815b	NOT_AS_DESCRIBED	wrong item	["76b81c8f-a2f4-417d-8fc0-d1ed50511349"]	RESOLVED_REFUND	2026-12-22 10:00:00+00	2026-12-24 10:00:00+00	2026-12-28 10:00:00+00	\N	\N	f
378a55e2-e620-4dae-a99f-151e178c7f55	2026-12-21 17:22:16.906	2026-12-21 17:26:41.584536	45fc7405-1837-4603-865f-1152fa299157	a0e9ad74-2642-4a7d-b971-d37277e43cae	NOT_AS_DESCRIBED	nô	["27976936-5bcf-4ee9-b1e3-0326534cdb03"]	RESOLVED_NO_REFUND	2026-12-23 10:00:00+00	2026-12-25 10:00:00+00	2026-12-29 10:00:00+00	\N	\N	f
\.


--
-- Data for Name: dispute_messages; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.dispute_messages (id, "createdAt", "updatedAt", "issueId", "actorId", party, text, "mediaIds") FROM stdin;
c4754cdd-5b9a-4fc1-b292-ab0d2c71b44d	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	a5fa513d-ef0b-4ecf-977a-6aa1009bc60a	c387a9a1-1393-4dc4-8666-2c7929b84557	BUYER	I noticed a small stain on the sleeve right after unboxing.	[]
43961fb4-2eba-44b4-ac19-dc41b8eca477	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	a5fa513d-ef0b-4ecf-977a-6aa1009bc60a	afd3a346-b88b-4e09-936c-53b8be416978	SELLER	Sorry about that! We can support a return or partial refund.	[]
e86e29a4-f8bd-48d0-a34a-91432f0e70e3	2026-12-21 13:56:24.225	2026-12-21 13:56:24.222655	20d56eeb-7771-428c-935d-68c0e76e6c13	c387a9a1-1393-4dc4-8666-2c7929b84557	BUYER	sorry	[]
ab723b6e-e7c7-4481-93c9-3ed092ea681f	2026-12-21 14:01:30.975	2026-12-21 14:01:30.972404	20d56eeb-7771-428c-935d-68c0e76e6c13	c387a9a1-1393-4dc4-8666-2c7929b84557	BUYER	hi	[]
cb098192-2d40-4494-8a56-4c8ae0d0c729	2026-12-21 14:18:05.645	2026-12-21 14:18:05.640385	20d56eeb-7771-428c-935d-68c0e76e6c13	c387a9a1-1393-4dc4-8666-2c7929b84557	BUYER	Buyer withdrew this dispute.	[]
7c8ed2c8-f562-4145-8354-33e5da872b9b	2026-12-21 14:21:51.7	2026-12-21 14:21:51.695037	a5fa513d-ef0b-4ecf-977a-6aa1009bc60a	afd3a346-b88b-4e09-936c-53b8be416978	SELLER	Seller accepted the claim and approved a full refund.	[]
42f56fc5-77ae-4397-85fc-ae73ab569ba7	2026-12-21 15:00:38.501	2026-12-21 15:00:38.493251	aed9168b-3b76-478b-80cb-6d9b67b9fc2b	afd3a346-b88b-4e09-936c-53b8be416978	SELLER	Seller accepted the claim and requested item return for a full refund.	[]
c462ab18-d439-4200-b7a7-dc4edfd20434	2026-12-21 15:49:50.268	2026-12-21 15:49:50.255921	b2e893be-e224-459b-8730-8a0a1075d731	afd3a346-b88b-4e09-936c-53b8be416978	SELLER	Seller accepted the claim and requested item return for a full refund.	[]
c3fa579a-5b75-46a6-9265-3ff297363925	2026-12-21 15:55:12.255	2026-12-21 15:55:12.240794	79c4e29c-dd49-4804-81a7-a9d6d1a59498	afd3a346-b88b-4e09-936c-53b8be416978	SELLER	Seller accepted the claim and approved a full refund.	[]
5b93cb9b-1c69-4dca-9879-70213b1985b3	2026-12-21 17:26:41.61	2026-12-21 17:26:41.584536	378a55e2-e620-4dae-a99f-151e178c7f55	c387a9a1-1393-4dc4-8666-2c7929b84557	BUYER	Buyer withdrew this dispute.	[]
\.


--
-- Data for Name: dispute_refund_credits; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.dispute_refund_credits (id, "createdAt", "updatedAt", "decisionId", "orderId", "buyerId", "shopId", amount, "coinAmount", "commissionReversed", "sellerDebit") FROM stdin;
3e484814-66cd-473a-8cf8-dbe4a1eece6d	2026-12-21 14:21:51.7	2026-12-21 14:21:51.695037	2f2fa94d-577f-41a6-ab5e-cc02f253662d	7b29c15f-b0f0-470c-a5d4-253cb2a79f8a	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	200000	0	6000	194000
8a9104de-bd74-4233-9ff1-b36f9a8bde1c	2026-12-21 15:02:29.273	2026-12-21 15:02:29.264736	fde69690-36cb-421d-a918-e075916620e4	acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	2000	0	60	1940
3f9e9c0d-924d-4669-84fc-978853ce23b5	2026-12-21 15:30:38.98	2026-12-21 15:30:38.969365	60e44d21-0d28-4e8f-baad-107ce3920c94	e6d934b1-4a4d-470f-8528-27fc989b58fd	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	200000	0	6000	194000
e51a7d06-bf00-45a0-9511-862fb5a67737	2026-12-21 15:51:59.359	2026-12-21 15:51:59.346699	4fee27f9-ba1c-4fdf-b169-a72ca7b245f9	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	145000	0	4350	140650
52479e54-29cd-4bc8-ab46-a9f6f2c75cba	2026-12-21 15:55:12.255	2026-12-21 15:55:12.240794	a2a86a5c-0a7c-483d-bb9d-7464fe03305d	2d7c4963-ba82-4303-98eb-80a01c5f9af1	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	1850000	0	55500	1794500
\.


--
-- Data for Name: dispute_returns; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.dispute_returns (id, "createdAt", "updatedAt", "decisionId", "orderId", "productId", "buyerId", "shopId", state, "labelCode", "ghnBookingShopId", "ghnCanceledWaybillCode", "labelIssuedBy", instructions, "handoverBy", "handoverAt", "deliveredAt", "readyAt") FROM stdin;
8424170c-2d71-40bd-aa9e-19a5ce8337b5	2026-12-21 15:00:38.493251	2026-12-21 15:02:29.264736	fde69690-36cb-421d-a918-e075916620e4	acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee	b970aade-df56-45f3-bcd5-7721c4ab90f0	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	READY	RET-FDE69690	\N	\N	\N	Pack the item securely and hand it over to the courier using this return tracking code.	2026-12-26 15:00:38.515+00	2026-12-21 15:02:02.649+00	2026-12-21 15:02:29.273+00	2026-12-21 15:02:29.273+00
3d82f7bb-e55b-412c-a1bf-4d877f0b61d2	2026-12-21 09:36:53.714905	2026-12-21 15:30:38.969365	60e44d21-0d28-4e8f-baad-107ce3920c94	e6d934b1-4a4d-470f-8528-27fc989b58fd	52dcfa3f-7572-42f7-9997-e7edb645fee8	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	READY	GHN-RET-DEMO-01	\N	\N	cc5a7039-5f19-40c8-99fb-babaf61d1e67	Prepaid GHN return label; hand over parcel within 5 days.	2026-12-26 09:36:54.127+00	2026-12-21 15:30:38.98+00	2026-12-21 15:30:38.98+00	2026-12-21 15:30:38.98+00
4704a299-aeeb-4fb3-a260-9f5b88867a38	2026-12-21 15:49:50.255921	2026-12-21 15:51:59.346699	4fee27f9-ba1c-4fdf-b169-a72ca7b245f9	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	e3c8cb27-8b9e-4f78-909a-16456ca49d33	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	READY	RET-4FEE27F9	\N	\N	\N	Pack the item securely and hand it over to the courier using this return tracking code.	2026-12-26 15:49:50.279+00	2026-12-21 15:51:06.969+00	2026-12-21 15:51:59.359+00	2026-12-21 15:51:59.359+00
\.


--
-- Data for Name: event_deliveries; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.event_deliveries (id, "createdAt", "updatedAt", event_id, consumer_name) FROM stdin;
cc758a35-2bd1-416c-8e65-bc182b4e2968	2026-12-21 09:36:54.994904	2026-12-21 09:36:54.994904	0a7ee04e-4337-4f15-9db5-e4944459ed89	notification
04eac361-b5fa-4edf-a57d-dbd7e527da8d	2026-12-21 09:36:55.008991	2026-12-21 09:36:55.008991	ddf25594-b6a0-4bf1-9c16-b310c3aaf5c1	notification
fe5b11e7-cdb7-487a-929c-5f1d7db6b65e	2026-12-21 09:36:55.013014	2026-12-21 09:36:55.013014	38d309a4-d888-4c0d-b1bc-706973f5847a	notification
e71871bf-8f55-448c-831c-593a03a35022	2026-12-21 09:42:14.992475	2026-12-21 09:42:14.992475	994ed33f-f80d-42f9-b1f1-c6e35377a55f	notification
c71f8db4-9faf-4ed4-b9bd-ee6f08ee664c	2026-12-21 09:42:24.989428	2026-12-21 09:42:24.989428	dd0ea969-f22d-481b-9bb9-8655daba3bc7	notification
ed6e9008-63b0-478c-aa40-cdea13032524	2026-12-21 09:47:29.992422	2026-12-21 09:47:29.992422	0c592aaf-b4c8-42b8-aa72-7a109ca4ff2f	notification
aa962bae-c241-4592-8afd-a13e7744a491	2026-12-21 09:47:54.990366	2026-12-21 09:47:54.990366	37b522a8-ecd6-4085-90ad-bddb513470c6	notification
12c8b373-97cc-4be8-9697-5ad5bf86173f	2026-12-21 10:01:59.987591	2026-12-21 10:01:59.987591	67a6b674-ab70-41bb-9624-5f498ff81cf1	notification
28007fcc-3b3d-46e3-a5d1-067b6a33c99b	2026-12-21 10:02:29.987661	2026-12-21 10:02:29.987661	d07dbc4b-cd41-4b43-9f14-955b02cbbdcb	notification
3d0d4491-56d5-4688-9ccf-a57369ee0494	2026-12-21 10:05:24.985193	2026-12-21 10:05:24.985193	6733fbdd-b60d-417b-a888-112048f1fd29	notification
fb4a81da-6925-4ff5-843c-56043d84e44f	2026-12-21 10:16:59.992595	2026-12-21 10:16:59.992595	534cda0a-0ef7-489c-97f0-7ac23d635f06	notification
2d2133ea-cd8e-4174-96b7-40c2cd173770	2026-12-21 12:41:15.012877	2026-12-21 12:41:15.012877	06f57066-3bd2-4d6b-89a0-5dfa33bdbcc0	notification
1148500c-6f38-427c-b9be-6bd1e2af119b	2026-12-21 12:41:30.005602	2026-12-21 12:41:30.005602	ddf68e73-7a37-477c-9ccf-8b0b9c16d871	notification
daedbb69-8a0f-4dba-94e2-e79d0723a542	2026-12-21 12:42:20.013789	2026-12-21 12:42:20.013789	664499ac-6cdc-4a09-ac62-ad04e7b27b92	notification
184dc1fa-08db-445b-ae62-b6909caa791c	2026-12-21 12:45:25.008922	2026-12-21 12:45:25.008922	75ea589f-9bfb-410e-bcba-5a881569201c	notification
55900289-1350-4fe2-a5a1-efb6ee070f5c	2026-12-21 13:01:40.013741	2026-12-21 13:01:40.013741	be23506f-f5ab-4904-88ab-f4ff3cbd6b8b	notification
4169518f-5fb6-465b-9e3c-04eb3d8e2a52	2026-12-21 13:26:25.007943	2026-12-21 13:26:25.007943	9cafecbc-5afe-486a-85bc-8c424912fd61	notification
61a1b16f-e0ab-4d99-8363-f087b50ecf05	2026-12-21 13:41:00.003973	2026-12-21 13:41:00.003973	0bfc575b-2893-4fda-b4c2-ee236864bf6e	notification
366e7c4f-da9b-4b9b-b87a-19e4d47f923b	2026-12-21 13:43:10.009618	2026-12-21 13:43:10.009618	15b1aaf8-be99-4b24-b499-623aca5843a7	notification
640d5a7f-01e3-4e39-b602-b1be3d4bb820	2026-12-21 13:54:30.014162	2026-12-21 13:54:30.014162	93ca6aa7-c4c2-4d11-844d-d4b4901745df	notification
f0e3d49e-9d12-4195-85a2-3c956118ef6f	2026-12-21 14:18:10.014776	2026-12-21 14:18:10.014776	ce5b96c4-d569-4370-982f-0c8702201f19	notification
5e0954a7-af2c-4e9b-b680-b8bdb79d6dd7	2026-12-21 14:19:30.004287	2026-12-21 14:19:30.004287	2aa67f57-ba6d-4282-ae64-a5ad1e455246	notification
81d3ca7d-f7aa-4fba-927c-15ab88f0cd3c	2026-12-21 14:21:55.008276	2026-12-21 14:21:55.008276	46172517-8d86-44b4-8962-947b526c2b2b	notification
4c83d4c2-97a7-44ff-9ef8-21c1e0dc10f1	2026-12-21 14:21:55.019715	2026-12-21 14:21:55.019715	65f17099-2a1c-4cd6-8285-d4a589ece90f	notification
3caa7939-7968-40d8-a385-70c374f26a5f	2026-12-21 14:51:55.00753	2026-12-21 14:51:55.00753	ca4b94f8-4f55-4932-b36b-1a081052bd39	notification
550550ac-f669-4f8a-b058-288bff88e567	2026-12-21 14:54:35.000041	2026-12-21 14:54:35.000041	45f94bf9-f90d-4ab9-b3d7-3fc98ad649c0	notification
aa61cc34-ef8e-4e12-b82c-2a932ab88d31	2026-12-21 14:55:24.999228	2026-12-21 14:55:24.999228	3f6dcec4-3ae6-417e-ab3c-04aa57e4b975	notification
53c37a52-2e4c-4e39-9e60-f67bb728df88	2026-12-21 14:55:34.998496	2026-12-21 14:55:34.998496	f6727fbe-6ab1-42b7-86a7-39943aae755b	notification
ebaefbc5-3d2a-4b16-bcd3-4d61ae1f57ae	2026-12-21 14:55:40.0041	2026-12-21 14:55:40.0041	21d00ca1-291e-4ff8-8fe5-965dba0fd3b1	notification
f3081457-13ee-4456-b0a1-34798d952bf7	2026-12-21 14:56:00.000197	2026-12-21 14:56:00.000197	e288f988-9ae1-41a6-9c80-43ba7140c24f	notification
1ace09b5-d684-4dfe-81c5-68708b56b759	2026-12-21 15:00:40.002291	2026-12-21 15:00:40.002291	2e8a205b-1a22-4c55-90f9-b83260b760fa	notification
581b5673-cbda-4ff4-95ca-d91bc2ba5ed0	2026-12-21 15:02:30.002131	2026-12-21 15:02:30.002131	79a321ff-2334-40ac-9a89-1449862ca05f	notification
75731497-0995-4c5c-9e25-cf1c0f7f16fb	2026-12-21 15:30:40.00671	2026-12-21 15:30:40.00671	dc1b6ecd-e2b9-425a-9cd8-9e7b3d63f8ed	notification
8ff3bb3e-1bcd-4ff3-bd28-56010b89bbfd	2026-12-21 15:41:24.998043	2026-12-21 15:41:24.998043	b5929008-e679-4641-aa5e-ff708f6e8046	notification
b70bbec4-b412-4bc4-b8ce-633419b11f2e	2026-12-21 15:41:34.994801	2026-12-21 15:41:34.994801	f46a9615-3a07-467c-8bab-2882899e8720	notification
02434cc8-9c7b-4ec2-8dfa-f79c31776c70	2026-12-21 15:42:05.002566	2026-12-21 15:42:05.002566	d8ca17f5-ea85-48f2-9f73-991e6db97a96	notification
c32e1c28-902c-4d01-a24b-19461510d9d8	2026-12-21 15:42:09.996084	2026-12-21 15:42:09.996084	b4f4ea48-6258-4016-bcb9-4b8bd5eec0d2	notification
391e25a0-d08d-4b9e-8c2f-e252932aef6f	2026-12-21 15:42:34.995118	2026-12-21 15:42:34.995118	644e0935-5dab-4246-aef5-eed4313bf05b	notification
9dbb3bb4-6557-4f2f-9ba1-335829225fd6	2026-12-21 15:49:14.993524	2026-12-21 15:49:14.993524	afa1e3d9-e98f-4478-94c6-3a1c55efc3d8	notification
ad54441a-9a51-4be8-9cfe-72e741841b3d	2026-12-21 15:49:54.996212	2026-12-21 15:49:54.996212	6a5034e5-8228-4168-9f53-f76da199c3c2	notification
08847902-e4f0-4603-8a0f-60a077b80593	2026-12-21 15:51:59.99825	2026-12-21 15:51:59.99825	24d66fd3-0b74-424d-9703-b08479b7ff59	notification
700c1412-899c-46a4-8d68-bc7bd8ed4b82	2026-12-21 15:53:34.990776	2026-12-21 15:53:34.990776	62276ef6-4cc3-4a4e-80c2-62fd5f6e59a9	notification
fb6c23b8-585c-4ef2-b2c4-3df61fbb0319	2026-12-21 15:54:24.995857	2026-12-21 15:54:24.995857	b702b811-1e26-48f3-81bc-c87b38f9b61b	notification
08f41b66-974a-4ff2-9027-5b795f8bbf0d	2026-12-21 15:54:34.989903	2026-12-21 15:54:34.989903	f7d11985-4fe7-477f-9a32-6ca38346e380	notification
f1243265-a11f-4757-af41-70f13e2cf2b1	2026-12-21 15:54:39.991539	2026-12-21 15:54:39.991539	8a491e90-13e5-4f00-9fd2-434b7388c4ef	notification
90c51185-a89e-4244-8326-2e225628e83b	2026-12-21 15:54:59.993419	2026-12-21 15:54:59.993419	1e348644-13e4-4b0c-99d8-4a844197bb89	notification
65f21656-86c7-4127-99f9-a671820dc293	2026-12-21 15:55:14.996184	2026-12-21 15:55:14.996184	a9959a39-7744-4057-8990-98b2cd867f05	notification
db93ee85-7b6f-472a-8940-9a81f573368d	2026-12-21 15:55:15.004987	2026-12-21 15:55:15.004987	ae0658dd-f840-444d-bd31-e868c8d50b1d	notification
9c0ad6c2-950b-424e-9e72-8e6ae6b283b4	2026-12-21 16:13:59.993149	2026-12-21 16:13:59.993149	8b80961c-8f8e-467a-b634-d884d17b56fc	notification
5c9c6d8e-ca82-4b6c-9ab9-62941e58d47e	2026-12-21 16:15:14.994785	2026-12-21 16:15:14.994785	67c594b2-4806-4ca7-9e2f-80e24a0e2d84	notification
3bb1340a-e87f-4a32-a782-3d710aa0c41c	2026-12-21 16:16:04.992057	2026-12-21 16:16:04.992057	bd6bcd56-6539-4734-8f13-2c793b6944a2	notification
4c38592a-3abe-470b-ad51-7198716e6ed4	2026-12-21 16:16:14.990834	2026-12-21 16:16:14.990834	6519bdf8-1d09-4305-993a-df29b22c27a2	notification
8ff446d1-da75-496a-b1ed-aa94454f9f88	2026-12-21 16:18:49.98735	2026-12-21 16:18:49.98735	d0813065-6195-4974-917a-46275d0e653a	notification
cd124b0d-15a5-490a-96d0-39facee472cd	2026-12-21 16:19:04.995602	2026-12-21 16:19:04.995602	8ee04043-39a5-4434-9f4c-4f5916b8c700	notification
e713b8e3-4501-4a8d-afb6-b9d1ef44f657	2026-12-21 16:21:19.990498	2026-12-21 16:21:19.990498	863816a6-2de2-4701-b57a-811bba25e962	notification
276b1f1b-50d7-4e0c-af78-51dea048121f	2026-12-21 16:35:19.988933	2026-12-21 16:35:19.988933	985c6f78-8e95-49b3-b226-07c295b0202b	notification
b061db69-e785-46fa-bc43-e633a76197e4	2026-12-21 16:35:29.990772	2026-12-21 16:35:29.990772	df38b30c-64f1-43e4-b38f-429af65065a1	notification
754c1c80-a2a0-47ce-88d3-bf4adbfa848b	2026-12-21 16:36:04.990029	2026-12-21 16:36:04.990029	9a063f58-f03e-48ba-b56f-92d11755db49	notification
c655e642-4ac0-4c39-ac35-84936817c4be	2026-12-21 16:36:05.006634	2026-12-21 16:36:05.006634	5d5c27c0-49b2-44b3-9e5e-b11f5dcac918	notification
b33a2c00-c30e-4d51-b51b-bc918378e190	2026-12-21 16:56:49.989662	2026-12-21 16:56:49.989662	865beafd-92ef-4137-8dab-b847d6ae3f4a	notification
4fdb1771-37aa-424f-a0eb-76bd32d24a71	2026-12-21 16:56:59.987588	2026-12-21 16:56:59.987588	b747b898-a9a8-48c6-a300-9bb463321e58	notification
3bf35550-1afb-41f6-aabc-fd4561df43b4	2026-12-21 16:57:04.982948	2026-12-21 16:57:04.982948	0f1d2fb8-e8da-4187-855b-d94c9bc38f41	notification
4191fcfb-f942-400b-8271-60ec3a89ecd4	2026-12-21 16:57:09.986172	2026-12-21 16:57:09.986172	2507d3b1-0bf1-4518-9f41-93f5065299f5	notification
a408cf1a-d1d1-457b-80b8-570ac976fe46	2026-12-21 16:58:04.990663	2026-12-21 16:58:04.990663	b168c51e-d71e-4977-9fd1-344aa4c4e0c2	notification
421c58a4-ef64-4158-aea4-55f488166957	2026-12-21 17:07:25.009176	2026-12-21 17:07:25.009176	2b7cba28-b972-4bb2-8427-0aea0040952f	notification
470581b2-03e9-4076-b067-d70a6e441acb	2026-12-21 17:21:59.983225	2026-12-21 17:21:59.983225	40d92e63-9545-4623-b437-8247ba12e9ad	notification
14d86323-7786-4949-b13a-7386f6922be9	2026-12-21 17:22:09.984393	2026-12-21 17:22:09.984393	0c553b85-01f5-469b-9ade-a3e5ef029372	notification
bf36b6cf-16e0-4cc0-a20c-a459fc890ca1	2026-12-21 17:22:19.983428	2026-12-21 17:22:19.983428	39a3683d-6869-4d02-aea9-ec199b054c8b	notification
908b83be-9a45-4a41-832e-ad9054531d54	2026-12-21 17:26:44.982873	2026-12-21 17:26:44.982873	80fdd08a-6f6d-41c6-80c6-465f228481ad	notification
209f0eaf-bcdc-4841-9dde-d012a5a5a96c	2026-12-22 09:37:50.015016	2026-12-22 09:37:50.015016	00dc366b-a090-4288-9005-0e0eae1639b7	notification
\.


--
-- Data for Name: media; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.media (id, "createdAt", "updatedAt", "uploadedById", "storageKey", visibility, "mediaType", "mimeType", "retiredAt", "sizeBytes", "isAttached") FROM stdin;
48e7cf1b-3d3d-4b18-9189-76202fe7667b	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	afd3a346-b88b-4e09-936c-53b8be416978	seed/shops/shop-0.jpg	public	IMAGE	image/jpeg	\N	1024	t
f6e130f5-a81c-47c3-ba67-512fa88d457a	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	2799ec6a-9fd8-4533-9cac-681630bc215a	seed/shops/shop-1.jpg	public	IMAGE	image/jpeg	\N	1024	t
e9e6c96c-5f32-41f9-8111-d933bae37db1	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	4a38f7c7-39ab-466a-a110-37806fbd5a35	seed/shops/shop-2.jpg	public	IMAGE	image/jpeg	\N	1024	t
54b2573e-0502-424b-82ea-b35446b942e3	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	afd3a346-b88b-4e09-936c-53b8be416978	seed/products/photo-1434389677669-e08b4cac3105-0.jpg	public	IMAGE	image/jpeg	\N	166925	t
cae78cd0-a376-4e1c-b4aa-b6bf8b39e717	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	afd3a346-b88b-4e09-936c-53b8be416978	seed/products/photo-1434389677669-e08b4cac3105-back.jpg	public	IMAGE	image/jpeg	\N	449254	t
7bcc8cfc-b7b9-467a-beaa-f427da08abc9	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	afd3a346-b88b-4e09-936c-53b8be416978	seed/products/photo-1434389677669-e08b4cac3105-label.jpg	public	IMAGE	image/jpeg	\N	435152	t
a1945f86-594e-4f0b-bfaf-f6cbd9a4f765	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	afd3a346-b88b-4e09-936c-53b8be416978	seed/products/photo-1542272604-787c3835535d-1.jpg	public	IMAGE	image/jpeg	\N	56365	t
82fe8127-5f51-4cc1-a7ce-ce2e06da9cab	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	afd3a346-b88b-4e09-936c-53b8be416978	seed/products/photo-1542272604-787c3835535d-back.jpg	public	IMAGE	image/jpeg	\N	460304	t
c02ee95c-f192-45a2-af28-9f6e0006c401	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	afd3a346-b88b-4e09-936c-53b8be416978	seed/products/photo-1542272604-787c3835535d-label.jpg	public	IMAGE	image/jpeg	\N	642919	t
5392aa71-18c5-45e1-9513-1ff493703d16	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	afd3a346-b88b-4e09-936c-53b8be416978	seed/products/photo-1760097679488-f808c6aca11d-2.jpg	public	IMAGE	image/jpeg	\N	97456	t
da8711c0-321b-4010-9d9b-c979be510a6c	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	afd3a346-b88b-4e09-936c-53b8be416978	seed/products/photo-1760097679488-f808c6aca11d-back.jpg	public	IMAGE	image/jpeg	\N	446432	t
5d2113e4-3dfb-4f30-b459-9ff6029afe6c	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	afd3a346-b88b-4e09-936c-53b8be416978	seed/products/photo-1760097679488-f808c6aca11d-label.jpg	public	IMAGE	image/jpeg	\N	509886	t
096718f9-5f45-4baa-b5de-d56cc2b1edac	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	afd3a346-b88b-4e09-936c-53b8be416978	seed/products/photo-1551028719-00167b16eac5-3.jpg	public	IMAGE	image/jpeg	\N	163062	t
d26d9174-dffc-44b2-b6bd-055db746979b	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	afd3a346-b88b-4e09-936c-53b8be416978	seed/products/photo-1551028719-00167b16eac5-back.jpg	public	IMAGE	image/jpeg	\N	414532	t
9c4fce87-6952-4d72-8ec1-46f6eebc1a06	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	afd3a346-b88b-4e09-936c-53b8be416978	seed/products/photo-1551028719-00167b16eac5-label.jpg	public	IMAGE	image/jpeg	\N	384672	t
a19f442a-6a3b-4534-9eec-6cf1b372aa21	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	afd3a346-b88b-4e09-936c-53b8be416978	seed/products/photo-1549298916-b41d501d3772-4.jpg	public	IMAGE	image/jpeg	\N	109818	t
f69c0951-f53b-45af-82e8-6a1d0806213c	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	afd3a346-b88b-4e09-936c-53b8be416978	seed/products/photo-1549298916-b41d501d3772-back.jpg	public	IMAGE	image/jpeg	\N	148354	t
6563f799-46fa-4528-8c0f-e709ce88f8e9	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	afd3a346-b88b-4e09-936c-53b8be416978	seed/products/photo-1549298916-b41d501d3772-label.jpg	public	IMAGE	image/jpeg	\N	307895	t
cf083803-e670-4643-89fc-8cfa712b2827	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	afd3a346-b88b-4e09-936c-53b8be416978	seed/products/photo-1553062407-98eeb64c6a62-5.jpg	public	IMAGE	image/jpeg	\N	71738	t
03853eb6-94d2-4e65-8c20-b2d2bb3054b4	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	afd3a346-b88b-4e09-936c-53b8be416978	seed/products/photo-1553062407-98eeb64c6a62-back.jpg	public	IMAGE	image/jpeg	\N	267286	t
c18d3c07-1eca-4689-b9c2-95c011434ec1	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	afd3a346-b88b-4e09-936c-53b8be416978	seed/products/photo-1553062407-98eeb64c6a62-label.jpg	public	IMAGE	image/jpeg	\N	324347	t
2f8193eb-0d38-475b-ba0e-78b6842d829e	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	2799ec6a-9fd8-4533-9cac-681630bc215a	seed/products/photo-1434389677669-e08b4cac3105-6.jpg	public	IMAGE	image/jpeg	\N	166925	t
108cf19f-0846-4725-a49d-b97a52022f14	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	2799ec6a-9fd8-4533-9cac-681630bc215a	seed/products/photo-1542272604-787c3835535d-7.jpg	public	IMAGE	image/jpeg	\N	56365	t
5bb601fe-ca62-4a47-b8e3-0c1732b87705	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	2799ec6a-9fd8-4533-9cac-681630bc215a	seed/products/photo-1760097679488-f808c6aca11d-8.jpg	public	IMAGE	image/jpeg	\N	97456	t
cbafd5a2-ae0f-44b0-9894-9a822dbc9134	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	2799ec6a-9fd8-4533-9cac-681630bc215a	seed/products/photo-1551028719-00167b16eac5-9.jpg	public	IMAGE	image/jpeg	\N	163062	t
1ed687e7-f908-4e9f-ac0b-74b65a370326	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	2799ec6a-9fd8-4533-9cac-681630bc215a	seed/products/photo-1549298916-b41d501d3772-10.jpg	public	IMAGE	image/jpeg	\N	109818	t
b88f9af8-9eb2-4d42-bde1-63fae6a113fc	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	2799ec6a-9fd8-4533-9cac-681630bc215a	seed/products/photo-1553062407-98eeb64c6a62-11.jpg	public	IMAGE	image/jpeg	\N	71738	t
6ec6b9da-30ce-4805-aa54-80d7ded7bc14	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	4a38f7c7-39ab-466a-a110-37806fbd5a35	seed/products/photo-1434389677669-e08b4cac3105-12.jpg	public	IMAGE	image/jpeg	\N	166925	t
914cdc3c-157c-47f0-b93a-368e36094ea9	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	4a38f7c7-39ab-466a-a110-37806fbd5a35	seed/products/photo-1542272604-787c3835535d-13.jpg	public	IMAGE	image/jpeg	\N	56365	t
4b4f7378-1142-4782-ab70-4276ab9099d8	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	4a38f7c7-39ab-466a-a110-37806fbd5a35	seed/products/photo-1760097679488-f808c6aca11d-14.jpg	public	IMAGE	image/jpeg	\N	97456	t
a44bda8e-6b42-4bb3-8a1e-c1db26a61458	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	4a38f7c7-39ab-466a-a110-37806fbd5a35	seed/products/photo-1551028719-00167b16eac5-15.jpg	public	IMAGE	image/jpeg	\N	163062	t
b7f01246-fadf-44af-ad29-4dd7e912712e	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	4a38f7c7-39ab-466a-a110-37806fbd5a35	seed/products/photo-1549298916-b41d501d3772-16.jpg	public	IMAGE	image/jpeg	\N	109818	t
dc28c66e-086f-49d1-b515-322cbf45a842	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	4a38f7c7-39ab-466a-a110-37806fbd5a35	seed/products/photo-1553062407-98eeb64c6a62-17.jpg	public	IMAGE	image/jpeg	\N	71738	t
921a5918-7adb-43d5-92ba-eda84d3ec6c4	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	afd3a346-b88b-4e09-936c-53b8be416978	seed/products/photo-1434389677669-e08b4cac3105-18.jpg	public	IMAGE	image/jpeg	\N	166925	t
3daee066-a4de-496d-8923-926e7d7ff814	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	afd3a346-b88b-4e09-936c-53b8be416978	seed/products/photo-1542272604-787c3835535d-19.jpg	public	IMAGE	image/jpeg	\N	56365	t
cafff858-a980-4d72-aa85-d406fa4ee477	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	afd3a346-b88b-4e09-936c-53b8be416978	seed/products/photo-1760097679488-f808c6aca11d-20.jpg	public	IMAGE	image/jpeg	\N	97456	t
d0d7b54e-f7b5-4757-bad4-8f08c3229406	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	afd3a346-b88b-4e09-936c-53b8be416978	seed/products/photo-1551028719-00167b16eac5-21.jpg	public	IMAGE	image/jpeg	\N	163062	t
3e5cdcf2-e3ff-4d97-8dc7-1a8133f1a3be	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	afd3a346-b88b-4e09-936c-53b8be416978	seed/products/photo-1549298916-b41d501d3772-22.jpg	public	IMAGE	image/jpeg	\N	109818	t
ec79e7ac-3667-408e-bcdf-adc75eabf24d	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	afd3a346-b88b-4e09-936c-53b8be416978	seed/products/photo-1553062407-98eeb64c6a62-23.jpg	public	IMAGE	image/jpeg	\N	71738	t
a5b1b6d3-5879-4f43-ad9e-3999e0951b91	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	2799ec6a-9fd8-4533-9cac-681630bc215a	seed/products/photo-1434389677669-e08b4cac3105-24.jpg	public	IMAGE	image/jpeg	\N	166925	t
1874aba0-bed3-4eb1-b323-8f29f5705b08	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	2799ec6a-9fd8-4533-9cac-681630bc215a	seed/products/photo-1542272604-787c3835535d-25.jpg	public	IMAGE	image/jpeg	\N	56365	t
0681fdfc-1ff9-4ecf-bdbd-cd81ed1aa4ad	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	2799ec6a-9fd8-4533-9cac-681630bc215a	seed/products/photo-1760097679488-f808c6aca11d-26.jpg	public	IMAGE	image/jpeg	\N	97456	t
2c7a88e9-e97f-4742-84b3-f1d04f024a4e	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	2799ec6a-9fd8-4533-9cac-681630bc215a	seed/products/photo-1551028719-00167b16eac5-27.jpg	public	IMAGE	image/jpeg	\N	163062	t
5cc72d06-5a04-42ea-aa1b-429b623a6ee8	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	2799ec6a-9fd8-4533-9cac-681630bc215a	seed/products/photo-1549298916-b41d501d3772-28.jpg	public	IMAGE	image/jpeg	\N	109818	t
680e60d7-694a-485f-ade8-6a1846d7d751	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	2799ec6a-9fd8-4533-9cac-681630bc215a	seed/products/photo-1553062407-98eeb64c6a62-29.jpg	public	IMAGE	image/jpeg	\N	71738	t
17957268-d2d9-406a-81ac-ae7e828fb6a5	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	4a38f7c7-39ab-466a-a110-37806fbd5a35	seed/products/photo-1434389677669-e08b4cac3105-30.jpg	public	IMAGE	image/jpeg	\N	166925	t
ade2aba4-2e15-4438-8930-c0c1578f72eb	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	4a38f7c7-39ab-466a-a110-37806fbd5a35	seed/products/photo-1542272604-787c3835535d-31.jpg	public	IMAGE	image/jpeg	\N	56365	t
a1f62f8a-0db3-495e-bb50-7b91a85a7c73	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	4a38f7c7-39ab-466a-a110-37806fbd5a35	seed/products/photo-1760097679488-f808c6aca11d-32.jpg	public	IMAGE	image/jpeg	\N	97456	t
4302969a-29be-47dd-8836-d4fb1e87f914	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	4a38f7c7-39ab-466a-a110-37806fbd5a35	seed/products/photo-1551028719-00167b16eac5-33.jpg	public	IMAGE	image/jpeg	\N	163062	t
343da3e3-ffab-448e-8f21-f00669a1010b	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	4a38f7c7-39ab-466a-a110-37806fbd5a35	seed/products/photo-1549298916-b41d501d3772-34.jpg	public	IMAGE	image/jpeg	\N	109818	t
91d6153a-b3ac-4e40-8103-d61bc0a2172c	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	4a38f7c7-39ab-466a-a110-37806fbd5a35	seed/products/photo-1553062407-98eeb64c6a62-35.jpg	public	IMAGE	image/jpeg	\N	71738	t
ee8efd22-5503-43db-ab49-591d5d976a48	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	afd3a346-b88b-4e09-936c-53b8be416978	seed/products/photo-1434389677669-e08b4cac3105-order-0-pending.jpg	public	IMAGE	image/jpeg	\N	166925	t
5367f9d4-080f-4983-a050-9354806df027	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	afd3a346-b88b-4e09-936c-53b8be416978	seed/products/photo-1542272604-787c3835535d-order-1-preparing.jpg	public	IMAGE	image/jpeg	\N	56365	t
7570de75-1a20-4788-bf5c-77a2bc62d960	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	afd3a346-b88b-4e09-936c-53b8be416978	seed/products/photo-1760097679488-f808c6aca11d-order-2-shipping.jpg	public	IMAGE	image/jpeg	\N	97456	t
51ce9e10-f36e-476b-8f0a-b6fc2b3ed3c5	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	afd3a346-b88b-4e09-936c-53b8be416978	seed/products/photo-1551028719-00167b16eac5-order-3-delivered.jpg	public	IMAGE	image/jpeg	\N	163062	t
65eeff8c-0f1c-44a2-bc4e-5948a5720b7b	2026-12-21 13:54:24.013572	2026-12-21 13:54:25.395148	c387a9a1-1393-4dc4-8666-2c7929b84557	uploads/c387a9a1-1393-4dc4-8666-2c7929b84557/5c6bad4b-cdde-4308-b20c-80a9b185352b	private	IMAGE	image/png	\N	8548279	t
b14457c5-7acc-4b93-84e0-fce93e1644a0	2026-12-21 14:51:49.857995	2026-12-21 14:51:51.649451	c387a9a1-1393-4dc4-8666-2c7929b84557	uploads/c387a9a1-1393-4dc4-8666-2c7929b84557/bd5af9e3-fadd-4f10-9293-ae4081df8c16	private	IMAGE	image/png	\N	8548279	t
96e91f50-a113-4148-ba45-16c88e3106e8	2026-12-21 14:55:53.254576	2026-12-21 14:55:55.09318	c387a9a1-1393-4dc4-8666-2c7929b84557	uploads/c387a9a1-1393-4dc4-8666-2c7929b84557/ede2f929-987a-407c-816a-a9335929865c	private	IMAGE	image/png	\N	8548279	t
c9fab5b2-3915-4277-bf84-cffb94f9d12a	2026-12-21 15:49:09.130262	2026-12-21 15:49:10.732385	c387a9a1-1393-4dc4-8666-2c7929b84557	uploads/c387a9a1-1393-4dc4-8666-2c7929b84557/4406cda1-9f9f-4f7b-8507-6329a9369386	private	IMAGE	image/png	\N	8548279	t
76b81c8f-a2f4-417d-8fc0-d1ed50511349	2026-12-21 15:54:54.546931	2026-12-21 15:54:56.457467	c387a9a1-1393-4dc4-8666-2c7929b84557	uploads/c387a9a1-1393-4dc4-8666-2c7929b84557/3e7ef9a1-774b-49af-9dd4-672edbe7b0a3	private	IMAGE	image/png	\N	8548279	t
27976936-5bcf-4ee9-b1e3-0326534cdb03	2026-12-21 17:22:15.46012	2026-12-21 17:22:16.881065	c387a9a1-1393-4dc4-8666-2c7929b84557	uploads/c387a9a1-1393-4dc4-8666-2c7929b84557/923de1bd-c825-4a27-ab9b-b4ec13782fb7	private	IMAGE	image/png	\N	8548279	t
\.


--
-- Data for Name: migrations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.migrations (id, "timestamp", name) FROM stdin;
1	1796000000000	RenameUserAddressLine1796000000000
2	1796700000001	TrackDisputeReturnBooking1796700000001
3	1796700000002	RecordCodReceipts1796700000002
4	1796700000003	TrackCanceledDisputeReturnWaybill1796700000003
5	1796976000000	RecordRefundedCoins1796976000000
6	1796976000001	AllowNullDeliveryVerificationActor1796976000001
7	1796976000002	SplitDisputeCasesByItem1796976000002
8	1796976000003	AddCodReceiptEvidenceImage1796976000003
\.


--
-- Data for Name: moderations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.moderations (id, "createdAt", "updatedAt", "productId", version, reason) FROM stdin;
dbc81d9f-1e64-4e97-bdcf-ddb9cac9feb7	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b970aade-df56-45f3-bcd5-7721c4ab90f0	1	\N
55cd1d75-1d21-4910-b9a3-dd1f10db6231	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	a0e9ad74-2642-4a7d-b971-d37277e43cae	1	\N
efe4fba5-8ace-42e4-9bf5-d24ea14d912c	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	41c8c280-2c0c-4e78-8c7c-313653556234	1	\N
5ab1eed0-7394-4160-be79-acbbf9f38064	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	518aa658-cd36-422a-bc4b-0e987fd89679	1	\N
2e66e28b-c12b-43d3-9ddb-48606fcd7759	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	339f3c54-e409-4950-9ce6-6fcdc4422b01	1	\N
b148815f-a0f0-4459-b2cf-1b378e008b14	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	16450d4e-a143-4342-bfc6-d1124145a630	1	\N
fac74123-23e0-49eb-ad5d-0e8995898ec1	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	7a69468c-ff3e-46d6-8b8e-7ff3be36fc46	1	\N
7158579a-0ea0-43f3-b525-beb370c349c8	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	072f4f94-20ed-466c-8e1c-a0467c0bcd89	1	\N
54a144df-91ca-4186-9d73-fa7fb728369e	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	78a569aa-d458-41f9-b188-628877c6ba1a	1	\N
d5a20dbd-85a4-4872-8a40-e1254d4124ff	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	ed416128-f7ed-426f-9965-9e976c284c59	1	\N
8b2b63c7-c895-4934-bd7a-2e46f67e79a8	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	efc9420c-9993-4a63-b6bc-af2703553457	1	\N
fcda1b53-6974-4985-8b22-2b788a376ba7	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	a2e6daaf-b364-496b-b673-f72e40d621ba	1	\N
dfd646e3-a126-4b6b-a81d-1e0af6459ae3	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	4171b8e9-14a8-44ea-80e8-82bae3f1b2a6	1	\N
42b26413-e344-427b-96f9-a5bde24d2b7f	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	e9756ec0-3ee2-4e8e-99f2-f347cd838aa8	1	\N
28f48f77-b1c9-4eb7-9bc6-3999294331c7	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	a0e9ca59-a226-48f5-9bfe-02d520807dce	1	\N
ea297f24-6a4d-4565-8dee-c5981d902cec	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b21dc310-aa5c-41f3-a7fc-b2a1dfc6cd01	1	\N
6b7e03b0-aae3-40bb-9190-8abe9620fc08	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	634fd810-6210-415e-a417-3b594556d521	1	\N
b89ceb14-1a11-4db1-8e03-c8aabcf80ccf	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	4cf2ca75-9d4e-4cd3-ba0a-60aab8175b89	1	\N
dae7a078-ff41-4a53-a71d-ac4c2feca655	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	68d17570-5a27-42b6-a54d-c58e32d73c88	1	\N
65878762-acba-46a1-8892-c8fb7aff0976	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	bf196224-50e4-499f-bc84-56aacd39815b	1	\N
5741f14e-2804-4085-b41a-63cadc689efd	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	e3c8cb27-8b9e-4f78-909a-16456ca49d33	1	\N
a3a98608-c595-459c-b360-cad29829de0c	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	07426857-82ad-4d4f-86f0-d9a8f07f5bb2	1	\N
36039101-2384-4306-9979-fb192f2862f2	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	fa5c35fd-2732-4669-8983-bdc0f9177948	1	\N
7edae8ce-9858-4f3f-bd85-295a80fa79d3	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	461f3ba0-032e-4751-9370-645753e37700	1	\N
92941248-81bf-4b47-9c97-8a7e3a8fef0a	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	2f2d66b3-8d9f-4e79-874f-224c524f5fa1	1	\N
bf606440-6464-4e36-9968-013f5d0d2d07	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	5c447070-fe49-4f3a-9312-f871e25c5cd4	1	\N
728c8cc4-6bcd-451e-9c66-a6ff12fade3c	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	e5bfaa8a-eb3c-48df-9878-d9e83a6d2edf	1	\N
065fbf67-6952-4b1a-85fc-5328e7047ad5	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	280fdab5-dff5-4c1b-96b0-54f2e8e3583c	1	\N
6964ccfd-690d-498b-a38d-b1707a9d4b51	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	ed5b1ba8-b556-4001-a512-b4ecb8f81f9d	1	\N
6fffda95-493b-4722-bafd-86bff71682ff	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	9c031ea4-f6d4-4c3b-8a30-65e930071d8a	1	\N
0335a4bb-07cb-41c9-b1d3-95c404ddc7f2	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	1bc56ea2-f7cf-4a2b-ab34-44424dbf35f4	1	\N
7d5e94b9-80ff-47d2-bda6-c52aceddc9d5	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	5f786e61-1720-4798-a858-cce1537eb059	1	Demo suspension: listing requires review.
c1307ecb-6c6d-4e8d-9d5d-5c01ff0b43c5	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	85193909-0050-4183-bacf-85e3fc358b12	1	\N
aee7d80c-a7cc-4f4d-a2c5-49acbdec35be	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	430ca778-9889-4fee-b1e6-4d2a3f8219d4	1	\N
b708bcd5-01af-437d-937e-7c5839062e18	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	5e0af6da-5579-40fa-9ec4-a9a1e95d33b4	1	\N
3e8419c9-5efb-48ed-b727-fccd0b825351	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	f5e6d9d5-6ee1-4843-bf1d-7d7d4926e1f6	1	\N
51e8ae15-72cf-4304-bd5f-4e9beaae063f	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	42d91bbe-2875-46fa-b800-eff9b3d8ba5d	1	\N
e491499a-1f10-42e8-be86-027a73c0c9c3	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b4e54d3f-e07f-47b7-b89f-b3f619a27046	1	\N
4ae0c5dd-a5ee-4d5d-9b93-dc4b6b55f972	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	27f35b5c-9b44-4375-826b-7b4612d50652	1	\N
0129e452-0fe7-4cce-bace-f4c90ff6a30c	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	460d719f-ed69-440b-a9cb-24a26c6f1083	1	\N
646f388e-1a2d-444e-a80e-49432e1a3c26	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	d5fe59d8-797c-4661-b5c2-ddaf1f37fc3d	1	\N
f5249422-1626-42d3-b361-ae8a4b888d35	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	87028cf6-0ea2-4e46-b722-8390abfb9c14	1	\N
69a2b5be-b7de-450d-b219-95fba958c31c	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	52dcfa3f-7572-42f7-9997-e7edb645fee8	1	\N
6e707c41-87c4-404d-9097-6e9198dea582	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	9e715d60-5ce4-4499-97b0-4e1181d000e4	1	\N
8cc16b62-baad-4556-ac41-f67c7a54b675	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	faa33348-0ad3-4c57-91b1-9a0c0fb69cce	1	\N
f559a450-af42-42ff-9fd7-a9af2accfb7d	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b0b2fe87-33da-4b93-8cd0-e235af7141a6	1	\N
b5603799-4050-4dea-ac87-2ef9d972c735	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	56454631-34a2-4ba4-aa42-adc9d088330a	1	\N
2fe7d328-89ae-4331-8c5a-6227f05a7eda	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	9d35c7ee-ef5e-46c5-aa4a-a2625978462d	1	\N
dcf9abc5-de7a-4617-bfb2-695c57aeb56e	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	55754b5c-b99c-4c1b-bacb-994ceb4ef296	1	\N
ac6328c8-c135-4784-8bb5-86b20f654669	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	e8d9008e-3430-44ee-a3d7-f2457d3599b9	1	\N
f2fd9a71-81c1-42f6-972a-3f79e7b7990e	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	15088c70-041c-407e-8db6-ffb69fe9b440	1	\N
f1dd74d5-fc5c-46d5-9440-8381be5909d4	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	157c7065-4d74-4039-a160-f4056212a10a	1	\N
c7f15f9f-eb8f-4bbd-8526-c985d0c4da44	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	94d6bd1a-f9cb-4c7a-b989-3397fb8e4d7f	1	\N
992d9431-a402-44cc-97d5-691a2c94c363	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	9fbfa48f-e5fd-4dd5-b7f6-f9d09bca80f7	1	\N
0d6a58cf-1426-4756-a11a-35c9f11ac261	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	9d825b3f-7efe-4ae5-988b-0d8921a7d212	1	\N
1ee47d37-1da9-49a3-9d67-43e9dc265982	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	ad8ccc2e-bfee-4bf2-b22f-ec805da2d200	1	\N
63f9bf09-00c4-4ced-a5dc-3b7b78ea61e5	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	dd893801-d8e8-4046-a704-2b7dc857494e	1	\N
1edcacd5-c2e7-4244-a819-e52ac9533582	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b9bf9fee-a1d3-42ac-abb9-3c68183a7703	1	\N
9069182b-9e53-46c5-9638-fd7676a22056	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	06fdc6c7-75cc-4273-b286-472e5a3e7dc2	1	\N
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.notifications (id, "createdAt", "updatedAt", recipient_id, type, title, body, entity_type, entity_id, is_read) FROM stdin;
fa1482f0-d098-4d27-884a-67a4c665fd09	2026-12-21 09:36:54.994904	2026-12-21 09:36:54.994904	afd3a346-b88b-4e09-936c-53b8be416978	chat_message.created	New message	You have a new message in your Buyer–Shop conversation. Open the chat to read it.	chat_conversation	5186cb9d-1bb4-4c8e-86a9-307a40542a49	f
92bae880-6f07-4169-b32a-189880921c92	2026-12-21 09:36:55.008991	2026-12-21 09:36:55.008991	2799ec6a-9fd8-4533-9cac-681630bc215a	chat_message.created	New message	You have a new message in your Buyer–Shop conversation. Open the chat to read it.	chat_conversation	10369a5e-f9be-494f-8067-0911f643f04d	f
adf25b96-17a9-4f5e-a26e-570ceebcdbc0	2026-12-21 09:36:55.013014	2026-12-21 09:36:55.013014	4a38f7c7-39ab-466a-a110-37806fbd5a35	chat_message.created	New message	You have a new message in your Buyer–Shop conversation. Open the chat to read it.	chat_conversation	990661b6-2cf6-48d4-971f-df0fc8f91ba8	f
c3d69881-fcc2-4baf-be0d-cdb12349471a	2026-12-21 09:42:14.992475	2026-12-21 09:42:14.992475	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	seller_order	c86f5e37-bfdd-4abb-8573-675345240b09	f
42e1785c-9e2d-4940-adf5-69e62783ca12	2026-12-21 09:42:14.992475	2026-12-21 09:42:14.992475	afd3a346-b88b-4e09-936c-53b8be416978	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	seller_order	c86f5e37-bfdd-4abb-8573-675345240b09	f
b7c2fe44-184a-481e-b54a-b1ac73e6f54c	2026-12-21 09:42:24.989428	2026-12-21 09:42:24.989428	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	c86f5e37-bfdd-4abb-8573-675345240b09	f
4147ffb0-fcec-4df4-a0a7-429cde91a437	2026-12-21 09:42:24.989428	2026-12-21 09:42:24.989428	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	c86f5e37-bfdd-4abb-8573-675345240b09	f
4bc73ee3-33b3-4425-8ce4-fab39ea6a41f	2026-12-21 09:47:29.992422	2026-12-21 09:47:29.992422	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	8204ad24-9f8e-472c-80b4-6d9a6a94d7e8	f
490e0bcd-6b02-45e0-be5d-246d50a2ff50	2026-12-21 09:47:29.992422	2026-12-21 09:47:29.992422	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	8204ad24-9f8e-472c-80b4-6d9a6a94d7e8	f
9f39c7b0-e3cb-462c-8bfd-c0b294223ea1	2026-12-21 09:47:54.990366	2026-12-21 09:47:54.990366	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	eec9d25e-e4ba-4bd4-b0e2-edce70c5c3ca	f
f478d76d-0992-4fca-8638-b8b6f56271c5	2026-12-21 09:47:54.990366	2026-12-21 09:47:54.990366	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	eec9d25e-e4ba-4bd4-b0e2-edce70c5c3ca	f
a3838ed8-4814-4b9f-a227-9e0ecc40f093	2026-12-21 10:01:59.987591	2026-12-21 10:01:59.987591	2799ec6a-9fd8-4533-9cac-681630bc215a	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	seller_order	cf30b34e-83b3-4175-b11c-da09ea13af6b	f
30ec486b-dbc5-4c39-9527-184836cb4104	2026-12-21 10:02:29.987661	2026-12-21 10:02:29.987661	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	seller_order	605b5546-be05-4df9-b094-29950e19bc38	f
34a6e1f6-e469-4550-8c0f-4c82905c9115	2026-12-21 10:02:29.987661	2026-12-21 10:02:29.987661	afd3a346-b88b-4e09-936c-53b8be416978	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	seller_order	605b5546-be05-4df9-b094-29950e19bc38	f
10ab46ec-fbc0-4d72-9934-e2e44b876bea	2026-12-21 10:05:24.985193	2026-12-21 10:05:24.985193	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	605b5546-be05-4df9-b094-29950e19bc38	f
05c5bfac-adf8-40f9-91c4-d9e09b40ceb7	2026-12-21 10:05:24.985193	2026-12-21 10:05:24.985193	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	605b5546-be05-4df9-b094-29950e19bc38	f
2b42c695-ec4c-471b-a4f7-8be33733d1ad	2026-12-21 10:16:59.992595	2026-12-21 10:16:59.992595	2799ec6a-9fd8-4533-9cac-681630bc215a	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	cf30b34e-83b3-4175-b11c-da09ea13af6b	f
10f1e610-373e-45ef-baf5-da88b5cbbd09	2026-12-21 12:41:15.012877	2026-12-21 12:41:15.012877	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	seller_order	6d450e19-6c9e-418a-bb8e-c212135ae223	f
0b31fbe1-ad02-4a19-a179-eeff4c5881c1	2026-12-21 12:41:15.012877	2026-12-21 12:41:15.012877	afd3a346-b88b-4e09-936c-53b8be416978	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	seller_order	6d450e19-6c9e-418a-bb8e-c212135ae223	f
ed29acff-aab6-475f-a06e-5ab3e452454d	2026-12-21 12:41:30.005602	2026-12-21 12:41:30.005602	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	6d450e19-6c9e-418a-bb8e-c212135ae223	f
5fc2c3d5-f672-4803-a76b-ed62caf7b0f6	2026-12-21 12:41:30.005602	2026-12-21 12:41:30.005602	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	6d450e19-6c9e-418a-bb8e-c212135ae223	f
21ab7d69-ad00-4439-b172-b2a922295e24	2026-12-21 12:42:20.013789	2026-12-21 12:42:20.013789	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	6d450e19-6c9e-418a-bb8e-c212135ae223	f
f92d1c7e-2081-4451-ad91-56180b8cadd0	2026-12-21 12:42:20.013789	2026-12-21 12:42:20.013789	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	6d450e19-6c9e-418a-bb8e-c212135ae223	f
b1ee477a-4b4b-4a5f-9094-8539dbaa9e9f	2026-12-21 12:45:25.008922	2026-12-21 12:45:25.008922	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	6d450e19-6c9e-418a-bb8e-c212135ae223	f
fc0d3090-2f66-482f-84be-aa09fa2855dd	2026-12-21 12:45:25.008922	2026-12-21 12:45:25.008922	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	6d450e19-6c9e-418a-bb8e-c212135ae223	f
b5a7be23-a7fa-4bfd-b465-d3fa0ec577b0	2026-12-21 13:01:40.013741	2026-12-21 13:01:40.013741	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	seller_order	b19d50d5-089a-4f0f-acb1-16f4e5cecf14	f
c69c33f9-2faf-4ecf-858b-63a9c61a42ff	2026-12-21 13:01:40.013741	2026-12-21 13:01:40.013741	afd3a346-b88b-4e09-936c-53b8be416978	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	seller_order	b19d50d5-089a-4f0f-acb1-16f4e5cecf14	f
0dd98b15-27db-48e7-ba9c-2c936cf328a7	2026-12-21 13:26:25.007943	2026-12-21 13:26:25.007943	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	b19d50d5-089a-4f0f-acb1-16f4e5cecf14	f
408847b0-16d6-4c3e-8442-cda796d6955b	2026-12-21 13:26:25.007943	2026-12-21 13:26:25.007943	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	b19d50d5-089a-4f0f-acb1-16f4e5cecf14	f
32d3f573-36e7-48b9-b3a5-b82a46289157	2026-12-21 13:41:00.003973	2026-12-21 13:41:00.003973	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	b19d50d5-089a-4f0f-acb1-16f4e5cecf14	f
9d74a606-5567-464e-a6f0-24340875427a	2026-12-21 13:41:00.003973	2026-12-21 13:41:00.003973	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	b19d50d5-089a-4f0f-acb1-16f4e5cecf14	f
2e8418cb-259a-4b66-b1e5-2b209898de3d	2026-12-21 13:43:10.009618	2026-12-21 13:43:10.009618	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	b19d50d5-089a-4f0f-acb1-16f4e5cecf14	f
f158058a-fc3a-43a7-91d5-f9ed655687fb	2026-12-21 13:43:10.009618	2026-12-21 13:43:10.009618	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	b19d50d5-089a-4f0f-acb1-16f4e5cecf14	f
ca5b0519-66eb-488a-be9d-15da3f4d36bd	2026-12-21 13:54:30.014162	2026-12-21 13:54:30.014162	afd3a346-b88b-4e09-936c-53b8be416978	dispute.updated	Dispute update	An order dispute has an update. Open the order to view and respond.	seller_dispute	6d450e19-6c9e-418a-bb8e-c212135ae223	f
cd356b89-7959-4e74-ac08-c9ab85728029	2026-12-21 13:54:30.014162	2026-12-21 13:54:30.014162	cc5a7039-5f19-40c8-99fb-babaf61d1e67	dispute.updated	Dispute needs adjudication	A dispute case has an update requiring admin review.	dispute_case	805bd7fc-db09-4175-b78f-f075c6b956ab	f
6b464d2b-507f-4a4f-96da-dfa338cd6546	2026-12-21 14:18:10.014776	2026-12-21 14:18:10.014776	afd3a346-b88b-4e09-936c-53b8be416978	dispute.updated	Dispute update	An order dispute has an update. Open the order to view and respond.	seller_dispute	6d450e19-6c9e-418a-bb8e-c212135ae223	f
19b3a4b8-74bb-40b7-a7de-ff493a6b0ebf	2026-12-21 14:19:30.004287	2026-12-21 14:19:30.004287	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	6d450e19-6c9e-418a-bb8e-c212135ae223	f
1a77094f-6801-454d-a45b-aa3e3ffc54ad	2026-12-21 14:19:30.004287	2026-12-21 14:19:30.004287	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	6d450e19-6c9e-418a-bb8e-c212135ae223	f
7c6c0261-0b37-498a-ab94-2ef95be4f6e5	2026-12-21 14:21:55.008276	2026-12-21 14:21:55.008276	afd3a346-b88b-4e09-936c-53b8be416978	dispute.updated	Dispute update	An order dispute has an update. Open the order to view and respond.	seller_dispute	7b29c15f-b0f0-470c-a5d4-253cb2a79f8a	f
c40a741b-70f0-422d-a6b4-fcce4b0275ae	2026-12-21 14:21:55.019715	2026-12-21 14:21:55.019715	afd3a346-b88b-4e09-936c-53b8be416978	dispute.updated	Dispute update	An order dispute has an update. Open the order to view and respond.	seller_dispute	7b29c15f-b0f0-470c-a5d4-253cb2a79f8a	f
cd2ba2a5-70a3-4c90-b9b8-a8b45cb43b5b	2026-12-21 14:21:55.019715	2026-12-21 14:25:30.83607	c387a9a1-1393-4dc4-8666-2c7929b84557	dispute.updated	Dispute update	Your dispute case has an update. Open the order to view details and response deadlines.	order	7b29c15f-b0f0-470c-a5d4-253cb2a79f8a	t
c40400bf-3851-4ba1-ae42-aef0b1cf6fed	2026-12-21 14:51:55.00753	2026-12-21 14:51:55.00753	4a38f7c7-39ab-466a-a110-37806fbd5a35	dispute.updated	Dispute update	An order dispute has an update. Open the order to view and respond.	seller_dispute	c0470d4e-92e4-4857-bbf1-62451ad06c5e	f
b5e9140c-e7b3-406b-b617-618f3cf3fa19	2026-12-21 14:51:55.00753	2026-12-21 14:51:55.00753	cc5a7039-5f19-40c8-99fb-babaf61d1e67	dispute.updated	Dispute needs adjudication	A dispute case has an update requiring admin review.	dispute_case	8365101f-54bc-4d53-9727-ef17b89ad592	f
6c82ba75-563a-4b25-b813-abda058789b1	2026-12-21 14:54:35.000041	2026-12-21 14:54:35.000041	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	seller_order	acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee	f
43b97034-d457-469b-8584-3826bdd830b5	2026-12-21 14:54:35.000041	2026-12-21 14:54:35.000041	afd3a346-b88b-4e09-936c-53b8be416978	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	seller_order	acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee	f
98c3eb2b-84d1-4b0e-ad94-0363b126a5cc	2026-12-21 14:55:24.999228	2026-12-21 14:55:24.999228	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee	f
967a7318-d5d6-4871-bc9c-e44b9a26f3db	2026-12-21 14:55:24.999228	2026-12-21 14:55:24.999228	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee	f
302de1fc-b83a-43f5-bbf4-1003bb5959c7	2026-12-21 14:55:34.998496	2026-12-21 14:55:34.998496	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee	f
0ef1e482-52f2-4025-970f-b3b1322f442b	2026-12-21 13:01:40.013741	2026-12-21 15:22:18.759017	c387a9a1-1393-4dc4-8666-2c7929b84557	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	order	b19d50d5-089a-4f0f-acb1-16f4e5cecf14	t
3471f9b3-3e39-45d2-a135-9c0a85698e63	2026-12-21 14:55:34.998496	2026-12-21 14:55:34.998496	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee	f
863be615-5eca-44e0-8296-808adc295c9b	2026-12-21 14:55:40.0041	2026-12-21 14:55:40.0041	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee	f
aa510d6f-bb09-455d-abe4-f963ef322804	2026-12-21 14:55:40.0041	2026-12-21 14:55:40.0041	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee	f
0f35828c-5b9d-4948-9e12-127d80685468	2026-12-21 14:56:00.000197	2026-12-21 14:56:00.000197	afd3a346-b88b-4e09-936c-53b8be416978	dispute.updated	Dispute update	An order dispute has an update. Open the order to view and respond.	seller_dispute	acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee	f
fbfad528-933e-45b8-b692-2d570d77c284	2026-12-21 14:56:00.000197	2026-12-21 14:56:00.000197	cc5a7039-5f19-40c8-99fb-babaf61d1e67	dispute.updated	Dispute needs adjudication	A dispute case has an update requiring admin review.	dispute_case	39c7e0fe-496e-4460-b150-244b605a26c6	f
33b4d6d4-9b15-45fd-a76a-8aacb35c5307	2026-12-21 15:00:40.002291	2026-12-21 15:00:40.002291	afd3a346-b88b-4e09-936c-53b8be416978	dispute.updated	Dispute update	An order dispute has an update. Open the order to view and respond.	seller_dispute	acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee	f
b4f5f0b8-9666-428d-8864-0b6be0c84041	2026-12-21 15:02:30.002131	2026-12-21 15:02:30.002131	afd3a346-b88b-4e09-936c-53b8be416978	dispute.updated	Dispute update	An order dispute has an update. Open the order to view and respond.	seller_dispute	acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee	f
e6bf029f-cb9f-4bb2-bb46-1c546349e534	2026-12-21 09:42:14.992475	2026-12-21 15:22:18.759017	c387a9a1-1393-4dc4-8666-2c7929b84557	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	order	c86f5e37-bfdd-4abb-8573-675345240b09	t
a5fdd8c7-7a9b-436c-a099-702c8219bfa3	2026-12-21 09:42:24.989428	2026-12-21 15:22:18.759017	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	c86f5e37-bfdd-4abb-8573-675345240b09	t
44412e94-aa35-4b0f-a5ac-80d5c000d9e3	2026-12-21 09:47:29.992422	2026-12-21 15:22:18.759017	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	8204ad24-9f8e-472c-80b4-6d9a6a94d7e8	t
f940ad19-a2af-4249-ae99-8296dcaff681	2026-12-21 09:47:54.990366	2026-12-21 15:22:18.759017	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	eec9d25e-e4ba-4bd4-b0e2-edce70c5c3ca	t
3f9f21c1-9e0d-47bf-ae08-3d95d7a530a0	2026-12-21 10:01:59.987591	2026-12-21 15:22:18.759017	c387a9a1-1393-4dc4-8666-2c7929b84557	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	order	cf30b34e-83b3-4175-b11c-da09ea13af6b	t
ef5760e9-7097-4dea-b36f-1172acee58d3	2026-12-21 10:02:29.987661	2026-12-21 15:22:18.759017	c387a9a1-1393-4dc4-8666-2c7929b84557	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	order	605b5546-be05-4df9-b094-29950e19bc38	t
c9ba140a-cc2b-40c6-a860-c24ac0e42c4e	2026-12-21 10:05:24.985193	2026-12-21 15:22:18.759017	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	605b5546-be05-4df9-b094-29950e19bc38	t
945f4699-dcab-4ff3-a29c-080ddde42c37	2026-12-21 10:16:59.992595	2026-12-21 15:22:18.759017	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	cf30b34e-83b3-4175-b11c-da09ea13af6b	t
57ad5adc-19c9-44e6-b87e-fe9e5a08c5ba	2026-12-21 12:41:15.012877	2026-12-21 15:22:18.759017	c387a9a1-1393-4dc4-8666-2c7929b84557	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	order	6d450e19-6c9e-418a-bb8e-c212135ae223	t
a0ca4505-2e72-43a3-af3d-701697973adf	2026-12-21 12:41:30.005602	2026-12-21 15:22:18.759017	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	6d450e19-6c9e-418a-bb8e-c212135ae223	t
a44f051e-8d8b-4044-887c-c4139d82c3ca	2026-12-21 12:42:20.013789	2026-12-21 15:22:18.759017	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	6d450e19-6c9e-418a-bb8e-c212135ae223	t
02eb401a-3bbc-49e3-b79e-7d3501f89bcb	2026-12-21 12:45:25.008922	2026-12-21 15:22:18.759017	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	6d450e19-6c9e-418a-bb8e-c212135ae223	t
7d855fca-a4c6-4638-b8b3-56fc8b4ede44	2026-12-21 13:26:25.007943	2026-12-21 15:22:18.759017	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	b19d50d5-089a-4f0f-acb1-16f4e5cecf14	t
69babf8f-56e3-46e7-9f7b-9adcee733a63	2026-12-21 13:41:00.003973	2026-12-21 15:22:18.759017	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	b19d50d5-089a-4f0f-acb1-16f4e5cecf14	t
10be5a96-d19f-4dc3-b13f-c341c29861c9	2026-12-21 13:43:10.009618	2026-12-21 15:22:18.759017	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	b19d50d5-089a-4f0f-acb1-16f4e5cecf14	t
b1bd5fba-bdc4-4bbf-8e1e-2551b2a91d79	2026-12-21 13:54:30.014162	2026-12-21 15:22:18.759017	c387a9a1-1393-4dc4-8666-2c7929b84557	dispute.updated	Dispute update	Your dispute case has an update. Open the order to view details and response deadlines.	order	6d450e19-6c9e-418a-bb8e-c212135ae223	t
8415f8e0-9d56-453a-b42b-a2c8dd9772e1	2026-12-21 14:18:10.014776	2026-12-21 15:22:18.759017	c387a9a1-1393-4dc4-8666-2c7929b84557	dispute.updated	Dispute update	Your dispute case has an update. Open the order to view details and response deadlines.	order	6d450e19-6c9e-418a-bb8e-c212135ae223	t
c4b7d12f-5871-4a41-9013-443aa854275e	2026-12-21 14:19:30.004287	2026-12-21 15:22:18.759017	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	6d450e19-6c9e-418a-bb8e-c212135ae223	t
9c50d314-023a-46fd-b3f7-ae639065e788	2026-12-21 14:21:55.008276	2026-12-21 15:22:18.759017	c387a9a1-1393-4dc4-8666-2c7929b84557	dispute.updated	Dispute update	Your dispute case has an update. Open the order to view details and response deadlines.	order	7b29c15f-b0f0-470c-a5d4-253cb2a79f8a	t
e177f742-ffef-4db7-9a46-d5ce14dd4001	2026-12-21 14:51:55.00753	2026-12-21 15:22:18.759017	c387a9a1-1393-4dc4-8666-2c7929b84557	dispute.updated	Dispute update	Your dispute case has an update. Open the order to view details and response deadlines.	order	c0470d4e-92e4-4857-bbf1-62451ad06c5e	t
0d76f08f-3b0c-4403-ae0e-c39b1ae87e07	2026-12-21 14:54:35.000041	2026-12-21 15:22:18.759017	c387a9a1-1393-4dc4-8666-2c7929b84557	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	order	acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee	t
8b985b8f-7db6-4b44-a08e-a200f76b1869	2026-12-21 14:55:24.999228	2026-12-21 15:22:18.759017	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee	t
8dd4623a-8b46-48ff-88c7-9f779c7b1dc5	2026-12-21 14:55:34.998496	2026-12-21 15:22:18.759017	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee	t
bb7802be-343c-441c-a861-e1e64d91fbe7	2026-12-21 14:55:40.0041	2026-12-21 15:22:18.759017	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee	t
57c9a812-1167-4de8-9977-51c501151cdc	2026-12-21 14:56:00.000197	2026-12-21 15:22:18.759017	c387a9a1-1393-4dc4-8666-2c7929b84557	dispute.updated	Dispute update	Your dispute case has an update. Open the order to view details and response deadlines.	order	acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee	t
26f86044-7bff-4d5e-8fc5-1d8c71daf974	2026-12-21 15:00:40.002291	2026-12-21 15:22:18.759017	c387a9a1-1393-4dc4-8666-2c7929b84557	dispute.updated	Dispute update	Your dispute case has an update. Open the order to view details and response deadlines.	order	acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee	t
6085e108-9d31-4e0e-94eb-7d98e4523f96	2026-12-21 15:02:30.002131	2026-12-21 15:22:18.759017	c387a9a1-1393-4dc4-8666-2c7929b84557	dispute.updated	Dispute update	Your dispute case has an update. Open the order to view details and response deadlines.	order	acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee	t
fa6b6bb8-291d-43fc-b3f1-59e145bd80a6	2026-12-21 15:30:40.00671	2026-12-21 15:30:40.00671	afd3a346-b88b-4e09-936c-53b8be416978	dispute.updated	Dispute update	An order dispute has an update. Open the order to view and respond.	seller_dispute	e6d934b1-4a4d-470f-8528-27fc989b58fd	f
2ce44df6-d96d-44de-b411-864c7e0c3e03	2026-12-21 15:41:24.998043	2026-12-21 15:41:24.998043	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	seller_order	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	f
ee5cd441-ba22-41d3-8379-c4f071380e12	2026-12-21 15:41:24.998043	2026-12-21 15:41:24.998043	afd3a346-b88b-4e09-936c-53b8be416978	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	seller_order	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	f
baf5cafa-5966-49ce-b396-e0ae45b43847	2026-12-21 15:41:34.994801	2026-12-21 15:41:34.994801	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	f
e97e0f3f-6b24-4d06-94a7-08b9bac84ca2	2026-12-21 15:41:34.994801	2026-12-21 15:41:34.994801	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	f
a8277f05-0321-4026-9c92-54e5947a5ad1	2026-12-21 15:42:05.002566	2026-12-21 15:42:05.002566	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	f
d6ac67f4-33ac-4703-8413-cef2fb560ed3	2026-12-21 15:42:05.002566	2026-12-21 15:42:05.002566	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	f
0b13c6f2-7820-4bfe-8baf-675af4c023fd	2026-12-21 15:42:09.996084	2026-12-21 15:42:09.996084	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	f
c384247d-9ce1-47c1-8f17-20db473cd7ac	2026-12-21 15:42:09.996084	2026-12-21 15:42:09.996084	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	f
f2a1ed77-17e2-41c0-99e3-13b4e2936022	2026-12-21 15:42:34.995118	2026-12-21 15:42:34.995118	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	f
e80254e7-88ae-469d-ac6e-759f951417fa	2026-12-21 15:42:34.995118	2026-12-21 15:42:34.995118	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	f
5500fdb3-430f-4056-a467-a8ca3d9dd5be	2026-12-21 15:49:14.993524	2026-12-21 15:49:14.993524	afd3a346-b88b-4e09-936c-53b8be416978	dispute.updated	Dispute update	An order dispute has an update. Open the order to view and respond.	seller_dispute	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	f
79b1c3a8-ac56-41cd-8ba9-aaa7ed64459c	2026-12-21 15:49:14.993524	2026-12-21 15:49:14.993524	cc5a7039-5f19-40c8-99fb-babaf61d1e67	dispute.updated	Dispute needs adjudication	A dispute case has an update requiring admin review.	dispute_case	9a233e1d-4186-45c7-9e9d-7f1aaa74f4c7	f
d0ed7f77-a238-4ac1-bff2-4acf100eb889	2026-12-21 15:49:54.996212	2026-12-21 15:49:54.996212	afd3a346-b88b-4e09-936c-53b8be416978	dispute.updated	Dispute update	An order dispute has an update. Open the order to view and respond.	seller_dispute	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	f
ab98c4d0-d888-46e9-8373-af7be11f3de9	2026-12-21 15:51:59.99825	2026-12-21 15:51:59.99825	afd3a346-b88b-4e09-936c-53b8be416978	dispute.updated	Dispute update	An order dispute has an update. Open the order to view and respond.	seller_dispute	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	f
b2db76d6-b1aa-4bd4-9b86-684ee3ac6d21	2026-12-21 15:53:34.990776	2026-12-21 15:53:34.990776	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	seller_order	2d7c4963-ba82-4303-98eb-80a01c5f9af1	f
892d06ae-ec59-4e4f-9a19-09783a90ca44	2026-12-21 15:53:34.990776	2026-12-21 15:53:34.990776	afd3a346-b88b-4e09-936c-53b8be416978	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	seller_order	2d7c4963-ba82-4303-98eb-80a01c5f9af1	f
2aaa3da4-db70-477a-b88f-36c42663fbbd	2026-12-21 15:54:24.995857	2026-12-21 15:54:24.995857	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	2d7c4963-ba82-4303-98eb-80a01c5f9af1	f
e89663f0-855f-4119-9f4a-edc06898d609	2026-12-21 15:54:24.995857	2026-12-21 15:54:24.995857	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	2d7c4963-ba82-4303-98eb-80a01c5f9af1	f
9e480450-6b84-492a-8399-79d2712e0c13	2026-12-21 15:54:34.989903	2026-12-21 15:54:34.989903	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	2d7c4963-ba82-4303-98eb-80a01c5f9af1	f
8d49b641-d8e6-46ce-b46f-19dfd4839d91	2026-12-21 15:54:34.989903	2026-12-21 15:54:34.989903	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	2d7c4963-ba82-4303-98eb-80a01c5f9af1	f
79bd2c0f-e119-4388-90ba-621f79315d47	2026-12-21 15:54:39.991539	2026-12-21 15:54:39.991539	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	2d7c4963-ba82-4303-98eb-80a01c5f9af1	f
78d557b4-32e9-4e9b-8117-43c00319b6bf	2026-12-21 15:54:39.991539	2026-12-21 15:54:39.991539	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	2d7c4963-ba82-4303-98eb-80a01c5f9af1	f
1f826cd1-ff53-433c-b826-8eae1155874b	2026-12-21 15:54:59.993419	2026-12-21 15:54:59.993419	afd3a346-b88b-4e09-936c-53b8be416978	dispute.updated	Dispute update	An order dispute has an update. Open the order to view and respond.	seller_dispute	2d7c4963-ba82-4303-98eb-80a01c5f9af1	f
1a408174-2ed1-4519-8c5e-39a15f342cfd	2026-12-21 15:54:59.993419	2026-12-21 15:54:59.993419	cc5a7039-5f19-40c8-99fb-babaf61d1e67	dispute.updated	Dispute needs adjudication	A dispute case has an update requiring admin review.	dispute_case	4a5c5ea3-a2c1-4ce8-b14a-60a02fd21cc7	f
9f1494cd-7c61-470d-a586-6db28be45f81	2026-12-21 15:55:14.996184	2026-12-21 15:55:14.996184	afd3a346-b88b-4e09-936c-53b8be416978	dispute.updated	Dispute update	An order dispute has an update. Open the order to view and respond.	seller_dispute	2d7c4963-ba82-4303-98eb-80a01c5f9af1	f
626bec20-41c6-41a3-a5ec-eb2d5fdd0b99	2026-12-21 15:55:15.004987	2026-12-21 15:55:15.004987	afd3a346-b88b-4e09-936c-53b8be416978	dispute.updated	Dispute update	An order dispute has an update. Open the order to view and respond.	seller_dispute	2d7c4963-ba82-4303-98eb-80a01c5f9af1	f
19acebe9-677c-4f49-a8a3-577fadf63735	2026-12-21 16:13:59.993149	2026-12-21 16:13:59.993149	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	seller_order	0acaa616-7536-4b2d-9cf7-28ff33052791	f
21fa4b63-7d2f-417b-9644-57fcf73e6309	2026-12-21 16:13:59.993149	2026-12-21 16:13:59.993149	afd3a346-b88b-4e09-936c-53b8be416978	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	seller_order	0acaa616-7536-4b2d-9cf7-28ff33052791	f
70610637-23ce-4886-9f31-1c4c881b4c9e	2026-12-21 16:15:14.994785	2026-12-21 16:15:14.994785	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	0acaa616-7536-4b2d-9cf7-28ff33052791	f
6f81973c-2f04-43bd-8ef1-10ea4ed971fc	2026-12-21 16:15:14.994785	2026-12-21 16:15:14.994785	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	0acaa616-7536-4b2d-9cf7-28ff33052791	f
5b3591e0-38d1-48f8-bc59-a4cede999bde	2026-12-21 16:16:04.992057	2026-12-21 16:16:04.992057	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	seller_order	7f65c56f-4add-4391-8e0e-95d45fb8194c	f
8b287849-7c4f-4d0e-9860-e546a3b7bff6	2026-12-21 16:16:04.992057	2026-12-21 16:16:04.992057	afd3a346-b88b-4e09-936c-53b8be416978	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	seller_order	7f65c56f-4add-4391-8e0e-95d45fb8194c	f
d6d6b985-6140-4c52-9a26-031c9e4b6594	2026-12-21 16:16:14.990834	2026-12-21 16:16:14.990834	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	7f65c56f-4add-4391-8e0e-95d45fb8194c	f
d4fe61a7-323e-40f3-938c-e70a71c619e3	2026-12-21 16:16:14.990834	2026-12-21 16:16:14.990834	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	7f65c56f-4add-4391-8e0e-95d45fb8194c	f
fe599c74-3403-42aa-974a-1aa243be9b16	2026-12-21 16:18:49.98735	2026-12-21 16:18:49.98735	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	0acaa616-7536-4b2d-9cf7-28ff33052791	f
d587d9cb-f378-4827-a33c-8ddfb1a7755c	2026-12-21 16:18:49.98735	2026-12-21 16:18:49.98735	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	0acaa616-7536-4b2d-9cf7-28ff33052791	f
2b1ba76c-676c-4383-9e21-30730bca0eac	2026-12-21 16:19:04.995602	2026-12-21 16:19:04.995602	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	0acaa616-7536-4b2d-9cf7-28ff33052791	f
773ce29c-4c79-4ef8-a1f0-4aa6adb99b34	2026-12-21 16:19:04.995602	2026-12-21 16:19:04.995602	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	0acaa616-7536-4b2d-9cf7-28ff33052791	f
c5e40321-b5a5-4f2c-a5ee-d00318801c48	2026-12-21 16:21:19.990498	2026-12-21 16:21:19.990498	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	0acaa616-7536-4b2d-9cf7-28ff33052791	f
6347a7ad-44f2-436f-acc8-d0ad552f13d0	2026-12-21 16:21:19.990498	2026-12-21 16:21:19.990498	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	0acaa616-7536-4b2d-9cf7-28ff33052791	f
32c8b82f-6b9c-4996-a5bd-7359ca93f46c	2026-12-21 16:35:19.988933	2026-12-21 16:35:19.988933	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	seller_order	5f4bf97d-2621-4a71-a0a9-bbc328454ad5	f
c9d2b08e-fa15-41f9-bd0b-a62ccaf8141b	2026-12-21 16:35:19.988933	2026-12-21 16:35:19.988933	afd3a346-b88b-4e09-936c-53b8be416978	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	seller_order	5f4bf97d-2621-4a71-a0a9-bbc328454ad5	f
e0b89677-1eb6-40b3-a16c-f8bfdf2fc0ba	2026-12-21 16:35:29.990772	2026-12-21 16:35:29.990772	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	5f4bf97d-2621-4a71-a0a9-bbc328454ad5	f
b9fdf608-a61a-44be-9c97-77a24f186cb5	2026-12-21 16:35:29.990772	2026-12-21 16:35:29.990772	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	5f4bf97d-2621-4a71-a0a9-bbc328454ad5	f
b4ccc0b3-22d3-4829-aad0-b9749ae3a9ec	2026-12-21 16:36:04.990029	2026-12-21 16:36:04.990029	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	5f4bf97d-2621-4a71-a0a9-bbc328454ad5	f
d28d6f1b-0f72-43f8-8ce5-73046b3624a2	2026-12-21 16:36:04.990029	2026-12-21 16:36:04.990029	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	5f4bf97d-2621-4a71-a0a9-bbc328454ad5	f
eb05b6c5-3752-4f49-9d71-10abd4699818	2026-12-21 16:36:05.006634	2026-12-21 16:36:05.006634	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	5f4bf97d-2621-4a71-a0a9-bbc328454ad5	f
e8789f7f-0f9c-486a-ae10-f7b943909598	2026-12-21 16:36:05.006634	2026-12-21 16:36:05.006634	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	5f4bf97d-2621-4a71-a0a9-bbc328454ad5	f
3f74d408-8583-48b6-ba2b-94d72443c017	2026-12-21 16:56:49.989662	2026-12-21 16:56:49.989662	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	seller_order	76088b72-c5fc-4d8d-819d-a9b50a361b21	f
7c39c69a-039a-43eb-b6fc-c27b2314ef2f	2026-12-21 16:56:49.989662	2026-12-21 16:56:49.989662	afd3a346-b88b-4e09-936c-53b8be416978	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	seller_order	76088b72-c5fc-4d8d-819d-a9b50a361b21	f
66adc164-5874-438d-9d89-fa2db6609784	2026-12-21 16:56:59.987588	2026-12-21 16:56:59.987588	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	76088b72-c5fc-4d8d-819d-a9b50a361b21	f
915bfbf3-6aba-48f3-abf9-67f2b5eda402	2026-12-21 16:56:59.987588	2026-12-21 16:56:59.987588	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	76088b72-c5fc-4d8d-819d-a9b50a361b21	f
a7142cbd-a53b-41b2-a892-372369d688f1	2026-12-21 16:57:04.982948	2026-12-21 16:57:04.982948	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	76088b72-c5fc-4d8d-819d-a9b50a361b21	f
08c5c053-b5dc-454b-b766-36897a186947	2026-12-21 16:57:04.982948	2026-12-21 16:57:04.982948	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	76088b72-c5fc-4d8d-819d-a9b50a361b21	f
a69eae16-2f3d-483c-9780-3bc673c7bb40	2026-12-21 16:57:09.986172	2026-12-21 16:57:09.986172	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	76088b72-c5fc-4d8d-819d-a9b50a361b21	f
6a6a064a-5139-4330-b21e-370efc504063	2026-12-21 16:57:09.986172	2026-12-21 16:57:09.986172	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	76088b72-c5fc-4d8d-819d-a9b50a361b21	f
5c61554f-d791-4358-84ef-96377b27eac5	2026-12-21 16:58:04.990663	2026-12-21 16:58:04.990663	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	76088b72-c5fc-4d8d-819d-a9b50a361b21	f
8d33c3ca-66be-4c94-8a8a-32186458baf6	2026-12-21 16:58:04.990663	2026-12-21 16:58:04.990663	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	76088b72-c5fc-4d8d-819d-a9b50a361b21	f
c7a2883e-3ac3-4984-8221-0dca0684e486	2026-12-21 17:07:25.009176	2026-12-21 17:07:25.009176	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	76088b72-c5fc-4d8d-819d-a9b50a361b21	f
76784731-8b5a-496b-b135-50e3b0cc63d1	2026-12-21 17:07:25.009176	2026-12-21 17:07:25.009176	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	76088b72-c5fc-4d8d-819d-a9b50a361b21	f
4b881b8f-15e8-404a-a616-b10489828783	2026-12-21 17:21:59.983225	2026-12-21 17:21:59.983225	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	7f65c56f-4add-4391-8e0e-95d45fb8194c	f
085b0be3-e216-4f57-8922-21ffa17b7143	2026-12-21 17:21:59.983225	2026-12-21 17:21:59.983225	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	7f65c56f-4add-4391-8e0e-95d45fb8194c	f
257982c9-0953-43b3-a9a0-1d95d65ce9f6	2026-12-21 17:22:09.984393	2026-12-21 17:22:09.984393	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	7f65c56f-4add-4391-8e0e-95d45fb8194c	f
06735177-15ac-42e5-a1be-a0b89a123774	2026-12-21 17:22:09.984393	2026-12-21 17:22:09.984393	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	7f65c56f-4add-4391-8e0e-95d45fb8194c	f
69625e09-d065-4b0d-8bf4-02786de52920	2026-12-21 17:22:19.983428	2026-12-21 17:22:19.983428	afd3a346-b88b-4e09-936c-53b8be416978	dispute.updated	Dispute update	An order dispute has an update. Open the order to view and respond.	seller_dispute	7f65c56f-4add-4391-8e0e-95d45fb8194c	f
ea76bd0b-5f82-4140-aefc-ceb848453c72	2026-12-21 17:22:19.983428	2026-12-21 17:22:19.983428	cc5a7039-5f19-40c8-99fb-babaf61d1e67	dispute.updated	Dispute needs adjudication	A dispute case has an update requiring admin review.	dispute_case	45fc7405-1837-4603-865f-1152fa299157	f
6cb4aa85-18c2-4726-8e72-c3585f5d4e09	2026-12-21 17:26:44.982873	2026-12-21 17:26:44.982873	afd3a346-b88b-4e09-936c-53b8be416978	dispute.updated	Dispute update	An order dispute has an update. Open the order to view and respond.	seller_dispute	7f65c56f-4add-4391-8e0e-95d45fb8194c	f
efd5ee26-0732-459e-9380-3397596c6291	2026-12-21 15:30:40.00671	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	dispute.updated	Dispute update	Your dispute case has an update. Open the order to view details and response deadlines.	order	e6d934b1-4a4d-470f-8528-27fc989b58fd	t
c59aa9f6-b823-47c8-907a-6bc0f066d20d	2026-12-21 15:41:24.998043	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	order	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	t
8455129d-0b32-4ba0-95d7-b500d8dcaa2e	2026-12-21 15:41:34.994801	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	t
66efa7bb-dfde-40cd-8a0c-5d0095eef80d	2026-12-21 15:42:05.002566	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	t
a848ee08-8f98-4f33-9579-9b4d70a7f04f	2026-12-21 15:42:09.996084	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	t
6116a7d8-bc90-4d7e-b0d2-e0d4c6f74285	2026-12-21 15:42:34.995118	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	t
26de6d2b-05c7-4532-a64d-2939bf970398	2026-12-21 15:49:14.993524	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	dispute.updated	Dispute update	Your dispute case has an update. Open the order to view details and response deadlines.	order	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	t
e69adae0-f7fa-45b8-bcb2-b877c99b921a	2026-12-21 15:49:54.996212	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	dispute.updated	Dispute update	Your dispute case has an update. Open the order to view details and response deadlines.	order	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	t
044e15e3-ae55-460b-8dbd-3d5098dfd132	2026-12-21 15:51:59.99825	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	dispute.updated	Dispute update	Your dispute case has an update. Open the order to view details and response deadlines.	order	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	t
95406de2-0fa2-4e1c-a49d-4f77b3ffb89a	2026-12-21 15:53:34.990776	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	order	2d7c4963-ba82-4303-98eb-80a01c5f9af1	t
e84ee708-766b-4919-b748-57109727289b	2026-12-21 15:54:24.995857	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	2d7c4963-ba82-4303-98eb-80a01c5f9af1	t
49819665-983e-4a13-9bca-42ddef389a0f	2026-12-21 15:54:34.989903	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	2d7c4963-ba82-4303-98eb-80a01c5f9af1	t
e1730fa7-9186-443c-b2eb-24ae725acd21	2026-12-21 15:54:39.991539	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	2d7c4963-ba82-4303-98eb-80a01c5f9af1	t
031c803b-6af6-462c-b13b-4617daaf3ea2	2026-12-21 15:54:59.993419	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	dispute.updated	Dispute update	Your dispute case has an update. Open the order to view details and response deadlines.	order	2d7c4963-ba82-4303-98eb-80a01c5f9af1	t
7d0a58d3-4b24-4b2c-bd61-8839e431bb51	2026-12-21 15:55:14.996184	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	dispute.updated	Dispute update	Your dispute case has an update. Open the order to view details and response deadlines.	order	2d7c4963-ba82-4303-98eb-80a01c5f9af1	t
19c59243-db17-4744-9163-115973a23933	2026-12-21 15:55:15.004987	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	dispute.updated	Dispute update	Your dispute case has an update. Open the order to view details and response deadlines.	order	2d7c4963-ba82-4303-98eb-80a01c5f9af1	t
716d8698-e32a-4b52-a240-0a4d02c90298	2026-12-21 16:13:59.993149	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	order	0acaa616-7536-4b2d-9cf7-28ff33052791	t
b393ffe8-5799-45f8-8a2a-96af36fe4923	2026-12-21 16:15:14.994785	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	0acaa616-7536-4b2d-9cf7-28ff33052791	t
3db75e57-3123-4d66-ae55-1b5388248748	2026-12-21 16:16:04.992057	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	order	7f65c56f-4add-4391-8e0e-95d45fb8194c	t
25bf9b31-5fe8-46cb-b3bb-8a7c8d70f8c3	2026-12-21 16:16:14.990834	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	7f65c56f-4add-4391-8e0e-95d45fb8194c	t
286734b8-1201-44d9-854c-0ec7c041e6f9	2026-12-21 16:18:49.98735	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	0acaa616-7536-4b2d-9cf7-28ff33052791	t
ed7621d8-dbbb-4024-9905-a868051ee69d	2026-12-21 16:19:04.995602	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	0acaa616-7536-4b2d-9cf7-28ff33052791	t
ecfceec2-45d3-494b-8e4b-12d00b90fdee	2026-12-21 16:21:19.990498	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	0acaa616-7536-4b2d-9cf7-28ff33052791	t
2841ca8e-6d20-40de-aa25-84439ccedf56	2026-12-21 16:35:19.988933	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	order	5f4bf97d-2621-4a71-a0a9-bbc328454ad5	t
b1835d03-2062-4ed9-83ad-a9990dadf3f7	2026-12-21 16:35:29.990772	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	5f4bf97d-2621-4a71-a0a9-bbc328454ad5	t
eb3548ca-20a1-442b-8b54-91167f0b4992	2026-12-21 16:36:04.990029	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	5f4bf97d-2621-4a71-a0a9-bbc328454ad5	t
887bced3-bdcd-455d-8e38-0663b3cb3bde	2026-12-21 16:36:05.006634	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	5f4bf97d-2621-4a71-a0a9-bbc328454ad5	t
5d3ccf36-eb1d-4804-9808-346c76b50ad1	2026-12-21 16:56:49.989662	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	order.created	New order	Your order has been created. Open the order to view details and confirmation deadline.	order	76088b72-c5fc-4d8d-819d-a9b50a361b21	t
a36028c8-686d-498b-a7a0-22c7bd3da16a	2026-12-21 16:56:59.987588	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	76088b72-c5fc-4d8d-819d-a9b50a361b21	t
a09b7f2c-7fc9-4b2d-98d5-76f4f57c148b	2026-12-21 16:57:04.982948	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	76088b72-c5fc-4d8d-819d-a9b50a361b21	t
4dcdd4b1-7162-47a2-8e2e-5beddeb6b513	2026-12-21 16:57:09.986172	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	76088b72-c5fc-4d8d-819d-a9b50a361b21	t
3f11fbdf-cc98-4710-ada1-880c73e0877b	2026-12-21 16:58:04.990663	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	76088b72-c5fc-4d8d-819d-a9b50a361b21	t
4c032d06-da19-4651-9915-95bf37c1283f	2026-12-21 17:07:25.009176	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	76088b72-c5fc-4d8d-819d-a9b50a361b21	t
c1b3e94f-b961-41e5-b8ae-927415b96341	2026-12-21 17:21:59.983225	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	7f65c56f-4add-4391-8e0e-95d45fb8194c	t
5d678f0f-6bcc-4fdd-8d7f-f3200606de13	2026-12-21 17:22:09.984393	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	7f65c56f-4add-4391-8e0e-95d45fb8194c	t
3b509462-e007-49e9-89e6-f3afc966dc7c	2026-12-21 17:22:19.983428	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	dispute.updated	Dispute update	Your dispute case has an update. Open the order to view details and response deadlines.	order	7f65c56f-4add-4391-8e0e-95d45fb8194c	t
cdaaf5e1-dcd7-4f43-9152-42b6dfb3aea2	2026-12-21 17:26:44.982873	2026-12-21 17:43:41.234326	c387a9a1-1393-4dc4-8666-2c7929b84557	dispute.updated	Dispute update	Your dispute case has an update. Open the order to view details and response deadlines.	order	7f65c56f-4add-4391-8e0e-95d45fb8194c	t
ae82a8ff-4798-43f0-b292-3ae2195d0f5c	2026-12-22 09:37:50.015016	2026-12-22 09:37:50.015016	c387a9a1-1393-4dc4-8666-2c7929b84557	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	order	7b29c15f-b0f0-470c-a5d4-253cb2a79f8a	f
8300fe9d-fd60-4413-ac76-baa945b56169	2026-12-22 09:37:50.015016	2026-12-22 09:37:50.015016	6af601d6-5a6b-4424-a0ae-fd21c32b675d	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	7b29c15f-b0f0-470c-a5d4-253cb2a79f8a	f
f770cf58-0ea2-4f0e-bbbf-74eafb13578e	2026-12-22 09:37:50.015016	2026-12-22 09:37:50.015016	afd3a346-b88b-4e09-936c-53b8be416978	order.updated	Order update	Your order status has been updated. Open the order to view its current status and next steps.	seller_order	7b29c15f-b0f0-470c-a5d4-253cb2a79f8a	f
\.


--
-- Data for Name: order_events; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.order_events (id, "createdAt", "updatedAt", "orderId", action, "actorId", reason) FROM stdin;
0560d02f-a64c-4c4a-a996-fd58f30a41fe	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	8204ad24-9f8e-472c-80b4-6d9a6a94d7e8	PLACED	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
1566aef4-5f7e-46b9-a7f6-4cb7169f9376	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	eec9d25e-e4ba-4bd4-b0e2-edce70c5c3ca	PLACED	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
5b24d245-110d-4531-9809-8ee1b3dd31e2	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	eec9d25e-e4ba-4bd4-b0e2-edce70c5c3ca	ACCEPTED	afd3a346-b88b-4e09-936c-53b8be416978	\N
3d411773-b106-40cb-9a3b-49d054e81bce	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	f1859b0e-70b0-4afa-9f0c-c2ad0826a841	PLACED	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
9f21927d-1fb6-42ce-9eb2-b3e1e6b95c48	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	f1859b0e-70b0-4afa-9f0c-c2ad0826a841	ACCEPTED	afd3a346-b88b-4e09-936c-53b8be416978	\N
b6b70027-9cae-4c82-8f39-8cc4914d71f1	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	f1859b0e-70b0-4afa-9f0c-c2ad0826a841	SHIPPING	\N	\N
35365e65-a0f9-471f-82fd-4ee032f7966f	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	01be890e-fc9c-4aec-a477-4c26a9f5a008	PLACED	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
ca752478-756e-4418-b62b-0f16bcad7716	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	01be890e-fc9c-4aec-a477-4c26a9f5a008	ACCEPTED	afd3a346-b88b-4e09-936c-53b8be416978	\N
43ee1321-c611-4a53-b54f-61d3ba1386f4	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	01be890e-fc9c-4aec-a477-4c26a9f5a008	SHIPPING	\N	\N
cab316ae-0c48-45d6-9045-b130e5401c4d	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	01be890e-fc9c-4aec-a477-4c26a9f5a008	DELIVERED	\N	\N
20d0e44f-7c13-41a9-b87e-794d40482e24	2026-12-19 16:36:54.059	2026-12-21 09:36:53.714905	7b29c15f-b0f0-470c-a5d4-253cb2a79f8a	RECEIPT_CONFIRMED	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
a7d73c6c-0a61-49f7-9996-6fadc2beeeab	2026-12-18 16:36:54.061	2026-12-21 09:36:53.714905	2b3dbbd3-da33-49df-822b-caf20c5a6131	RECEIPT_CONFIRMED	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
fe4341f0-6f5d-4984-a6cc-5e8fa14fb133	2026-12-17 16:36:54.063	2026-12-21 09:36:53.714905	903820bb-a863-4a8a-8770-da72a716f932	RECEIPT_CONFIRMED	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
5f81fe72-dbf7-4caf-ab2b-fcaa933a8267	2026-12-16 16:36:54.065	2026-12-21 09:36:53.714905	e6d934b1-4a4d-470f-8528-27fc989b58fd	RECEIPT_CONFIRMED	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
7e24d4f1-2093-476d-8094-9f72568e0bfc	2026-12-15 16:36:54.068	2026-12-21 09:36:53.714905	f0c2b836-9f61-4a3e-bb20-abdf63948fa1	RECEIPT_CONFIRMED	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
9b54e811-6ef4-4c4d-961b-9f8128497396	2026-12-14 16:36:54.07	2026-12-21 09:36:53.714905	cb7bc3d0-131b-4491-81b5-617d57cbb867	BUYER_CANCELLED	c387a9a1-1393-4dc4-8666-2c7929b84557	Buyer changed their mind
68dabf19-fdfd-4654-a9f0-63a3246b1c69	2026-12-13 16:36:54.072	2026-12-21 09:36:53.714905	0db2fac3-68d5-4ed5-9d65-c3534ae6182d	RECEIPT_CONFIRMED	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
1e48d8b4-9d24-4ad1-a39a-eed128df8e0a	2026-12-12 16:36:54.074	2026-12-21 09:36:53.714905	7e3cf0a0-5eee-4cf0-9c66-88008bd0dc7c	RECEIPT_CONFIRMED	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
4d7d65a5-7bb5-41e0-ad32-306d65762416	2026-12-11 16:36:54.076	2026-12-21 09:36:53.714905	fb3d6658-cdd7-4fa4-8475-381e77c7965e	RECEIPT_CONFIRMED	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
7a8a9674-81bc-4870-a835-60f519d7e34f	2026-12-10 16:36:54.078	2026-12-21 09:36:53.714905	57aad1c4-04c8-437d-ba07-40d8605e4e87	RECEIPT_CONFIRMED	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
6b30705d-1ecc-4c79-a638-ac37289164c7	2026-12-09 16:36:54.081	2026-12-21 09:36:53.714905	d0b79181-02df-4b0d-b47c-c62bad4d09aa	RECEIPT_CONFIRMED	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
62b7c9a1-87fd-4a70-9ee1-0ef60248b095	2026-12-08 16:36:54.083	2026-12-21 09:36:53.714905	3f4c573a-2c13-4060-a546-52930b73e181	BUYER_CANCELLED	c387a9a1-1393-4dc4-8666-2c7929b84557	Buyer changed their mind
04b60e6e-9d07-46d9-acc7-eb76405e3ab1	2026-12-07 16:36:54.084	2026-12-21 09:36:53.714905	39cdc859-ae31-4d50-b896-a82f896db77b	RECEIPT_CONFIRMED	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
8bde491b-d2ab-4525-90d9-a4e20c687933	2026-12-06 16:36:54.087	2026-12-21 09:36:53.714905	35e700c1-d19e-457f-84bc-45671492f643	RECEIPT_CONFIRMED	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
e7f0b8bd-603d-4a14-afc3-ba2d8d3a28f0	2026-12-05 16:36:54.089	2026-12-21 09:36:53.714905	4f0c4630-94dd-4ff7-a9cf-dc87095ef6a1	RECEIPT_CONFIRMED	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
a3033d2a-321b-47c4-ae0b-3197cfb5e4f7	2026-12-04 16:36:54.091	2026-12-21 09:36:53.714905	c1a6de76-892f-4d1f-83c5-0bcb0e4f347e	RECEIPT_CONFIRMED	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
7e47a577-3b18-41d7-87ba-635176ddb722	2026-12-03 16:36:54.093	2026-12-21 09:36:53.714905	72341daf-e6e6-48c1-a307-646f6cdaa7c4	RECEIPT_CONFIRMED	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
38bf0923-2e83-46c9-8970-ec9a03578ace	2026-12-02 16:36:54.095	2026-12-21 09:36:53.714905	03ce0363-8dce-4a78-873b-e96242beaf1b	BUYER_CANCELLED	c387a9a1-1393-4dc4-8666-2c7929b84557	Buyer changed their mind
6b404a49-6d9a-42ad-92ac-7ab254e94d66	2026-12-01 16:36:54.096	2026-12-21 09:36:53.714905	0cc56a11-2a53-47cc-9e88-78100329cffa	RECEIPT_CONFIRMED	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
909c0a96-5748-4ad1-a2ea-bd90a412d4ec	2026-11-30 16:36:54.098	2026-12-21 09:36:53.714905	41c0a461-50c0-4695-8d1e-4aad18a477ac	RECEIPT_CONFIRMED	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
e41c4169-c9b8-4116-a562-b7579e204ff7	2026-12-21 15:36:54.138	2026-12-21 09:36:53.714905	56ea36dd-8223-4920-b887-7b5dfbe6ae0c	BUYER_CANCELLED	446ce7ce-042c-4314-9ad3-7180166867a7	Buyer changed their mind
0b41220b-1cf9-4aa9-8f9d-4d92a3940ee1	2026-12-21 14:36:54.139	2026-12-21 09:36:53.714905	d045eb69-4038-4d26-8c18-7e3da792948d	BUYER_CANCELLED	446ce7ce-042c-4314-9ad3-7180166867a7	Buyer changed their mind
0a43b691-d6c9-45a0-a523-0678ef91202f	2026-12-21 13:36:54.14	2026-12-21 09:36:53.714905	2aed9208-3831-4a2c-85e8-a4afab5e2505	BUYER_CANCELLED	446ce7ce-042c-4314-9ad3-7180166867a7	Buyer changed their mind
2e91d73c-a316-4e38-9be1-f09b91d6373f	2026-12-21 12:36:54.14	2026-12-21 09:36:53.714905	180565d7-c966-4fd8-bc07-632d98d307ef	BUYER_CANCELLED	446ce7ce-042c-4314-9ad3-7180166867a7	Buyer changed their mind
428d6ff5-2893-4d13-b31e-3ac23b91a024	2026-12-21 11:36:54.141	2026-12-21 09:36:53.714905	63d0470e-679a-422f-aa23-0fa8c9553652	BUYER_CANCELLED	446ce7ce-042c-4314-9ad3-7180166867a7	Buyer changed their mind
e2413795-2511-46fe-ade0-8afbf1efa3a6	2026-12-21 16:42:13.732	2026-12-21 09:42:13.698948	c86f5e37-bfdd-4abb-8573-675345240b09	PAID	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
62be0379-faea-47f3-aaf8-de937d3adaf5	2026-12-21 16:42:24.59	2026-12-21 09:42:24.569681	c86f5e37-bfdd-4abb-8573-675345240b09	BUYER_CANCELLED	c387a9a1-1393-4dc4-8666-2c7929b84557	Buyer changed their mind
35ef5db1-f9a8-47ca-ae18-18fa91ab2c56	2026-12-21 09:47:29.442	2026-12-21 09:47:29.424346	8204ad24-9f8e-472c-80b4-6d9a6a94d7e8	BUYER_CANCELLED	c387a9a1-1393-4dc4-8666-2c7929b84557	Buyer changed their mind
083d7927-dc7e-4952-99c6-80c95b364827	2026-12-21 09:47:50.049	2026-12-21 09:47:50.031441	eec9d25e-e4ba-4bd4-b0e2-edce70c5c3ca	CANCEL_APPROVED	\N	Cancelled before carrier pickup
d1c4b4f1-c9ff-4f4d-8825-3a4047a9bd0f	2026-12-21 10:01:55.36	2026-12-21 10:01:55.3331	cf30b34e-83b3-4175-b11c-da09ea13af6b	PAID	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
5ac07d05-5e92-48e7-b33c-d7b01d99e9f8	2026-12-21 10:02:29.531	2026-12-21 10:02:29.503628	605b5546-be05-4df9-b094-29950e19bc38	PAID	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
b2dd5646-f8bf-4caf-a38e-3b2031659694	2026-12-21 10:05:24.88	2026-12-21 10:05:24.858132	605b5546-be05-4df9-b094-29950e19bc38	REJECTED	afd3a346-b88b-4e09-936c-53b8be416978	no
84d7f740-eb88-4494-9e78-5fa035e2b997	2026-12-21 10:16:55.553	2026-12-21 10:16:55.52894	cf30b34e-83b3-4175-b11c-da09ea13af6b	BUYER_CANCELLED	c387a9a1-1393-4dc4-8666-2c7929b84557	Found a better price or item
7d70742a-442a-447e-8817-bad5cd0bd7e8	2026-12-21 12:41:10.076	2026-12-21 12:41:10.069761	6d450e19-6c9e-418a-bb8e-c212135ae223	PAID	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
c2b0e5ea-5579-418f-b0f2-4b871ec04835	2026-12-21 12:41:29.506	2026-12-21 12:41:29.503622	6d450e19-6c9e-418a-bb8e-c212135ae223	ACCEPTED	afd3a346-b88b-4e09-936c-53b8be416978	\N
0cf19376-c9a8-468d-a4a1-4ed393fb83de	2026-12-21 12:42:19.058	2026-12-21 12:42:19.055255	6d450e19-6c9e-418a-bb8e-c212135ae223	SHIPPING	\N	\N
393f9d58-33af-4fa4-b1e4-2c15dd6f3843	2026-12-21 12:45:22.487	2026-12-21 12:45:22.48442	6d450e19-6c9e-418a-bb8e-c212135ae223	DELIVERED	\N	\N
a1c3c26b-7b45-4817-a11e-f34c1b86b3ef	2026-12-21 13:01:38.551	2026-12-21 13:01:38.54519	b19d50d5-089a-4f0f-acb1-16f4e5cecf14	PAID	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
3d74ef80-09fe-4306-bfe8-7ad2bf2787eb	2026-12-21 13:26:24.811	2026-12-21 13:26:24.809071	b19d50d5-089a-4f0f-acb1-16f4e5cecf14	ACCEPTED	afd3a346-b88b-4e09-936c-53b8be416978	\N
b91642ca-8428-4607-be00-5a4a7dc83ab2	2026-12-21 13:40:55.249	2026-12-21 13:40:55.243325	b19d50d5-089a-4f0f-acb1-16f4e5cecf14	SHIPPING	\N	\N
ea7b170c-ade6-4f99-8626-6d180244626a	2026-12-21 13:43:06.582	2026-12-21 13:43:06.578293	b19d50d5-089a-4f0f-acb1-16f4e5cecf14	RETURNING	\N	\N
0373560f-ab97-4d88-938c-7bb4d6ae7df1	2026-12-21 14:19:29.435	2026-12-21 14:19:29.429906	6d450e19-6c9e-418a-bb8e-c212135ae223	RECEIPT_CONFIRMED	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
f227a4d8-79b2-4024-a415-60cb4ec679e7	2026-12-21 14:54:32.985	2026-12-21 14:54:32.968181	acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee	PAID	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
f339d611-b555-43e5-9369-f1fd2ba83fc1	2026-12-21 14:55:23.405	2026-12-21 14:55:23.395658	acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee	ACCEPTED	afd3a346-b88b-4e09-936c-53b8be416978	\N
f41e8301-658b-4bda-bce6-cdbbc0f9920e	2026-12-21 14:55:33.636	2026-12-21 14:55:33.626631	acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee	SHIPPING	\N	\N
3bb8968a-7e7e-4cd0-a0c4-4f634f685740	2026-12-21 14:55:38.791	2026-12-21 14:55:38.780164	acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee	DELIVERED	\N	\N
4b17fe38-6a47-4bd7-83a8-76b9500a57ae	2026-12-21 15:41:24.827	2026-12-21 15:41:24.802204	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	PAID	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
0ba4c1a4-5f51-447a-b235-ead16f342140	2026-12-21 15:41:31.137	2026-12-21 15:41:31.123784	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	ACCEPTED	afd3a346-b88b-4e09-936c-53b8be416978	\N
17d09ad6-39ea-4932-bc8f-35d74c7226f9	2026-12-21 15:42:03.086	2026-12-21 15:42:03.071285	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	SHIPPING	\N	\N
2c1a51c4-57b3-49a2-9814-e37820f18162	2026-12-21 15:42:06.088	2026-12-21 15:42:06.072457	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	DELIVERED	\N	\N
717a5b80-15fb-4e7f-9e23-aaa534a67ee2	2026-12-21 15:42:33.573	2026-12-21 15:42:33.561435	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	RECEIPT_CONFIRMED	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
f54d29bf-218d-441c-93de-1f00ef17a445	2026-12-21 15:53:33.202	2026-12-21 15:53:33.179412	2d7c4963-ba82-4303-98eb-80a01c5f9af1	PAID	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
0ee85a8d-fd1b-424d-ba40-b571b9b40d67	2026-12-21 15:54:20.023	2026-12-21 15:54:20.007869	2d7c4963-ba82-4303-98eb-80a01c5f9af1	ACCEPTED	afd3a346-b88b-4e09-936c-53b8be416978	\N
ce56eaae-92a3-45c9-a70d-04c464271c9b	2026-12-21 15:54:34.819	2026-12-21 15:54:34.802043	2d7c4963-ba82-4303-98eb-80a01c5f9af1	SHIPPING	\N	\N
cffbb3b5-bc5b-4389-9edc-fa86c669ce05	2026-12-21 15:54:35.681	2026-12-21 15:54:35.663637	2d7c4963-ba82-4303-98eb-80a01c5f9af1	DELIVERED	\N	\N
0d708cf5-a93a-4be3-8ffe-3f652ec5bf27	2026-12-21 16:13:59.379	2026-12-21 16:13:59.354807	0acaa616-7536-4b2d-9cf7-28ff33052791	PLACED	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
448ffbb1-15d9-4a0a-a1d0-55945b29ccaa	2026-12-21 16:15:12.475	2026-12-21 16:15:12.457729	0acaa616-7536-4b2d-9cf7-28ff33052791	ACCEPTED	afd3a346-b88b-4e09-936c-53b8be416978	\N
18e5f61e-c51f-4a48-bde6-42edad4238ab	2026-12-21 16:16:03.63	2026-12-21 16:16:03.604468	7f65c56f-4add-4391-8e0e-95d45fb8194c	PAID	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
49de8d3e-1d0f-4aab-bdb6-7e669cf97697	2026-12-21 16:16:13.724	2026-12-21 16:16:13.707073	7f65c56f-4add-4391-8e0e-95d45fb8194c	ACCEPTED	afd3a346-b88b-4e09-936c-53b8be416978	\N
3bf24798-fd38-4d8d-8b86-5448183f5902	2026-12-21 16:18:49.858	2026-12-21 16:18:49.838949	0acaa616-7536-4b2d-9cf7-28ff33052791	SHIPPING	\N	\N
a091bc06-2667-463b-816f-28ea8a11c3c7	2026-12-21 16:19:00.407	2026-12-21 16:19:00.388078	0acaa616-7536-4b2d-9cf7-28ff33052791	DELIVERED	\N	\N
73cb4b1a-fd89-40ae-8b78-089fdc5acd84	2026-12-21 16:21:15.164	2026-12-21 16:21:15.147075	0acaa616-7536-4b2d-9cf7-28ff33052791	RECEIPT_CONFIRMED	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
87c19a37-02d8-4f31-9b2f-1e71c22375da	2026-12-21 16:35:18.525	2026-12-21 16:35:18.497726	5f4bf97d-2621-4a71-a0a9-bbc328454ad5	PLACED	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
bde8a764-4c07-4f52-8b44-48e75598be61	2026-12-21 16:35:28.321	2026-12-21 16:35:28.299547	5f4bf97d-2621-4a71-a0a9-bbc328454ad5	ACCEPTED	afd3a346-b88b-4e09-936c-53b8be416978	\N
630e372d-e450-40f0-8237-c5151d4aa5c1	2026-12-21 16:36:00.666	2026-12-21 16:36:00.642675	5f4bf97d-2621-4a71-a0a9-bbc328454ad5	SHIPPING	\N	\N
ec59b35f-3d71-42ab-9392-2db705fa2b0d	2026-12-21 16:36:01.532	2026-12-21 16:36:01.509501	5f4bf97d-2621-4a71-a0a9-bbc328454ad5	DELIVERED	\N	\N
4fcb5a70-6221-4fac-b046-9d7f5ccb2df5	2026-12-21 16:56:48.971	2026-12-21 16:56:48.941967	76088b72-c5fc-4d8d-819d-a9b50a361b21	PLACED	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
718f5bd2-84cc-4aeb-90c5-a13f285eb52e	2026-12-21 16:56:55.844	2026-12-21 16:56:55.821276	76088b72-c5fc-4d8d-819d-a9b50a361b21	ACCEPTED	afd3a346-b88b-4e09-936c-53b8be416978	\N
0eae4c0e-cfab-413b-819c-4d73dd22df45	2026-12-21 16:57:04.978	2026-12-21 16:57:04.953928	76088b72-c5fc-4d8d-819d-a9b50a361b21	SHIPPING	\N	\N
eb2fa342-e53e-4fae-a79e-7bfb08613c7c	2026-12-21 16:57:07.006	2026-12-21 16:57:06.981671	76088b72-c5fc-4d8d-819d-a9b50a361b21	DELIVERED	\N	\N
41c183e5-f4d3-4f8d-b214-d6a885989b8c	2026-12-21 16:58:01.845	2026-12-21 16:58:01.823812	76088b72-c5fc-4d8d-819d-a9b50a361b21	RECEIPT_CONFIRMED	c387a9a1-1393-4dc4-8666-2c7929b84557	\N
1399b44c-6094-43cb-9b06-4510cd496df2	2026-12-21 17:07:21.585	2026-12-21 17:07:21.563332	76088b72-c5fc-4d8d-819d-a9b50a361b21	SETTLED	\N	\N
33d966ac-46de-4b57-a112-9bd929085a09	2026-12-21 17:21:55.264	2026-12-21 17:21:55.235817	7f65c56f-4add-4391-8e0e-95d45fb8194c	SHIPPING	\N	\N
bf3e3915-0771-4d27-a508-ca9a464edd18	2026-12-21 17:22:05.822	2026-12-21 17:22:05.794093	7f65c56f-4add-4391-8e0e-95d45fb8194c	DELIVERED	\N	\N
5bac54e2-b37a-4eda-8114-fb06fa6a8cf5	2026-12-22 09:37:45.107	2026-12-22 09:32:40.067746	7b29c15f-b0f0-470c-a5d4-253cb2a79f8a	COMPLETED	\N	\N
\.


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.orders (id, "createdAt", "updatedAt", "orderCode", "coinDiscount", "walletDebitId", "disputeDeadlineAt", "checkoutOrderId", "paymentId", "checkoutId", "paymentMethod", "handoverBy", "handoverReviewRequired", "deliveryObservedAt", "carrierReturnedAt", "cancelState", "buyerId", "shopId", "shopName", status, subtotal, "shippingFee", total, address, items, "commissionBasisPoints", "sellerConfirmBy", "expiryRetryAt") FROM stdin;
f1859b0e-70b0-4afa-9f0c-c2ad0826a841	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-9F9D979031	0	\N	\N	e6296873-8f1d-4872-87af-9eb07db870ba	\N	45bdfcbd-0d32-4f89-8edf-776865d9a3a3	COD	2026-12-23 02:36:53.714+00	f	\N	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	shipping	200000	30000	230000	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "price": 200000, "title": "Blue floral summer dress", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1760097679488-f808c6aca11d-order-2-shipping.jpg", "condition": "GOOD", "productId": "b4e54d3f-e07f-47b7-b89f-b3f619a27046", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-22 09:36:54.051+00	\N
01be890e-fc9c-4aec-a477-4c26a9f5a008	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-5B16D2FC65	0	\N	2026-12-24 02:36:53.714+00	765ba82f-beae-464a-ba4b-fef772476299	\N	cb97a770-a603-45f4-bf6f-29109344b238	COD	2026-12-23 02:36:53.714+00	f	2026-12-21 02:36:53.714+00	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	delivered	200000	30000	230000	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "price": 200000, "title": "Black biker jacket", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1551028719-00167b16eac5-order-3-delivered.jpg", "condition": "GOOD", "productId": "27f35b5c-9b44-4375-826b-7b4612d50652", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-22 09:36:54.054+00	\N
8204ad24-9f8e-472c-80b4-6d9a6a94d7e8	2026-12-21 09:36:53.714905	2026-12-21 09:47:29.424346	RW-AB2499BFFE	0	\N	\N	4b207f60-70da-44a1-b6ef-30904627b566	\N	e1d191f9-8f86-40bc-af89-c7e653641782	COD	\N	f	\N	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	cancelled	200000	30000	230000	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "One size", "price": 200000, "title": "Cream open-knit poncho", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1434389677669-e08b4cac3105-order-0-pending.jpg", "condition": "GOOD", "productId": "f5e6d9d5-6ee1-4843-bf1d-7d7d4926e1f6", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-22 09:36:54.043+00	\N
eec9d25e-e4ba-4bd4-b0e2-edce70c5c3ca	2026-12-21 09:36:53.714905	2026-12-21 09:47:50.031441	RW-95B8A0B66A	0	\N	\N	4d561c35-498b-40e8-9c2f-e1493ab2ff59	\N	6dd66ab0-f878-45bb-8126-25bca7081390	COD	2026-12-23 02:36:53.714+00	f	\N	\N	CLOSED	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	cancelled	200000	30000	230000	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "price": 200000, "title": "Classic denim jeans", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1542272604-787c3835535d-order-1-preparing.jpg", "condition": "GOOD", "productId": "42d91bbe-2875-46fa-b800-eff9b3d8ba5d", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-22 09:36:54.048+00	\N
2b3dbbd3-da33-49df-822b-caf20c5a6131	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-2958278112	0	\N	2026-12-21 09:36:54.061+00	fe9e7d9f-be93-4688-9720-c066ee4e5690	\N	5a80551f-25ef-4129-87ea-71bb488f3567	COD	\N	f	2026-12-18 09:36:54.061+00	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	f500d3c3-843b-47df-98b7-0aa9e5623f9d	The Vintage Edit	completed	200000	30000	230000	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "price": 200000, "title": "Classic denim jeans", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1542272604-787c3835535d-1.jpg", "condition": "GOOD", "productId": "d5fe59d8-797c-4661-b5c2-ddaf1f37fc3d", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-18 09:36:54.061+00	\N
903820bb-a863-4a8a-8770-da72a716f932	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-C0D56296C9	0	\N	2026-12-20 09:36:54.063+00	adc461c8-ca64-4548-95c0-eb67f6254ed4	\N	15e6c2b9-98c0-49d6-98ee-1992ea6ec699	COD	\N	f	2026-12-17 09:36:54.063+00	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	Little Wardrobe	completed	200000	30000	230000	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "price": 200000, "title": "Blue floral summer dress", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1760097679488-f808c6aca11d-2.jpg", "condition": "GOOD", "productId": "87028cf6-0ea2-4e46-b722-8390abfb9c14", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-17 09:36:54.063+00	\N
f0c2b836-9f61-4a3e-bb20-abdf63948fa1	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-33E27F9262	0	\N	2026-12-18 09:36:54.068+00	4ca8d227-acf8-4df6-8f9a-456aafd61023	\N	1f868d24-a437-412f-a4b8-58ea07b70a6f	COD	\N	f	2026-12-15 09:36:54.068+00	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	f500d3c3-843b-47df-98b7-0aa9e5623f9d	The Vintage Edit	completed	200000	30000	230000	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "EU 40", "price": 200000, "title": "Brown lace-up sneakers", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1549298916-b41d501d3772-4.jpg", "condition": "GOOD", "productId": "9e715d60-5ce4-4499-97b0-4e1181d000e4", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-15 09:36:54.067+00	\N
7e3cf0a0-5eee-4cf0-9c66-88008bd0dc7c	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-521F719B29	0	\N	2026-12-15 09:36:54.074+00	5e74fe02-f78f-4d0d-aa03-5c23b9475856	\N	c08ecea0-c7de-4795-8401-0a6183d9e368	COD	\N	f	2026-12-12 09:36:54.074+00	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	f500d3c3-843b-47df-98b7-0aa9e5623f9d	The Vintage Edit	completed	200000	30000	230000	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "price": 200000, "title": "Classic denim jeans", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1542272604-787c3835535d-1.jpg", "condition": "GOOD", "productId": "56454631-34a2-4ba4-aa42-adc9d088330a", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-12 09:36:54.074+00	\N
fb3d6658-cdd7-4fa4-8475-381e77c7965e	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-4E7A7391D6	0	\N	2026-12-14 09:36:54.076+00	12346fc3-e29e-465b-a9b4-042d87a8d52f	\N	328908bc-ffd3-4626-b850-a25697fc5bad	COD	\N	f	2026-12-11 09:36:54.076+00	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	Little Wardrobe	completed	200000	30000	230000	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "price": 200000, "title": "Blue floral summer dress", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1760097679488-f808c6aca11d-2.jpg", "condition": "GOOD", "productId": "9d35c7ee-ef5e-46c5-aa4a-a2625978462d", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-11 09:36:54.076+00	\N
57aad1c4-04c8-437d-ba07-40d8605e4e87	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-E801BF8C27	0	\N	2026-12-13 09:36:54.078+00	c82c5931-7c12-4d0e-9b99-3a1fb15283c1	\N	1524f6f8-3cd0-4cb0-b96d-3be217ef7732	COD	\N	f	2026-12-10 09:36:54.078+00	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	completed	200000	30000	230000	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "price": 200000, "title": "Black biker jacket", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1551028719-00167b16eac5-3.jpg", "condition": "GOOD", "productId": "55754b5c-b99c-4c1b-bacb-994ceb4ef296", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-10 09:36:54.078+00	\N
d0b79181-02df-4b0d-b47c-c62bad4d09aa	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-5BA27BDB8B	0	\N	2026-12-12 09:36:54.081+00	25b7c7dc-ffb1-48d5-bd33-818b6a21e28a	\N	a716d9a8-973c-402c-933d-0f737fbe6afc	COD	\N	f	2026-12-09 09:36:54.081+00	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	f500d3c3-843b-47df-98b7-0aa9e5623f9d	The Vintage Edit	completed	200000	30000	230000	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "EU 40", "price": 200000, "title": "Brown lace-up sneakers", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1549298916-b41d501d3772-4.jpg", "condition": "GOOD", "productId": "e8d9008e-3430-44ee-a3d7-f2457d3599b9", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-09 09:36:54.08+00	\N
3f4c573a-2c13-4060-a546-52930b73e181	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-B0FC132818	0	\N	\N	c80e0101-9925-441f-9b16-9a24d4b1e417	\N	dc7ada69-15f1-45cd-9078-c0ff2ff13f28	COD	\N	f	\N	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	Little Wardrobe	cancelled	200000	30000	230000	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "One size", "price": 200000, "title": "Navy everyday backpack", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1553062407-98eeb64c6a62-5.jpg", "condition": "GOOD", "productId": "15088c70-041c-407e-8db6-ffb69fe9b440", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-08 09:36:54.083+00	\N
39cdc859-ae31-4d50-b896-a82f896db77b	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-B5048D94C1	0	\N	2026-12-10 09:36:54.084+00	a8e29345-f02f-49e9-b312-4074a0160c38	\N	e28ac73c-630a-423d-b4a7-e50019b0c3c2	COD	\N	f	2026-12-07 09:36:54.084+00	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	completed	200000	30000	230000	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "One size", "price": 200000, "title": "Cream open-knit poncho", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1434389677669-e08b4cac3105-0.jpg", "condition": "GOOD", "productId": "157c7065-4d74-4039-a160-f4056212a10a", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-07 09:36:54.084+00	\N
35e700c1-d19e-457f-84bc-45671492f643	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-9254A1E77D	0	\N	2026-12-09 09:36:54.087+00	820bf240-3f93-4e81-80f2-f70157b8f02c	\N	a8a5b5e7-1cfc-490f-921a-16ac40ec8e6f	COD	\N	f	2026-12-06 09:36:54.087+00	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	f500d3c3-843b-47df-98b7-0aa9e5623f9d	The Vintage Edit	completed	200000	30000	230000	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "price": 200000, "title": "Classic denim jeans", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1542272604-787c3835535d-1.jpg", "condition": "GOOD", "productId": "94d6bd1a-f9cb-4c7a-b989-3397fb8e4d7f", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-06 09:36:54.086+00	\N
4f0c4630-94dd-4ff7-a9cf-dc87095ef6a1	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-4B88FD14A0	0	\N	2026-12-08 09:36:54.089+00	91939ab9-b59c-4ab9-b5fa-ee5b845da426	\N	463db1bb-bd40-40d5-b0f2-2b5ed8966b96	COD	\N	f	2026-12-05 09:36:54.089+00	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	Little Wardrobe	completed	200000	30000	230000	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "price": 200000, "title": "Blue floral summer dress", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1760097679488-f808c6aca11d-2.jpg", "condition": "GOOD", "productId": "9fbfa48f-e5fd-4dd5-b7f6-f9d09bca80f7", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-05 09:36:54.089+00	\N
c1a6de76-892f-4d1f-83c5-0bcb0e4f347e	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-AF9FCC47B0	0	\N	2026-12-07 09:36:54.091+00	efb35d0e-b007-4597-912e-aee7efed392a	\N	aa2847bb-a2ad-4e29-8426-0faa54d4524a	COD	\N	f	2026-12-04 09:36:54.091+00	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	completed	200000	30000	230000	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "price": 200000, "title": "Black biker jacket", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1551028719-00167b16eac5-3.jpg", "condition": "GOOD", "productId": "9d825b3f-7efe-4ae5-988b-0d8921a7d212", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-04 09:36:54.091+00	\N
72341daf-e6e6-48c1-a307-646f6cdaa7c4	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-390A1E8807	0	\N	2026-12-06 09:36:54.093+00	ed4efdd6-0888-495a-b4be-1530373d85fb	\N	61da850c-a25d-4171-8c87-ec112b3f0aee	COD	\N	f	2026-12-03 09:36:54.093+00	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	f500d3c3-843b-47df-98b7-0aa9e5623f9d	The Vintage Edit	completed	200000	30000	230000	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "EU 40", "price": 200000, "title": "Brown lace-up sneakers", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1549298916-b41d501d3772-4.jpg", "condition": "GOOD", "productId": "ad8ccc2e-bfee-4bf2-b22f-ec805da2d200", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-03 09:36:54.093+00	\N
03ce0363-8dce-4a78-873b-e96242beaf1b	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-5B40FE3332	0	\N	\N	72e6864b-3baa-4df0-9ad4-c89e5ec92a1b	\N	4b5e0176-f7aa-4ba3-8fc6-541e9f620af8	COD	\N	f	\N	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	Little Wardrobe	cancelled	200000	30000	230000	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "One size", "price": 200000, "title": "Navy everyday backpack", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1553062407-98eeb64c6a62-5.jpg", "condition": "GOOD", "productId": "dd893801-d8e8-4046-a704-2b7dc857494e", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-02 09:36:54.095+00	\N
0cc56a11-2a53-47cc-9e88-78100329cffa	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-AE77A30380	0	\N	2026-12-04 09:36:54.096+00	0c7caa21-8a40-45be-95c9-2f6be7c0a493	\N	2e59fd8b-2f7e-4a8a-99a6-fa59c6a1c1d4	COD	\N	f	2026-12-01 09:36:54.096+00	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	completed	200000	30000	230000	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "One size", "price": 200000, "title": "Cream open-knit poncho", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1434389677669-e08b4cac3105-0.jpg", "condition": "GOOD", "productId": "b9bf9fee-a1d3-42ac-abb9-3c68183a7703", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-01 09:36:54.096+00	\N
41c0a461-50c0-4695-8d1e-4aad18a477ac	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-D234E28404	0	\N	2026-12-03 09:36:54.098+00	7220f80b-b0f7-487e-964a-c05bac4ad418	\N	694a1d50-5a64-42fe-8845-88daf5451507	COD	\N	f	2026-11-30 09:36:54.098+00	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	f500d3c3-843b-47df-98b7-0aa9e5623f9d	The Vintage Edit	completed	200000	30000	230000	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "price": 200000, "title": "Classic denim jeans", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1542272604-787c3835535d-1.jpg", "condition": "GOOD", "productId": "06fdc6c7-75cc-4273-b286-472e5a3e7dc2", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-11-30 09:36:54.098+00	\N
9d09de58-bda9-4d8f-a2e7-464be22987cf	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-296840533D	0	\N	2026-12-24 09:36:54.099+00	a5767449-48e3-4687-a507-8f94480e6275	\N	a4f16c20-c069-4385-9c72-5f133cc8cea5	COD	\N	f	2026-12-21 09:36:54.099+00	\N	\N	2799ec6a-9fd8-4533-9cac-681630bc215a	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	delivered	220000	25000	245000	{"phone": "0903334455", "wardCode": "21620", "wardName": "Phường 28", "provinceId": 202, "addressLine": "88 Bình Quới", "provinceName": "Hồ Chí Minh", "recipientName": "Tuấn Trần"}	[{"size": "One size", "price": 220000, "title": "Cream open-knit poncho", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1434389677669-e08b4cac3105-0.jpg", "condition": "GOOD", "productId": "360a88ee-ee55-45b4-a2f4-d674bf3640e5", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-21 09:36:54.099+00	\N
bd54aaea-d0af-45c9-a182-d7af2664515e	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-C88FEE14D6	0	\N	2026-12-24 09:36:54.099+00	01b61c83-159a-4ce2-a73c-4b33507027ad	\N	8eaf6215-0ea4-49ba-bbff-9a7efc3133e2	COD	\N	f	2026-12-21 09:36:54.099+00	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	delivered	220000	25000	245000	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "provinceId": 202, "addressLine": "123 Bình Quới", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh"}	[{"size": "M", "price": 220000, "title": "Classic denim jeans", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1542272604-787c3835535d-1.jpg", "condition": "GOOD", "productId": "f0f225d6-1f1c-4628-8cd0-8c24a817bfe3", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-21 09:36:54.099+00	\N
6ee7ff3a-2ddf-49a1-8636-1e2109ccdc95	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-A90B7033DB	0	\N	2026-12-24 09:36:54.099+00	cd25f86f-f637-44ba-b402-55639c21fd5b	\N	a134c606-336d-4ec6-8cb7-b7f02f0ba103	COD	\N	f	2026-12-21 09:36:54.099+00	\N	\N	4a38f7c7-39ab-466a-a110-37806fbd5a35	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	delivered	220000	25000	245000	{"phone": "0904445566", "wardCode": "1A0914", "wardName": "Phường Việt Hưng", "provinceId": 201, "addressLine": "24 Việt Hưng", "provinceName": "Hà Nội", "recipientName": "Hà Phạm"}	[{"size": "M", "price": 220000, "title": "Blue floral summer dress", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1760097679488-f808c6aca11d-2.jpg", "condition": "GOOD", "productId": "caa07f70-833d-4d38-b1bc-412f3c53d765", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-21 09:36:54.099+00	\N
edaa7af0-86f1-4920-a22b-3bd026f5c70f	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-C76A128207	0	\N	2026-12-24 09:36:54.099+00	0edb3396-2d6f-40d8-8ca2-2e21dc519f70	\N	62ad10b2-6cdd-44ee-aec0-b521faea0202	COD	\N	f	2026-12-21 09:36:54.099+00	\N	\N	cc5a7039-5f19-40c8-99fb-babaf61d1e67	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	delivered	220000	25000	245000	{"phone": "0901112233", "wardCode": "1A0508", "wardName": "Phường Yên Phụ", "provinceId": 201, "addressLine": "18 Yên Phụ", "provinceName": "Hà Nội", "recipientName": "Seed Admin"}	[{"size": "M", "price": 220000, "title": "Black biker jacket", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1551028719-00167b16eac5-3.jpg", "condition": "GOOD", "productId": "99062657-27a5-4424-8c88-3c5d058391ce", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-21 09:36:54.099+00	\N
ffc3e230-ed32-4b98-bdb3-313f56dcc9b0	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-BD20E237FB	0	\N	2026-12-24 09:36:54.099+00	6a8432ed-c882-4adf-9e2b-9ccbbe58cad1	\N	15bbecd5-06a5-49d8-934c-b7d8f0ed9394	COD	\N	f	2026-12-21 09:36:54.099+00	\N	\N	cc5a7039-5f19-40c8-99fb-babaf61d1e67	f500d3c3-843b-47df-98b7-0aa9e5623f9d	The Vintage Edit	delivered	220000	25000	245000	{"phone": "0901112233", "wardCode": "1A0508", "wardName": "Phường Yên Phụ", "provinceId": 201, "addressLine": "18 Yên Phụ", "provinceName": "Hà Nội", "recipientName": "Seed Admin"}	[{"size": "M", "price": 220000, "title": "Classic denim jeans", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1542272604-787c3835535d-1.jpg", "condition": "GOOD", "productId": "7c57f043-1341-48bc-932f-e277c4271669", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-21 09:36:54.099+00	\N
d472c46d-ec9f-4f6b-b0f2-a698b822ffbd	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-185B1E85AC	0	\N	2026-12-24 09:36:54.099+00	ba50c239-1f67-429e-a3d7-048474e7bc20	\N	97475838-59ef-4d0c-a5af-90afddeaf26f	COD	\N	f	2026-12-21 09:36:54.099+00	\N	\N	4a38f7c7-39ab-466a-a110-37806fbd5a35	f500d3c3-843b-47df-98b7-0aa9e5623f9d	The Vintage Edit	delivered	220000	25000	245000	{"phone": "0904445566", "wardCode": "1A0914", "wardName": "Phường Việt Hưng", "provinceId": 201, "addressLine": "24 Việt Hưng", "provinceName": "Hà Nội", "recipientName": "Hà Phạm"}	[{"size": "M", "price": 220000, "title": "Blue floral summer dress", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1760097679488-f808c6aca11d-2.jpg", "condition": "GOOD", "productId": "b87bc039-ada4-4515-899f-d259f325d83e", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-21 09:36:54.099+00	\N
29d04eb7-0073-4d81-9ee6-b31c21a937ac	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-BB23D6C6CB	0	\N	2026-12-24 09:36:54.099+00	58021687-ba35-470f-bd1f-bc9d6f4d663d	\N	b48a7650-4374-4cd6-a4d6-d7994d149112	COD	\N	f	2026-12-21 09:36:54.099+00	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	f500d3c3-843b-47df-98b7-0aa9e5623f9d	The Vintage Edit	delivered	220000	25000	245000	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "provinceId": 202, "addressLine": "123 Bình Quới", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh"}	[{"size": "M", "price": 220000, "title": "Black biker jacket", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1551028719-00167b16eac5-3.jpg", "condition": "GOOD", "productId": "93294b02-c287-41f4-8ad8-f59d82a70a20", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-21 09:36:54.099+00	\N
0b605cb3-1c13-41e5-8bbd-bf4503ff2b76	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-5475FF27C9	0	\N	2026-12-24 09:36:54.099+00	61b7e8f5-bc91-4f2b-bce1-c933139a93f1	\N	6088d6ac-b71f-431a-b6dd-8c2807c7baa1	COD	\N	f	2026-12-21 09:36:54.099+00	\N	\N	afd3a346-b88b-4e09-936c-53b8be416978	f500d3c3-843b-47df-98b7-0aa9e5623f9d	The Vintage Edit	delivered	220000	25000	245000	{"phone": "0902223344", "wardCode": "90768", "wardName": "Phường An Khánh", "provinceId": 202, "addressLine": "158 An Khánh", "provinceName": "Hồ Chí Minh", "recipientName": "Linh Nguyễn"}	[{"size": "EU 40", "price": 220000, "title": "Brown lace-up sneakers", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1549298916-b41d501d3772-4.jpg", "condition": "GOOD", "productId": "24ad1572-6cbd-4e3d-9b96-7716397be254", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-21 09:36:54.099+00	\N
c7868818-d6ff-4298-aaba-c2385f0e3238	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-F30C47E4D4	0	\N	2026-12-24 09:36:54.099+00	0138bfbc-b97f-4b63-ba06-e83127d9b9ed	\N	3bb3e914-9e95-44f3-8033-d817f701a148	COD	\N	f	2026-12-21 09:36:54.099+00	\N	\N	afd3a346-b88b-4e09-936c-53b8be416978	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	Little Wardrobe	delivered	220000	25000	245000	{"phone": "0902223344", "wardCode": "90768", "wardName": "Phường An Khánh", "provinceId": 202, "addressLine": "158 An Khánh", "provinceName": "Hồ Chí Minh", "recipientName": "Linh Nguyễn"}	[{"size": "M", "price": 220000, "title": "Blue floral summer dress", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1760097679488-f808c6aca11d-2.jpg", "condition": "GOOD", "productId": "bce92774-ce2d-470b-8e5b-4aeebd2248d5", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-21 09:36:54.099+00	\N
6a6a5775-1584-4737-b5d3-745f7b5bac7e	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-99E1B65C41	0	\N	2026-12-24 09:36:54.099+00	192ce3fb-8d92-4699-81b9-50b716e6ddda	\N	b7630380-ef2d-44fc-af90-755dfcb9859f	COD	\N	f	2026-12-21 09:36:54.099+00	\N	\N	cc5a7039-5f19-40c8-99fb-babaf61d1e67	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	Little Wardrobe	delivered	220000	25000	245000	{"phone": "0901112233", "wardCode": "1A0508", "wardName": "Phường Yên Phụ", "provinceId": 201, "addressLine": "18 Yên Phụ", "provinceName": "Hà Nội", "recipientName": "Seed Admin"}	[{"size": "M", "price": 220000, "title": "Black biker jacket", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1551028719-00167b16eac5-3.jpg", "condition": "GOOD", "productId": "3c1b5b7d-2048-4ddc-ae68-6422bf8c01c8", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-21 09:36:54.099+00	\N
9a6c2b7e-168f-4915-ba7b-a08e0ac2cae8	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-054FD02652	0	\N	2026-12-24 09:36:54.099+00	5dd23e9d-24aa-4ce6-88e0-dc944fc5a0c7	\N	3bd9a5d2-6096-41da-88aa-bdcc3bee473e	COD	\N	f	2026-12-21 09:36:54.099+00	\N	\N	2799ec6a-9fd8-4533-9cac-681630bc215a	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	Little Wardrobe	delivered	220000	25000	245000	{"phone": "0903334455", "wardCode": "21620", "wardName": "Phường 28", "provinceId": 202, "addressLine": "88 Bình Quới", "provinceName": "Hồ Chí Minh", "recipientName": "Tuấn Trần"}	[{"size": "One size", "price": 220000, "title": "Cream open-knit poncho", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1434389677669-e08b4cac3105-0.jpg", "condition": "GOOD", "productId": "77e1534c-32ea-4cfe-a86a-a5d0e6e8d86f", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-21 09:36:54.099+00	\N
cb7bc3d0-131b-4491-81b5-617d57cbb867	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-014B521B32	0	\N	\N	1ae29c02-ae3a-4db3-92a9-6b0f068e6fd9	\N	6653937c-8172-4768-ba74-7f8f9c56710c	PAYOS	\N	f	\N	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	Little Wardrobe	cancelled	2500000	30000	2530000	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "One size", "price": 2500000, "title": "Navy everyday backpack", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1553062407-98eeb64c6a62-5.jpg", "condition": "GOOD", "productId": "faa33348-0ad3-4c57-91b1-9a0c0fb69cce", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-14 09:36:54.07+00	\N
e6d934b1-4a4d-470f-8528-27fc989b58fd	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-02403789EB	0	\N	2026-12-19 09:36:54.065+00	37f298b5-d719-4c19-8e2f-6fa058ff9570	\N	649ef8b8-0a4a-435b-9bb9-5dc825caa0ea	COD	\N	f	2026-12-16 09:36:54.065+00	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	returns	200000	30000	230000	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "price": 200000, "title": "Black biker jacket", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1551028719-00167b16eac5-3.jpg", "condition": "GOOD", "productId": "52dcfa3f-7572-42f7-9997-e7edb645fee8", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-16 09:36:54.065+00	\N
0db2fac3-68d5-4ed5-9d65-c3534ae6182d	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-E1BFC8A3D3	0	\N	2026-12-16 09:36:54.072+00	ad4bb088-978d-4b7c-932b-b07ed2bab41b	\N	b4b59d81-cc67-4b4a-8333-9ce0602c52a7	COD	\N	f	2026-12-13 09:36:54.072+00	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	dispute	200000	30000	230000	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "One size", "price": 200000, "title": "Cream open-knit poncho", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1434389677669-e08b4cac3105-0.jpg", "condition": "GOOD", "productId": "b0b2fe87-33da-4b93-8cd0-e235af7141a6", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-13 09:36:54.071+00	\N
56ea36dd-8223-4920-b887-7b5dfbe6ae0c	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-7C09ECFCA2	0	\N	\N	2f798ba8-12ff-43b7-9734-f3f9e4a92bd8	\N	b829070c-0706-4995-823b-b8fad1311ac0	COD	\N	f	\N	\N	\N	446ce7ce-042c-4314-9ad3-7180166867a7	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	cancelled	2000	30000	32000	{"phone": "0905556677", "wardCode": "20101", "wardName": "Phường Bến Nghé", "districtId": 1442, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "42 Nguyễn Huệ", "addressLine2": null, "districtName": "Quận 1", "provinceName": "Hồ Chí Minh", "recipientName": "Hoàng Nam", "deliveryInstructions": null}	[{"size": "One size", "price": 2000, "title": "Cream open-knit poncho", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1434389677669-e08b4cac3105-0.jpg", "condition": "GOOD", "productId": "b970aade-df56-45f3-bcd5-7721c4ab90f0", "shippingPackage": {"widthCm": 18, "heightCm": 4, "lengthCm": 24, "weightGrams": 350}}]	300	2026-12-21 08:36:54.138+00	\N
c0470d4e-92e4-4857-bbf1-62451ad06c5e	2026-12-21 09:36:53.714905	2026-12-21 14:51:51.649451	RW-91D5874750	0	\N	2026-12-24 09:36:54.099+00	b2819c21-401d-42db-b2b7-1459fb6ef884	\N	23193a0f-9e80-4b77-9570-3a56b99d331c	COD	\N	f	2026-12-21 09:36:54.099+00	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	Little Wardrobe	dispute	220000	25000	245000	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "provinceId": 202, "addressLine": "123 Bình Quới", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh"}	[{"size": "EU 40", "price": 220000, "title": "Brown lace-up sneakers", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1549298916-b41d501d3772-4.jpg", "condition": "GOOD", "productId": "028ec013-cf27-4976-8897-5455c1b5dc9c", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-21 09:36:54.099+00	\N
7b29c15f-b0f0-470c-a5d4-253cb2a79f8a	2026-12-21 09:36:53.714905	2026-12-22 09:32:40.067746	RW-82AF19B4B8	0	\N	2026-12-22 09:36:54.059+00	25b3de11-b436-4599-b53b-a8b78a2014a8	\N	c3b667d3-00ec-4452-af5c-80690ce437d7	COD	\N	f	2026-12-19 09:36:54.059+00	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	completed	200000	30000	230000	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "One size", "price": 200000, "title": "Cream open-knit poncho", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1434389677669-e08b4cac3105-0.jpg", "condition": "GOOD", "productId": "460d719f-ed69-440b-a9cb-24a26c6f1083", "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-19 09:36:54.058+00	\N
d045eb69-4038-4d26-8c18-7e3da792948d	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-EF23FF7AAC	0	\N	\N	e0e4d479-a5c7-4d70-b2ed-fa5729b93c24	\N	26db4084-9a2c-4154-a75f-26051bc8b3c5	COD	\N	f	\N	\N	\N	446ce7ce-042c-4314-9ad3-7180166867a7	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	cancelled	2000	30000	32000	{"phone": "0905556677", "wardCode": "20101", "wardName": "Phường Bến Nghé", "districtId": 1442, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "42 Nguyễn Huệ", "addressLine2": null, "districtName": "Quận 1", "provinceName": "Hồ Chí Minh", "recipientName": "Hoàng Nam", "deliveryInstructions": null}	[{"size": "One size", "price": 2000, "title": "Cream open-knit poncho", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1434389677669-e08b4cac3105-0.jpg", "condition": "GOOD", "productId": "b970aade-df56-45f3-bcd5-7721c4ab90f0", "shippingPackage": {"widthCm": 18, "heightCm": 4, "lengthCm": 24, "weightGrams": 350}}]	300	2026-12-21 07:36:54.139+00	\N
2aed9208-3831-4a2c-85e8-a4afab5e2505	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-141A580CB0	0	\N	\N	439b6565-a79f-41c5-9577-3fa9f4a86938	\N	3cabdd61-be14-4385-bc82-28811e2dac37	COD	\N	f	\N	\N	\N	446ce7ce-042c-4314-9ad3-7180166867a7	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	cancelled	2000	30000	32000	{"phone": "0905556677", "wardCode": "20101", "wardName": "Phường Bến Nghé", "districtId": 1442, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "42 Nguyễn Huệ", "addressLine2": null, "districtName": "Quận 1", "provinceName": "Hồ Chí Minh", "recipientName": "Hoàng Nam", "deliveryInstructions": null}	[{"size": "One size", "price": 2000, "title": "Cream open-knit poncho", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1434389677669-e08b4cac3105-0.jpg", "condition": "GOOD", "productId": "b970aade-df56-45f3-bcd5-7721c4ab90f0", "shippingPackage": {"widthCm": 18, "heightCm": 4, "lengthCm": 24, "weightGrams": 350}}]	300	2026-12-21 06:36:54.14+00	\N
180565d7-c966-4fd8-bc07-632d98d307ef	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-B11DDE4264	0	\N	\N	66b142df-388f-456e-8262-b90c066b1d21	\N	d34d19e5-6f73-46aa-a101-630087fcbc41	COD	\N	f	\N	\N	\N	446ce7ce-042c-4314-9ad3-7180166867a7	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	cancelled	2000	30000	32000	{"phone": "0905556677", "wardCode": "20101", "wardName": "Phường Bến Nghé", "districtId": 1442, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "42 Nguyễn Huệ", "addressLine2": null, "districtName": "Quận 1", "provinceName": "Hồ Chí Minh", "recipientName": "Hoàng Nam", "deliveryInstructions": null}	[{"size": "One size", "price": 2000, "title": "Cream open-knit poncho", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1434389677669-e08b4cac3105-0.jpg", "condition": "GOOD", "productId": "b970aade-df56-45f3-bcd5-7721c4ab90f0", "shippingPackage": {"widthCm": 18, "heightCm": 4, "lengthCm": 24, "weightGrams": 350}}]	300	2026-12-21 05:36:54.14+00	\N
63d0470e-679a-422f-aa23-0fa8c9553652	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	RW-41351ED259	0	\N	\N	0d7f685d-d15b-441b-90e0-63d9cc32a7f9	\N	8c4367fa-1f28-4ad8-adb6-2dc04dfc6bb6	COD	\N	f	\N	\N	\N	446ce7ce-042c-4314-9ad3-7180166867a7	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	cancelled	2000	30000	32000	{"phone": "0905556677", "wardCode": "20101", "wardName": "Phường Bến Nghé", "districtId": 1442, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "42 Nguyễn Huệ", "addressLine2": null, "districtName": "Quận 1", "provinceName": "Hồ Chí Minh", "recipientName": "Hoàng Nam", "deliveryInstructions": null}	[{"size": "One size", "price": 2000, "title": "Cream open-knit poncho", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1434389677669-e08b4cac3105-0.jpg", "condition": "GOOD", "productId": "b970aade-df56-45f3-bcd5-7721c4ab90f0", "shippingPackage": {"widthCm": 18, "heightCm": 4, "lengthCm": 24, "weightGrams": 350}}]	300	2026-12-21 04:36:54.141+00	\N
c86f5e37-bfdd-4abb-8573-675345240b09	2026-12-21 09:42:13.698948	2026-12-21 09:42:24.569681	RW-3BC8BD1EE4	0	a1396d0c-f61e-4001-b080-3764c7a89032	\N	f94b898e-15a7-49ad-bab3-77c2e3bb085e	\N	de20b13d-be60-4be0-9d72-74d64564b623	WALLET	\N	f	\N	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	cancelled	2000	20900	22900	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "color": "Blue", "price": 2000, "title": "Blue floral summer dress", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1760097679488-f808c6aca11d-2.jpg", "condition": "GOOD", "productId": "41c8c280-2c0c-4e78-8c7c-313653556234", "coinDiscount": 0, "shippingPackage": {"widthCm": 25, "heightCm": 10, "lengthCm": 32, "weightGrams": 1400}}]	300	2026-12-22 09:42:13.732+00	\N
605b5546-be05-4df9-b094-29950e19bc38	2026-12-21 10:02:29.503628	2026-12-21 10:05:24.858132	RW-CD048F9246	26000	4c8567a7-7bbf-4e09-9a6d-ee3b4914cd17	\N	4913a5a9-ba78-4597-af9c-983ba3c1092f	\N	461f4a24-e405-4a67-afcf-d0727023813b	WALLET	\N	f	\N	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	cancelled	260000	20900	254900	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "EU 40", "color": "Brown", "price": 260000, "title": "Brown lace-up sneakers", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1549298916-b41d501d3772-22.jpg", "condition": "GOOD", "productId": "fa5c35fd-2732-4669-8983-bdc0f9177948", "coinDiscount": 26000, "shippingPackage": {"widthCm": 25, "heightCm": 10, "lengthCm": 32, "weightGrams": 1400}}]	300	2026-12-22 10:02:29.531+00	\N
cf30b34e-83b3-4175-b11c-da09ea13af6b	2026-12-21 10:01:55.3331	2026-12-21 10:16:55.52894	RW-406D1DF4BF	98000	828522a4-931b-4fa0-9dad-271beae2da88	\N	4588a779-8723-41a1-a50e-bb9b7459ac4f	\N	ceb7c4bc-b465-4ca5-aada-959ed25707d8	WALLET	\N	f	\N	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	f500d3c3-843b-47df-98b7-0aa9e5623f9d	The Vintage Edit	cancelled	980000	20900	902900	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "color": "Blue", "price": 980000, "title": "Classic denim jeans", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1542272604-787c3835535d-7.jpg", "condition": "GOOD", "productId": "072f4f94-20ed-466c-8e1c-a0467c0bcd89", "coinDiscount": 98000, "shippingPackage": {"widthCm": 25, "heightCm": 10, "lengthCm": 32, "weightGrams": 1400}}]	300	2026-12-22 10:01:55.36+00	\N
b19d50d5-089a-4f0f-acb1-16f4e5cecf14	2026-12-21 13:01:38.54519	2026-12-21 13:43:06.578293	RW-2C37D2894C	0	3edc11b6-bd2b-4277-844c-68e5479ee660	\N	91fb77b0-4659-4505-a7d0-8b4c914be58c	\N	384611da-b5fd-4c21-a073-2277dc627b12	WALLET	\N	f	\N	2026-12-21 13:43:06.582+00	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	returns	200000	20900	220900	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "One size", "color": "Cream", "price": 200000, "title": "Cream open-knit poncho", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1434389677669-e08b4cac3105-order-0-pending.jpg", "condition": "GOOD", "productId": "f5e6d9d5-6ee1-4843-bf1d-7d7d4926e1f6", "coinDiscount": 0, "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}]	300	2026-12-22 13:01:38.551+00	\N
6d450e19-6c9e-418a-bb8e-c212135ae223	2026-12-21 12:41:10.069761	2026-12-21 14:19:29.429906	RW-F6B0F76793	0	01cbe5ac-07cc-4d7c-83bf-5593add40cd4	2026-12-24 12:45:22.487+00	fa8f1145-20b6-45e1-a67a-53763ad511ae	\N	ea5b173e-a54c-4644-8894-1891b6f9031b	WALLET	\N	f	2026-12-21 12:45:22.487+00	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	completed	260000	20900	280900	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "EU 40", "color": "Brown", "price": 260000, "title": "Brown lace-up sneakers", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1549298916-b41d501d3772-22.jpg", "condition": "GOOD", "productId": "fa5c35fd-2732-4669-8983-bdc0f9177948", "coinDiscount": 0, "shippingPackage": {"widthCm": 25, "heightCm": 10, "lengthCm": 32, "weightGrams": 1400}}]	300	2026-12-22 12:41:10.076+00	\N
acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee	2026-12-21 14:54:32.968181	2026-12-21 15:02:29.264736	RW-2F716DE4F5	0	2c4c0f28-8e1f-49cf-8400-e85fe2672cb9	2026-12-24 14:55:38.791+00	2c90fd8b-2b6e-4d41-b541-a1d6500876bf	\N	13e44783-8f8a-4cb3-acba-b6c77cb9ebd3	WALLET	\N	f	2026-12-21 14:55:38.791+00	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	delivered	2000	20900	22900	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "One size", "color": "Cream", "price": 2000, "title": "Cream open-knit poncho", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1434389677669-e08b4cac3105-0.jpg", "condition": "GOOD", "productId": "b970aade-df56-45f3-bcd5-7721c4ab90f0", "coinDiscount": 0, "shippingPackage": {"widthCm": 18, "heightCm": 4, "lengthCm": 24, "weightGrams": 350}}]	300	2026-12-22 14:54:32.985+00	\N
fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	2026-12-21 15:41:24.802204	2026-12-21 15:51:59.346699	RW-BD0ED5809C	0	b509f718-46ea-4d46-a1bb-54b0ec62eea6	2026-12-24 15:42:06.088+00	f3f3f61c-2984-46c3-bc46-f033bc5344fa	\N	9596076a-829b-433f-bfef-bdb75ce21342	WALLET	\N	f	2026-12-21 15:42:06.088+00	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	completed	145000	20900	165900	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "color": "Blue", "price": 145000, "title": "Blue floral summer dress", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1760097679488-f808c6aca11d-20.jpg", "condition": "GOOD", "productId": "e3c8cb27-8b9e-4f78-909a-16456ca49d33", "coinDiscount": 0, "shippingPackage": {"widthCm": 18, "heightCm": 4, "lengthCm": 24, "weightGrams": 350}}]	300	2026-12-22 15:41:24.827+00	\N
2d7c4963-ba82-4303-98eb-80a01c5f9af1	2026-12-21 15:53:33.179412	2026-12-21 15:55:12.240794	RW-C6C95F9F65	0	fae93a8e-fa4c-4371-b239-a21e751f6b22	2026-12-24 15:54:35.681+00	eb94d5ca-30d9-442b-9c11-e779f44402c0	\N	63713944-7c15-447f-908a-f1ca865be067	WALLET	\N	f	2026-12-21 15:54:35.681+00	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	delivered	1850000	43350	1893350	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "color": "Blue", "price": 1850000, "title": "Classic denim jeans", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1542272604-787c3835535d-19.jpg", "condition": "GOOD", "productId": "bf196224-50e4-499f-bc84-56aacd39815b", "coinDiscount": 0, "shippingPackage": {"widthCm": 32, "heightCm": 18, "lengthCm": 42, "weightGrams": 4200}}]	300	2026-12-22 15:53:33.202+00	\N
0acaa616-7536-4b2d-9cf7-28ff33052791	2026-12-21 16:13:59.354807	2026-12-21 16:21:15.147075	RW-0F84BCAF12	0	\N	2026-12-24 16:19:00.407+00	f7b784b9-d539-4bb4-a958-f1d04eff157b	\N	2064bca8-0fc8-4396-8516-15451ae3e5fc	COD	2026-12-23 16:15:12.475+00	f	2026-12-21 16:19:00.407+00	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	completed	340000	20900	360900	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "One size", "color": "Navy", "price": 340000, "title": "Navy everyday backpack", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1553062407-98eeb64c6a62-23.jpg", "condition": "GOOD", "productId": "461f3ba0-032e-4751-9370-645753e37700", "coinDiscount": 0, "shippingPackage": {"widthCm": 28, "heightCm": 14, "lengthCm": 38, "weightGrams": 2600}}]	300	2026-12-22 16:13:59.379+00	\N
5f4bf97d-2621-4a71-a0a9-bbc328454ad5	2026-12-21 16:35:18.497726	2026-12-21 16:36:01.509501	RW-AB30F5FB0A	0	\N	2026-12-24 16:36:01.532+00	d93a0eec-af5d-4894-a94b-69913d9a8d19	\N	9c00948a-3616-49ae-b9c3-2d3d8f94560d	COD	2026-12-23 16:35:28.321+00	f	2026-12-21 16:36:01.532+00	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	delivered	2000	20900	22900	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "One size", "color": "Navy", "price": 2000, "title": "Navy everyday backpack", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1553062407-98eeb64c6a62-5.jpg", "condition": "GOOD", "productId": "16450d4e-a143-4342-bfc6-d1124145a630", "coinDiscount": 0, "shippingPackage": {"widthCm": 18, "heightCm": 4, "lengthCm": 24, "weightGrams": 350}}]	300	2026-12-22 16:35:18.525+00	\N
76088b72-c5fc-4d8d-819d-a9b50a361b21	2026-12-21 16:56:48.941967	2026-12-21 17:07:21.53355	RW-FB01D41EB1	0	\N	2026-12-21 17:06:21.57+00	b49bbb7e-3787-4496-8b15-61a779c5e6f4	\N	336d12b5-0623-43c8-a58a-b03fd48e4147	COD	2026-12-23 16:56:55.844+00	f	2026-12-18 17:06:21.57+00	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	completed	2000	34100	36100	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "EU 40", "color": "Brown", "price": 2000, "title": "Brown lace-up sneakers", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1549298916-b41d501d3772-4.jpg", "condition": "GOOD", "productId": "339f3c54-e409-4950-9ce6-6fcdc4422b01", "coinDiscount": 0, "shippingPackage": {"widthCm": 32, "heightCm": 18, "lengthCm": 42, "weightGrams": 4200}}]	300	2026-12-22 16:56:48.971+00	\N
7f65c56f-4add-4391-8e0e-95d45fb8194c	2026-12-21 16:16:03.604468	2026-12-21 17:26:41.584536	RW-22DE39482D	0	645eb636-2199-4236-b742-95d22397baad	2026-12-24 17:22:05.822+00	2cb8fefa-a483-4b0a-9664-65a0e9bfb261	\N	aef43c8b-90c9-4664-8347-7545f669d78f	WALLET	\N	f	2026-12-21 17:22:05.822+00	\N	\N	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	delivered	2000	20900	22900	{"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}	[{"size": "M", "color": "Blue", "price": 2000, "title": "Classic denim jeans", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1542272604-787c3835535d-1.jpg", "condition": "GOOD", "productId": "a0e9ad74-2642-4a7d-b971-d37277e43cae", "coinDiscount": 0, "shippingPackage": {"widthCm": 22, "heightCm": 6, "lengthCm": 28, "weightGrams": 750}}]	300	2026-12-22 16:16:03.63+00	\N
567e52a1-f8c4-4bf7-bfb4-af4a31645b57	2026-12-10 00:42:06.454	2026-12-10 00:42:06.454	RW-CODBOOM01	0	\N	\N	b5a612d8-4b18-4730-bf8c-0c4d5552ae7a	\N	\N	COD	\N	f	\N	2026-12-11 17:42:06.454+00	\N	446ce7ce-042c-4314-9ad3-7180166867a7	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	cancelled	180000	22000	202000	{"phone": "0909123456", "addressLine": "123 Võ Văn Ngân, Thủ Đức, TP.HCM", "recipientName": "Hoàng Nam"}	[{"size": "M", "price": 180000, "title": "Demo COD item #1", "coverUrl": null, "condition": "GOOD", "productId": "fcc1406d-e1c4-4ef3-8958-edcd522b1a3f", "shippingPackage": null}]	300	2026-12-09 17:42:06.454+00	\N
17b3d268-90a6-46b5-a85d-1d9a32ceaa37	2026-12-13 00:42:06.454	2026-12-13 00:42:06.454	RW-CODBOOM02	0	\N	\N	c3c0ea55-d549-4bc4-9d95-4d9f439983bf	\N	\N	COD	\N	f	\N	2026-12-14 17:42:06.454+00	\N	446ce7ce-042c-4314-9ad3-7180166867a7	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	cancelled	180000	22000	202000	{"phone": "0909123456", "addressLine": "123 Võ Văn Ngân, Thủ Đức, TP.HCM", "recipientName": "Hoàng Nam"}	[{"size": "M", "price": 180000, "title": "Demo COD item #2", "coverUrl": null, "condition": "GOOD", "productId": "12a7e672-4d35-49c3-9deb-a9978a8b18fb", "shippingPackage": null}]	300	2026-12-12 17:42:06.454+00	\N
d3e7dfa4-c2ff-4fda-80d7-93946da21a22	2026-12-16 00:42:06.454	2026-12-16 00:42:06.454	RW-CODBOOM03	0	\N	\N	3efbdd0a-d136-44cf-baa3-2a5cf03bb45d	\N	\N	COD	\N	f	\N	2026-12-17 17:42:06.454+00	\N	446ce7ce-042c-4314-9ad3-7180166867a7	3922d2c3-2b44-409d-a995-5a51bb404b02	Second Story	cancelled	180000	22000	202000	{"phone": "0909123456", "addressLine": "123 Võ Văn Ngân, Thủ Đức, TP.HCM", "recipientName": "Hoàng Nam"}	[{"size": "M", "price": 180000, "title": "Demo COD item #3", "coverUrl": null, "condition": "GOOD", "productId": "9ab679df-03b3-40d2-8782-a8a2d11a1a74", "shippingPackage": null}]	300	2026-12-15 17:42:06.454+00	\N
\.


--
-- Data for Name: outbox_events; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.outbox_events (id, "createdAt", "updatedAt", event_type, resource_id, payload, status) FROM stdin;
0a7ee04e-4337-4f15-9db5-e4944459ed89	2026-12-21 09:36:53.714905	2026-12-21 09:36:54.986533	chat_message.created	5186cb9d-1bb4-4c8e-86a9-307a40542a49	{"shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "senderId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "messageId": "f1712caf-d478-460e-ab77-0209ab81b322", "conversationId": "5186cb9d-1bb4-4c8e-86a9-307a40542a49"}	enqueued
ddf25594-b6a0-4bf1-9c16-b310c3aaf5c1	2026-12-21 09:36:53.714905	2026-12-21 09:36:54.986533	chat_message.created	10369a5e-f9be-494f-8067-0911f643f04d	{"shopId": "f500d3c3-843b-47df-98b7-0aa9e5623f9d", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "senderId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "messageId": "05f76b05-9d60-4bdd-805f-b40b7b6b3f6d", "conversationId": "10369a5e-f9be-494f-8067-0911f643f04d"}	enqueued
38d309a4-d888-4c0d-b1bc-706973f5847a	2026-12-21 09:36:53.714905	2026-12-21 09:36:54.986533	chat_message.created	990661b6-2cf6-48d4-971f-df0fc8f91ba8	{"shopId": "b960e5ba-99ca-4c33-a181-6d6b1cc620b3", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "senderId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "messageId": "a3ba4c98-76e8-4f4d-8c0e-86312231b424", "conversationId": "990661b6-2cf6-48d4-971f-df0fc8f91ba8"}	enqueued
994ed33f-f80d-42f9-b1f1-c6e35377a55f	2026-12-21 09:42:13.698948	2026-12-21 09:42:14.987289	order.created	c86f5e37-bfdd-4abb-8573-675345240b09	{"shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "c86f5e37-bfdd-4abb-8573-675345240b09"}	enqueued
dd0ea969-f22d-481b-9bb9-8655daba3bc7	2026-12-21 09:42:24.569681	2026-12-21 09:42:24.985544	order.updated	c86f5e37-bfdd-4abb-8573-675345240b09	{"action": "BUYER_CANCELLED", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "c86f5e37-bfdd-4abb-8573-675345240b09", "orderEventId": "62be0379-faea-47f3-aaf8-de937d3adaf5"}	enqueued
0c592aaf-b4c8-42b8-aa72-7a109ca4ff2f	2026-12-21 09:47:29.424346	2026-12-21 09:47:29.986016	order.updated	8204ad24-9f8e-472c-80b4-6d9a6a94d7e8	{"action": "BUYER_CANCELLED", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "8204ad24-9f8e-472c-80b4-6d9a6a94d7e8", "orderEventId": "35ef5db1-f9a8-47ca-ae18-18fa91ab2c56"}	enqueued
37b522a8-ecd6-4085-90ad-bddb513470c6	2026-12-21 09:47:50.031441	2026-12-21 09:47:54.986336	order.updated	eec9d25e-e4ba-4bd4-b0e2-edce70c5c3ca	{"action": "CANCEL_APPROVED", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "eec9d25e-e4ba-4bd4-b0e2-edce70c5c3ca", "orderEventId": "083d7927-dc7e-4952-99c6-80c95b364827"}	enqueued
67a6b674-ab70-41bb-9624-5f498ff81cf1	2026-12-21 10:01:55.3331	2026-12-21 10:01:59.982447	order.created	cf30b34e-83b3-4175-b11c-da09ea13af6b	{"shopId": "f500d3c3-843b-47df-98b7-0aa9e5623f9d", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "cf30b34e-83b3-4175-b11c-da09ea13af6b"}	enqueued
d07dbc4b-cd41-4b43-9f14-955b02cbbdcb	2026-12-21 10:02:29.503628	2026-12-21 10:02:29.98285	order.created	605b5546-be05-4df9-b094-29950e19bc38	{"shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "605b5546-be05-4df9-b094-29950e19bc38"}	enqueued
6733fbdd-b60d-417b-a888-112048f1fd29	2026-12-21 10:05:24.858132	2026-12-21 10:05:24.981482	order.updated	605b5546-be05-4df9-b094-29950e19bc38	{"action": "REJECTED", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "605b5546-be05-4df9-b094-29950e19bc38", "orderEventId": "b2dd5646-f8bf-4caf-a38e-3b2031659694"}	enqueued
534cda0a-0ef7-489c-97f0-7ac23d635f06	2026-12-21 10:16:55.52894	2026-12-21 10:16:59.98097	order.updated	cf30b34e-83b3-4175-b11c-da09ea13af6b	{"action": "BUYER_CANCELLED", "shopId": "f500d3c3-843b-47df-98b7-0aa9e5623f9d", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "cf30b34e-83b3-4175-b11c-da09ea13af6b", "orderEventId": "84d7f740-eb88-4494-9e78-5fa035e2b997"}	enqueued
06f57066-3bd2-4d6b-89a0-5dfa33bdbcc0	2026-12-21 12:41:10.069761	2026-12-21 12:41:15.001444	order.created	6d450e19-6c9e-418a-bb8e-c212135ae223	{"shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "6d450e19-6c9e-418a-bb8e-c212135ae223"}	enqueued
ddf68e73-7a37-477c-9ccf-8b0b9c16d871	2026-12-21 12:41:29.503622	2026-12-21 12:41:30.001266	order.updated	6d450e19-6c9e-418a-bb8e-c212135ae223	{"action": "ACCEPTED", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "6d450e19-6c9e-418a-bb8e-c212135ae223", "orderEventId": "c2b0e5ea-5579-418f-b0f2-4b871ec04835"}	enqueued
664499ac-6cdc-4a09-ac62-ad04e7b27b92	2026-12-21 12:42:19.055255	2026-12-21 12:42:20.003918	order.updated	6d450e19-6c9e-418a-bb8e-c212135ae223	{"action": "SHIPPING", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "6d450e19-6c9e-418a-bb8e-c212135ae223", "orderEventId": "0cf19376-c9a8-468d-a4a1-4ed393fb83de"}	enqueued
75ea589f-9bfb-410e-bcba-5a881569201c	2026-12-21 12:45:22.48442	2026-12-21 12:45:25.002975	order.updated	6d450e19-6c9e-418a-bb8e-c212135ae223	{"action": "DELIVERED", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "6d450e19-6c9e-418a-bb8e-c212135ae223", "orderEventId": "393f9d58-33af-4fa4-b1e4-2c15dd6f3843"}	enqueued
be23506f-f5ab-4904-88ab-f4ff3cbd6b8b	2026-12-21 13:01:38.54519	2026-12-21 13:01:40.002402	order.created	b19d50d5-089a-4f0f-acb1-16f4e5cecf14	{"shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "b19d50d5-089a-4f0f-acb1-16f4e5cecf14"}	enqueued
9cafecbc-5afe-486a-85bc-8c424912fd61	2026-12-21 13:26:24.809071	2026-12-21 13:26:25.001981	order.updated	b19d50d5-089a-4f0f-acb1-16f4e5cecf14	{"action": "ACCEPTED", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "b19d50d5-089a-4f0f-acb1-16f4e5cecf14", "orderEventId": "3d74ef80-09fe-4306-bfe8-7ad2bf2787eb"}	enqueued
0bfc575b-2893-4fda-b4c2-ee236864bf6e	2026-12-21 13:40:55.243325	2026-12-21 13:41:00.000047	order.updated	b19d50d5-089a-4f0f-acb1-16f4e5cecf14	{"action": "SHIPPING", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "b19d50d5-089a-4f0f-acb1-16f4e5cecf14", "orderEventId": "b91642ca-8428-4607-be00-5a4a7dc83ab2"}	enqueued
15b1aaf8-be99-4b24-b499-623aca5843a7	2026-12-21 13:43:06.578293	2026-12-21 13:43:10.001893	order.updated	b19d50d5-089a-4f0f-acb1-16f4e5cecf14	{"action": "RETURNING", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "b19d50d5-089a-4f0f-acb1-16f4e5cecf14", "orderEventId": "ea7b170c-ade6-4f99-8626-6d180244626a"}	enqueued
93ca6aa7-c4c2-4d11-844d-d4b4901745df	2026-12-21 13:54:25.395148	2026-12-21 13:54:30.000307	dispute.updated	805bd7fc-db09-4175-b78f-f075c6b956ab	{"event": "opened:20d56eeb-7771-428c-935d-68c0e76e6c13", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "6d450e19-6c9e-418a-bb8e-c212135ae223", "sendEmail": false, "disputeCaseId": "805bd7fc-db09-4175-b78f-f075c6b956ab", "includeAdmins": true}	enqueued
ce5b96c4-d569-4370-982f-0c8702201f19	2026-12-21 14:18:05.640385	2026-12-21 14:18:09.998299	dispute.updated	805bd7fc-db09-4175-b78f-f075c6b956ab	{"event": "withdrawn:20d56eeb-7771-428c-935d-68c0e76e6c13", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "6d450e19-6c9e-418a-bb8e-c212135ae223", "sendEmail": true, "disputeCaseId": "805bd7fc-db09-4175-b78f-f075c6b956ab", "includeAdmins": false}	enqueued
2aa67f57-ba6d-4282-ae64-a5ad1e455246	2026-12-21 14:19:29.429906	2026-12-21 14:19:29.998397	order.updated	6d450e19-6c9e-418a-bb8e-c212135ae223	{"action": "RECEIPT_CONFIRMED", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "6d450e19-6c9e-418a-bb8e-c212135ae223", "orderEventId": "0373560f-ab97-4d88-938c-7bb4d6ae7df1"}	enqueued
b168c51e-d71e-4977-9fd1-344aa4c4e0c2	2026-12-21 16:58:01.823812	2026-12-21 16:58:04.981606	order.updated	76088b72-c5fc-4d8d-819d-a9b50a361b21	{"action": "RECEIPT_CONFIRMED", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "76088b72-c5fc-4d8d-819d-a9b50a361b21", "orderEventId": "41c183e5-f4d3-4f8d-b214-d6a885989b8c"}	enqueued
46172517-8d86-44b4-8962-947b526c2b2b	2026-12-21 14:21:51.695037	2026-12-21 14:21:54.998087	dispute.updated	a03480ff-927f-49c2-8a0d-091878fa135a	{"event": "seller-accepted:2f2fa94d-577f-41a6-ab5e-cc02f253662d", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "7b29c15f-b0f0-470c-a5d4-253cb2a79f8a", "sendEmail": true, "disputeCaseId": "a03480ff-927f-49c2-8a0d-091878fa135a", "includeAdmins": false}	enqueued
65f17099-2a1c-4cd6-8285-d4a589ece90f	2026-12-21 14:21:51.695037	2026-12-21 14:21:54.998087	dispute.updated	a03480ff-927f-49c2-8a0d-091878fa135a	{"event": "refunded:3e484814-66cd-473a-8cf8-dbe4a1eece6d", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "7b29c15f-b0f0-470c-a5d4-253cb2a79f8a", "sendEmail": true, "disputeCaseId": "a03480ff-927f-49c2-8a0d-091878fa135a", "includeAdmins": false}	enqueued
ca4b94f8-4f55-4932-b36b-1a081052bd39	2026-12-21 14:51:51.649451	2026-12-21 14:51:54.995492	dispute.updated	8365101f-54bc-4d53-9727-ef17b89ad592	{"event": "opened:f15649fe-54cb-4100-b5ee-b68a44b3a1f4", "shopId": "b960e5ba-99ca-4c33-a181-6d6b1cc620b3", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "c0470d4e-92e4-4857-bbf1-62451ad06c5e", "sendEmail": false, "disputeCaseId": "8365101f-54bc-4d53-9727-ef17b89ad592", "includeAdmins": true}	enqueued
45f94bf9-f90d-4ab9-b3d7-3fc98ad649c0	2026-12-21 14:54:32.968181	2026-12-21 14:54:34.995228	order.created	acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee	{"shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee"}	enqueued
3f6dcec4-3ae6-417e-ab3c-04aa57e4b975	2026-12-21 14:55:23.395658	2026-12-21 14:55:24.99456	order.updated	acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee	{"action": "ACCEPTED", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee", "orderEventId": "f339d611-b555-43e5-9369-f1fd2ba83fc1"}	enqueued
f6727fbe-6ab1-42b7-86a7-39943aae755b	2026-12-21 14:55:33.626631	2026-12-21 14:55:34.994829	order.updated	acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee	{"action": "SHIPPING", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee", "orderEventId": "f41e8301-658b-4bda-bce6-cdbbc0f9920e"}	enqueued
21d00ca1-291e-4ff8-8fe5-965dba0fd3b1	2026-12-21 14:55:38.780164	2026-12-21 14:55:39.995953	order.updated	acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee	{"action": "DELIVERED", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee", "orderEventId": "3bb8968a-7e7e-4cd0-a0c4-4f634f685740"}	enqueued
e288f988-9ae1-41a6-9c80-43ba7140c24f	2026-12-21 14:55:55.09318	2026-12-21 14:55:59.995281	dispute.updated	39c7e0fe-496e-4460-b150-244b605a26c6	{"event": "opened:aed9168b-3b76-478b-80cb-6d9b67b9fc2b", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee", "sendEmail": false, "disputeCaseId": "39c7e0fe-496e-4460-b150-244b605a26c6", "includeAdmins": true}	enqueued
2e8a205b-1a22-4c55-90f9-b83260b760fa	2026-12-21 15:00:38.493251	2026-12-21 15:00:39.994928	dispute.updated	39c7e0fe-496e-4460-b150-244b605a26c6	{"event": "seller-accepted:fde69690-36cb-421d-a918-e075916620e4", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee", "sendEmail": true, "disputeCaseId": "39c7e0fe-496e-4460-b150-244b605a26c6", "includeAdmins": false}	enqueued
79a321ff-2334-40ac-9a89-1449862ca05f	2026-12-21 15:02:29.264736	2026-12-21 15:02:29.994966	dispute.updated	39c7e0fe-496e-4460-b150-244b605a26c6	{"event": "refunded:8a9104de-bd74-4233-9ff1-b36f9a8bde1c", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee", "sendEmail": true, "disputeCaseId": "39c7e0fe-496e-4460-b150-244b605a26c6", "includeAdmins": false}	enqueued
dc1b6ecd-e2b9-425a-9cd8-9e7b3d63f8ed	2026-12-21 15:30:38.969365	2026-12-21 15:30:39.992932	dispute.updated	17a4ebf3-01da-401e-80dc-0be6b59db83e	{"event": "refunded:3f9e9c0d-924d-4669-84fc-978853ce23b5", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "e6d934b1-4a4d-470f-8528-27fc989b58fd", "sendEmail": true, "disputeCaseId": "17a4ebf3-01da-401e-80dc-0be6b59db83e", "includeAdmins": false}	enqueued
b5929008-e679-4641-aa5e-ff708f6e8046	2026-12-21 15:41:24.802204	2026-12-21 15:41:24.990913	order.created	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	{"shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f"}	enqueued
f46a9615-3a07-467c-8bab-2882899e8720	2026-12-21 15:41:31.123784	2026-12-21 15:41:34.990015	order.updated	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	{"action": "ACCEPTED", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f", "orderEventId": "0ba4c1a4-5f51-447a-b235-ead16f342140"}	enqueued
d8ca17f5-ea85-48f2-9f73-991e6db97a96	2026-12-21 15:42:03.071285	2026-12-21 15:42:04.991211	order.updated	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	{"action": "SHIPPING", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f", "orderEventId": "17d09ad6-39ea-4932-bc8f-35d74c7226f9"}	enqueued
b4f4ea48-6258-4016-bcb9-4b8bd5eec0d2	2026-12-21 15:42:06.072457	2026-12-21 15:42:09.990919	order.updated	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	{"action": "DELIVERED", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f", "orderEventId": "2c1a51c4-57b3-49a2-9814-e37820f18162"}	enqueued
644e0935-5dab-4246-aef5-eed4313bf05b	2026-12-21 15:42:33.561435	2026-12-21 15:42:34.989731	order.updated	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	{"action": "RECEIPT_CONFIRMED", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f", "orderEventId": "717a5b80-15fb-4e7f-9e23-aaa534a67ee2"}	enqueued
afa1e3d9-e98f-4478-94c6-3a1c55efc3d8	2026-12-21 15:49:10.732385	2026-12-21 15:49:14.988967	dispute.updated	9a233e1d-4186-45c7-9e9d-7f1aaa74f4c7	{"event": "opened:b2e893be-e224-459b-8730-8a0a1075d731", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f", "sendEmail": false, "disputeCaseId": "9a233e1d-4186-45c7-9e9d-7f1aaa74f4c7", "includeAdmins": true}	enqueued
6a5034e5-8228-4168-9f53-f76da199c3c2	2026-12-21 15:49:50.255921	2026-12-21 15:49:54.99114	dispute.updated	9a233e1d-4186-45c7-9e9d-7f1aaa74f4c7	{"event": "seller-accepted:4fee27f9-ba1c-4fdf-b169-a72ca7b245f9", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f", "sendEmail": true, "disputeCaseId": "9a233e1d-4186-45c7-9e9d-7f1aaa74f4c7", "includeAdmins": false}	enqueued
24d66fd3-0b74-424d-9703-b08479b7ff59	2026-12-21 15:51:59.346699	2026-12-21 15:51:59.990593	dispute.updated	9a233e1d-4186-45c7-9e9d-7f1aaa74f4c7	{"event": "refunded:e51a7d06-bf00-45a0-9511-862fb5a67737", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f", "sendEmail": true, "disputeCaseId": "9a233e1d-4186-45c7-9e9d-7f1aaa74f4c7", "includeAdmins": false}	enqueued
62276ef6-4cc3-4a4e-80c2-62fd5f6e59a9	2026-12-21 15:53:33.179412	2026-12-21 15:53:34.987806	order.created	2d7c4963-ba82-4303-98eb-80a01c5f9af1	{"shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "2d7c4963-ba82-4303-98eb-80a01c5f9af1"}	enqueued
b702b811-1e26-48f3-81bc-c87b38f9b61b	2026-12-21 15:54:20.007869	2026-12-21 15:54:24.988613	order.updated	2d7c4963-ba82-4303-98eb-80a01c5f9af1	{"action": "ACCEPTED", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "2d7c4963-ba82-4303-98eb-80a01c5f9af1", "orderEventId": "0ee85a8d-fd1b-424d-ba40-b571b9b40d67"}	enqueued
f7d11985-4fe7-477f-9a32-6ca38346e380	2026-12-21 15:54:34.802043	2026-12-21 15:54:34.987558	order.updated	2d7c4963-ba82-4303-98eb-80a01c5f9af1	{"action": "SHIPPING", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "2d7c4963-ba82-4303-98eb-80a01c5f9af1", "orderEventId": "ce56eaae-92a3-45c9-a70d-04c464271c9b"}	enqueued
8a491e90-13e5-4f00-9fd2-434b7388c4ef	2026-12-21 15:54:35.663637	2026-12-21 15:54:39.987305	order.updated	2d7c4963-ba82-4303-98eb-80a01c5f9af1	{"action": "DELIVERED", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "2d7c4963-ba82-4303-98eb-80a01c5f9af1", "orderEventId": "cffbb3b5-bc5b-4389-9edc-fa86c669ce05"}	enqueued
2b7cba28-b972-4bb2-8427-0aea0040952f	2026-12-21 17:07:21.563332	2026-12-21 17:07:24.983862	order.updated	76088b72-c5fc-4d8d-819d-a9b50a361b21	{"action": "SETTLED", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "76088b72-c5fc-4d8d-819d-a9b50a361b21", "orderEventId": "1399b44c-6094-43cb-9b06-4510cd496df2"}	enqueued
1e348644-13e4-4b0c-99d8-4a844197bb89	2026-12-21 15:54:56.457467	2026-12-21 15:54:59.988454	dispute.updated	4a5c5ea3-a2c1-4ce8-b14a-60a02fd21cc7	{"event": "opened:79c4e29c-dd49-4804-81a7-a9d6d1a59498", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "2d7c4963-ba82-4303-98eb-80a01c5f9af1", "sendEmail": false, "disputeCaseId": "4a5c5ea3-a2c1-4ce8-b14a-60a02fd21cc7", "includeAdmins": true}	enqueued
40d92e63-9545-4623-b437-8247ba12e9ad	2026-12-21 17:21:55.235817	2026-12-21 17:21:59.97753	order.updated	7f65c56f-4add-4391-8e0e-95d45fb8194c	{"action": "SHIPPING", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "7f65c56f-4add-4391-8e0e-95d45fb8194c", "orderEventId": "33d966ac-46de-4b57-a112-9bd929085a09"}	enqueued
0c553b85-01f5-469b-9ade-a3e5ef029372	2026-12-21 17:22:05.794093	2026-12-21 17:22:09.977369	order.updated	7f65c56f-4add-4391-8e0e-95d45fb8194c	{"action": "DELIVERED", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "7f65c56f-4add-4391-8e0e-95d45fb8194c", "orderEventId": "bf3e3915-0771-4d27-a508-ca9a464edd18"}	enqueued
a9959a39-7744-4057-8990-98b2cd867f05	2026-12-21 15:55:12.240794	2026-12-21 15:55:14.98856	dispute.updated	4a5c5ea3-a2c1-4ce8-b14a-60a02fd21cc7	{"event": "seller-accepted:a2a86a5c-0a7c-483d-bb9d-7464fe03305d", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "2d7c4963-ba82-4303-98eb-80a01c5f9af1", "sendEmail": true, "disputeCaseId": "4a5c5ea3-a2c1-4ce8-b14a-60a02fd21cc7", "includeAdmins": false}	enqueued
ae0658dd-f840-444d-bd31-e868c8d50b1d	2026-12-21 15:55:12.240794	2026-12-21 15:55:14.98856	dispute.updated	4a5c5ea3-a2c1-4ce8-b14a-60a02fd21cc7	{"event": "refunded:52479e54-29cd-4bc8-ab46-a9f6f2c75cba", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "2d7c4963-ba82-4303-98eb-80a01c5f9af1", "sendEmail": true, "disputeCaseId": "4a5c5ea3-a2c1-4ce8-b14a-60a02fd21cc7", "includeAdmins": false}	enqueued
8b80961c-8f8e-467a-b634-d884d17b56fc	2026-12-21 16:13:59.354807	2026-12-21 16:13:59.985778	order.created	0acaa616-7536-4b2d-9cf7-28ff33052791	{"shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "0acaa616-7536-4b2d-9cf7-28ff33052791"}	enqueued
67c594b2-4806-4ca7-9e2f-80e24a0e2d84	2026-12-21 16:15:12.457729	2026-12-21 16:15:14.986885	order.updated	0acaa616-7536-4b2d-9cf7-28ff33052791	{"action": "ACCEPTED", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "0acaa616-7536-4b2d-9cf7-28ff33052791", "orderEventId": "448ffbb1-15d9-4a0a-a1d0-55945b29ccaa"}	enqueued
bd6bcd56-6539-4734-8f13-2c793b6944a2	2026-12-21 16:16:03.604468	2026-12-21 16:16:04.986347	order.created	7f65c56f-4add-4391-8e0e-95d45fb8194c	{"shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "7f65c56f-4add-4391-8e0e-95d45fb8194c"}	enqueued
6519bdf8-1d09-4305-993a-df29b22c27a2	2026-12-21 16:16:13.707073	2026-12-21 16:16:14.986536	order.updated	7f65c56f-4add-4391-8e0e-95d45fb8194c	{"action": "ACCEPTED", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "7f65c56f-4add-4391-8e0e-95d45fb8194c", "orderEventId": "49de8d3e-1d0f-4aab-bdb6-7e669cf97697"}	enqueued
d0813065-6195-4974-917a-46275d0e653a	2026-12-21 16:18:49.838949	2026-12-21 16:18:49.984916	order.updated	0acaa616-7536-4b2d-9cf7-28ff33052791	{"action": "SHIPPING", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "0acaa616-7536-4b2d-9cf7-28ff33052791", "orderEventId": "3bf24798-fd38-4d8d-8b86-5448183f5902"}	enqueued
8ee04043-39a5-4434-9f4c-4f5916b8c700	2026-12-21 16:19:00.388078	2026-12-21 16:19:04.986734	order.updated	0acaa616-7536-4b2d-9cf7-28ff33052791	{"action": "DELIVERED", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "0acaa616-7536-4b2d-9cf7-28ff33052791", "orderEventId": "a091bc06-2667-463b-816f-28ea8a11c3c7"}	enqueued
863816a6-2de2-4701-b57a-811bba25e962	2026-12-21 16:21:15.147075	2026-12-21 16:21:19.985713	order.updated	0acaa616-7536-4b2d-9cf7-28ff33052791	{"action": "RECEIPT_CONFIRMED", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "0acaa616-7536-4b2d-9cf7-28ff33052791", "orderEventId": "73cb4b1a-fd89-40ae-8b78-089fdc5acd84"}	enqueued
985c6f78-8e95-49b3-b226-07c295b0202b	2026-12-21 16:35:18.497726	2026-12-21 16:35:19.98115	order.created	5f4bf97d-2621-4a71-a0a9-bbc328454ad5	{"shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "5f4bf97d-2621-4a71-a0a9-bbc328454ad5"}	enqueued
df38b30c-64f1-43e4-b38f-429af65065a1	2026-12-21 16:35:28.299547	2026-12-21 16:35:29.982764	order.updated	5f4bf97d-2621-4a71-a0a9-bbc328454ad5	{"action": "ACCEPTED", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "5f4bf97d-2621-4a71-a0a9-bbc328454ad5", "orderEventId": "bde8a764-4c07-4f52-8b44-48e75598be61"}	enqueued
9a063f58-f03e-48ba-b56f-92d11755db49	2026-12-21 16:36:00.642675	2026-12-21 16:36:04.982202	order.updated	5f4bf97d-2621-4a71-a0a9-bbc328454ad5	{"action": "SHIPPING", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "5f4bf97d-2621-4a71-a0a9-bbc328454ad5", "orderEventId": "630e372d-e450-40f0-8237-c5151d4aa5c1"}	enqueued
5d5c27c0-49b2-44b3-9e5e-b11f5dcac918	2026-12-21 16:36:01.509501	2026-12-21 16:36:04.982202	order.updated	5f4bf97d-2621-4a71-a0a9-bbc328454ad5	{"action": "DELIVERED", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "5f4bf97d-2621-4a71-a0a9-bbc328454ad5", "orderEventId": "ec59b35f-3d71-42ab-9392-2db705fa2b0d"}	enqueued
865beafd-92ef-4137-8dab-b847d6ae3f4a	2026-12-21 16:56:48.941967	2026-12-21 16:56:49.980242	order.created	76088b72-c5fc-4d8d-819d-a9b50a361b21	{"shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "76088b72-c5fc-4d8d-819d-a9b50a361b21"}	enqueued
b747b898-a9a8-48c6-a300-9bb463321e58	2026-12-21 16:56:55.821276	2026-12-21 16:56:59.981901	order.updated	76088b72-c5fc-4d8d-819d-a9b50a361b21	{"action": "ACCEPTED", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "76088b72-c5fc-4d8d-819d-a9b50a361b21", "orderEventId": "718f5bd2-84cc-4aeb-90c5-a13f285eb52e"}	enqueued
0f1d2fb8-e8da-4187-855b-d94c9bc38f41	2026-12-21 16:57:04.953928	2026-12-21 16:57:04.98043	order.updated	76088b72-c5fc-4d8d-819d-a9b50a361b21	{"action": "SHIPPING", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "76088b72-c5fc-4d8d-819d-a9b50a361b21", "orderEventId": "0eae4c0e-cfab-413b-819c-4d73dd22df45"}	enqueued
2507d3b1-0bf1-4518-9f41-93f5065299f5	2026-12-21 16:57:06.981671	2026-12-21 16:57:09.981228	order.updated	76088b72-c5fc-4d8d-819d-a9b50a361b21	{"action": "DELIVERED", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "76088b72-c5fc-4d8d-819d-a9b50a361b21", "orderEventId": "eb2fa342-e53e-4fae-a79e-7bfb08613c7c"}	enqueued
39a3683d-6869-4d02-aea9-ec199b054c8b	2026-12-21 17:22:16.881065	2026-12-21 17:22:19.977434	dispute.updated	45fc7405-1837-4603-865f-1152fa299157	{"event": "opened:378a55e2-e620-4dae-a99f-151e178c7f55", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "7f65c56f-4add-4391-8e0e-95d45fb8194c", "sendEmail": false, "disputeCaseId": "45fc7405-1837-4603-865f-1152fa299157", "includeAdmins": true}	enqueued
80fdd08a-6f6d-41c6-80c6-465f228481ad	2026-12-21 17:26:41.584536	2026-12-21 17:26:44.975593	dispute.updated	45fc7405-1837-4603-865f-1152fa299157	{"event": "withdrawn:378a55e2-e620-4dae-a99f-151e178c7f55", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "7f65c56f-4add-4391-8e0e-95d45fb8194c", "sendEmail": true, "disputeCaseId": "45fc7405-1837-4603-865f-1152fa299157", "includeAdmins": false}	enqueued
00dc366b-a090-4288-9005-0e0eae1639b7	2026-12-22 09:32:40.067746	2026-12-22 09:37:50.004779	order.updated	7b29c15f-b0f0-470c-a5d4-253cb2a79f8a	{"action": "COMPLETED", "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "buyerId": "c387a9a1-1393-4dc4-8666-2c7929b84557", "orderId": "7b29c15f-b0f0-470c-a5d4-253cb2a79f8a", "orderEventId": "5bac54e2-b37a-4eda-8114-fb06fa6a8cf5"}	enqueued
\.


--
-- Data for Name: payment_attempts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.payment_attempts (id, "createdAt", "updatedAt", provider, "checkoutId", "buyerId", "requestId", "providerOrderCode", amount, orders, state, "payUrl", "providerTransId", "providerStatus", "capturedAmount", "nextQueryAt", "paidAt") FROM stdin;
bb7539b7-d61a-406e-be1b-19d2e94c9931	2026-12-21 12:40:51.070471	2026-12-21 12:40:57.081352	PAYOS	ea5b173e-a54c-4644-8894-1891b6f9031b	c387a9a1-1393-4dc4-8666-2c7929b84557	298fbb05-a911-4983-b149-ce37cd8f9207	1797856851080511	280900	[{"items": [{"size": "EU 40", "color": "Brown", "price": 260000, "title": "Brown lace-up sneakers", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1549298916-b41d501d3772-22.jpg", "condition": "GOOD", "productId": "fa5c35fd-2732-4669-8983-bdc0f9177948", "coinDiscount": 0, "shippingPackage": {"widthCm": 25, "heightCm": 10, "lengthCm": 32, "weightGrams": 1400}}], "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "address": {"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}, "shopName": "Second Story", "subtotal": 260000, "shippingFee": 20900, "coinDiscount": 0, "checkoutOrderId": "fa8f1145-20b6-45e1-a67a-53763ad511ae"}]	FAILED	https://pay.payos.vn/web/191cb937e8db46959fac11510321879e	\N	CANCELLED	\N	2026-12-21 12:41:57.082+00	\N
3ab77c89-9dcf-4c3e-aac2-e98045a2db14	2026-12-21 13:01:23.69637	2026-12-21 13:01:31.016929	PAYOS	384611da-b5fd-4c21-a073-2277dc627b12	c387a9a1-1393-4dc4-8666-2c7929b84557	9b7f3026-96f3-48e9-8d1a-003c1c7e0a41	1797858083706199	220900	[{"items": [{"size": "One size", "color": "Cream", "price": 200000, "title": "Cream open-knit poncho", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1434389677669-e08b4cac3105-order-0-pending.jpg", "condition": "GOOD", "productId": "f5e6d9d5-6ee1-4843-bf1d-7d7d4926e1f6", "coinDiscount": 0, "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}], "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "address": {"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}, "shopName": "Second Story", "subtotal": 200000, "shippingFee": 20900, "coinDiscount": 0, "checkoutOrderId": "91fb77b0-4659-4505-a7d0-8b4c914be58c"}]	FAILED	https://pay.payos.vn/web/e7f8e48537e04fbc98911e0906510125	\N	CANCELLED	\N	2026-12-21 13:02:31.017+00	\N
43873682-3be3-48cf-9158-9a980fbcc1eb	2026-12-21 14:54:16.087218	2026-12-21 14:54:21.799884	PAYOS	13e44783-8f8a-4cb3-acba-b6c77cb9ebd3	c387a9a1-1393-4dc4-8666-2c7929b84557	1f9d20b5-d712-4fc4-991d-36c3d3757b34	1797864856101233	22900	[{"items": [{"size": "One size", "color": "Cream", "price": 2000, "title": "Cream open-knit poncho", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1434389677669-e08b4cac3105-0.jpg", "condition": "GOOD", "productId": "b970aade-df56-45f3-bcd5-7721c4ab90f0", "coinDiscount": 0, "shippingPackage": {"widthCm": 18, "heightCm": 4, "lengthCm": 24, "weightGrams": 350}}], "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "address": {"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}, "shopName": "Second Story", "subtotal": 2000, "shippingFee": 20900, "coinDiscount": 0, "checkoutOrderId": "2c90fd8b-2b6e-4d41-b541-a1d6500876bf"}]	FAILED	https://pay.payos.vn/web/6a812ccebfb543d3b436560f25077e41	\N	CANCELLED	\N	2026-12-21 14:55:21.807+00	\N
\.


--
-- Data for Name: pickup_locations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.pickup_locations (id, "createdAt", "updatedAt", "shopId", "ghnShopId", "ghnSyncStatus", "contactName", phone, "addressLine1", "countryCode", "provinceId", "provinceName", "districtId", "districtName", "wardCode", "wardName") FROM stdin;
2a6cbe7b-00c2-45c4-9cf5-ee5d521bb79a	2026-12-21 09:36:53.714905	2026-12-21 09:36:56.524682	3922d2c3-2b44-409d-a995-5a51bb404b02	242676	CONNECTED	Kho Second Story (Linh Nguyễn)	0909876541	158 Đồng Khởi, Bến Nghé, Quận 1	VN	202	Hồ Chí Minh	1442	Quận 1	20101	Phường Bến Nghé
c6405b82-4696-4f4c-ae40-ad245c0056ed	2026-12-21 09:36:53.714905	2026-12-21 09:36:56.527622	f500d3c3-843b-47df-98b7-0aa9e5623f9d	242502	CONNECTED	Kho The Vintage Edit (Tuấn Trần)	0909876542	88 Hai Bà Trưng, Bến Nghé, Quận 1	VN	202	Hồ Chí Minh	1442	Quận 1	20101	Phường Bến Nghé
93d2d329-3255-4b15-86ca-c2e103f4b0d3	2026-12-21 09:36:53.714905	2026-12-21 09:36:56.529174	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	242612	CONNECTED	Kho Little Wardrobe (Hà Phạm)	0909876543	24 Tràng Tiền, Hoàn Kiếm	VN	201	Hà Nội	1489	Quận Hoàn Kiếm	1A0206	Phường Hàng Bài
\.


--
-- Data for Name: product_media; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.product_media (id, "createdAt", "updatedAt", "productId", "mediaId", role, angle, "sortOrder") FROM stdin;
e056ce37-b5ae-4fdf-9cec-5ab1fb07fdd5	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b970aade-df56-45f3-bcd5-7721c4ab90f0	54b2573e-0502-424b-82ea-b35446b942e3	COVER	FRONT	0
63aced48-6700-4a99-ab1a-724aa55363d1	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b970aade-df56-45f3-bcd5-7721c4ab90f0	cae78cd0-a376-4e1c-b4aa-b6bf8b39e717	GALLERY	BACK	1
16601551-e759-465c-9c27-ff8b8ec593d0	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b970aade-df56-45f3-bcd5-7721c4ab90f0	7bcc8cfc-b7b9-467a-beaa-f427da08abc9	GALLERY	LABEL	2
dc16a43b-b962-4f7a-85ab-47509a3b1740	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	a0e9ad74-2642-4a7d-b971-d37277e43cae	a1945f86-594e-4f0b-bfaf-f6cbd9a4f765	COVER	FRONT	0
0b24290c-7a55-4d87-ba91-61662b03935d	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	a0e9ad74-2642-4a7d-b971-d37277e43cae	82fe8127-5f51-4cc1-a7ce-ce2e06da9cab	GALLERY	BACK	1
6ee18b92-fded-447f-824c-50ccd80471fd	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	a0e9ad74-2642-4a7d-b971-d37277e43cae	c02ee95c-f192-45a2-af28-9f6e0006c401	GALLERY	LABEL	2
a1ab2b77-c262-4f18-8139-cfdceb29919e	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	41c8c280-2c0c-4e78-8c7c-313653556234	5392aa71-18c5-45e1-9513-1ff493703d16	COVER	FRONT	0
d8117f73-9a16-4f88-befd-fd27b4868bf2	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	41c8c280-2c0c-4e78-8c7c-313653556234	da8711c0-321b-4010-9d9b-c979be510a6c	GALLERY	BACK	1
6bd01c9d-4c81-45a3-b5e9-77c230334ec6	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	41c8c280-2c0c-4e78-8c7c-313653556234	5d2113e4-3dfb-4f30-b459-9ff6029afe6c	GALLERY	LABEL	2
1026b4d3-9c7e-48b5-bb2c-96eb5a7f09f7	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	518aa658-cd36-422a-bc4b-0e987fd89679	096718f9-5f45-4baa-b5de-d56cc2b1edac	COVER	FRONT	0
72c660d8-ad1b-4fd3-b652-269f326a7c19	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	518aa658-cd36-422a-bc4b-0e987fd89679	d26d9174-dffc-44b2-b6bd-055db746979b	GALLERY	BACK	1
f0f85cea-6b05-496c-a658-283b24a0ad51	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	518aa658-cd36-422a-bc4b-0e987fd89679	9c4fce87-6952-4d72-8ec1-46f6eebc1a06	GALLERY	LABEL	2
b2b4ce7a-d2dd-4203-838f-c896a4fa25da	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	339f3c54-e409-4950-9ce6-6fcdc4422b01	a19f442a-6a3b-4534-9eec-6cf1b372aa21	COVER	FRONT	0
750ffee6-2ff9-467a-ba48-70ba704a1fc1	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	339f3c54-e409-4950-9ce6-6fcdc4422b01	f69c0951-f53b-45af-82e8-6a1d0806213c	GALLERY	BACK	1
0161483a-6198-4d99-babf-99d6220c4b59	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	339f3c54-e409-4950-9ce6-6fcdc4422b01	6563f799-46fa-4528-8c0f-e709ce88f8e9	GALLERY	LABEL	2
172d7d74-009c-4dfe-8f3a-17e87f3f15d6	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	16450d4e-a143-4342-bfc6-d1124145a630	cf083803-e670-4643-89fc-8cfa712b2827	COVER	FRONT	0
1fda4ccd-7488-442f-b6d6-0dc5657e0625	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	16450d4e-a143-4342-bfc6-d1124145a630	03853eb6-94d2-4e65-8c20-b2d2bb3054b4	GALLERY	BACK	1
49dddc73-2529-4ef3-a307-95e6431887a6	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	16450d4e-a143-4342-bfc6-d1124145a630	c18d3c07-1eca-4689-b9c2-95c011434ec1	GALLERY	LABEL	2
68ba9c99-298e-4223-896d-3e00933e86ae	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	7a69468c-ff3e-46d6-8b8e-7ff3be36fc46	2f8193eb-0d38-475b-ba0e-78b6842d829e	COVER	FRONT	0
f967d3d4-5d6b-4cb8-a55c-073bbf7217ac	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	7a69468c-ff3e-46d6-8b8e-7ff3be36fc46	cae78cd0-a376-4e1c-b4aa-b6bf8b39e717	GALLERY	BACK	1
793760dd-0424-4a21-9f19-d5fc231078c1	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	7a69468c-ff3e-46d6-8b8e-7ff3be36fc46	7bcc8cfc-b7b9-467a-beaa-f427da08abc9	GALLERY	LABEL	2
a4e30e1f-56cd-4ee1-90b2-9a59c4e9d73b	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	072f4f94-20ed-466c-8e1c-a0467c0bcd89	108cf19f-0846-4725-a49d-b97a52022f14	COVER	FRONT	0
93fad0fd-d4c1-4c65-bf5e-1d89221c9d25	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	072f4f94-20ed-466c-8e1c-a0467c0bcd89	82fe8127-5f51-4cc1-a7ce-ce2e06da9cab	GALLERY	BACK	1
83b070d4-3725-473c-9ee8-bf0d2f01a4de	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	072f4f94-20ed-466c-8e1c-a0467c0bcd89	c02ee95c-f192-45a2-af28-9f6e0006c401	GALLERY	LABEL	2
f10ee127-af1f-4123-b00d-d02a47d68a51	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	78a569aa-d458-41f9-b188-628877c6ba1a	5bb601fe-ca62-4a47-b8e3-0c1732b87705	COVER	FRONT	0
1ebe239d-d1e6-4620-bb14-147bb937daf5	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	78a569aa-d458-41f9-b188-628877c6ba1a	da8711c0-321b-4010-9d9b-c979be510a6c	GALLERY	BACK	1
5096dada-3047-459c-97fa-ba08c0d917a0	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	78a569aa-d458-41f9-b188-628877c6ba1a	5d2113e4-3dfb-4f30-b459-9ff6029afe6c	GALLERY	LABEL	2
49f705db-9a55-4de1-9329-abdd06fbd656	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	ed416128-f7ed-426f-9965-9e976c284c59	cbafd5a2-ae0f-44b0-9894-9a822dbc9134	COVER	FRONT	0
c324f3af-2968-4fe5-95a7-08789c26c8b5	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	ed416128-f7ed-426f-9965-9e976c284c59	d26d9174-dffc-44b2-b6bd-055db746979b	GALLERY	BACK	1
62f8d275-fb59-450a-a1a3-1ead37b2d793	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	ed416128-f7ed-426f-9965-9e976c284c59	9c4fce87-6952-4d72-8ec1-46f6eebc1a06	GALLERY	LABEL	2
5558117d-a0b8-4b62-a8b7-6e23d58d44c9	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	efc9420c-9993-4a63-b6bc-af2703553457	1ed687e7-f908-4e9f-ac0b-74b65a370326	COVER	FRONT	0
e9139952-414a-4e4a-92bf-867d8c6c1d23	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	efc9420c-9993-4a63-b6bc-af2703553457	f69c0951-f53b-45af-82e8-6a1d0806213c	GALLERY	BACK	1
c337f463-cf8b-4caa-ba9e-25f1a0f86023	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	efc9420c-9993-4a63-b6bc-af2703553457	6563f799-46fa-4528-8c0f-e709ce88f8e9	GALLERY	LABEL	2
ce24c6b3-2a9d-4308-afbc-3bbda6ef2aa6	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	a2e6daaf-b364-496b-b673-f72e40d621ba	b88f9af8-9eb2-4d42-bde1-63fae6a113fc	COVER	FRONT	0
0f3084e7-98ba-40fd-9078-17d3328cd873	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	a2e6daaf-b364-496b-b673-f72e40d621ba	03853eb6-94d2-4e65-8c20-b2d2bb3054b4	GALLERY	BACK	1
0581380b-4424-42fd-b1c2-c906085c9f74	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	a2e6daaf-b364-496b-b673-f72e40d621ba	c18d3c07-1eca-4689-b9c2-95c011434ec1	GALLERY	LABEL	2
b82864d1-21f1-428f-985a-22a7e343880c	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	4171b8e9-14a8-44ea-80e8-82bae3f1b2a6	6ec6b9da-30ce-4805-aa54-80d7ded7bc14	COVER	FRONT	0
b493311d-5929-4c67-965a-4a3f47f50844	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	4171b8e9-14a8-44ea-80e8-82bae3f1b2a6	cae78cd0-a376-4e1c-b4aa-b6bf8b39e717	GALLERY	BACK	1
62822e03-bfed-4ef4-9c3d-9cae507ddfe3	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	4171b8e9-14a8-44ea-80e8-82bae3f1b2a6	7bcc8cfc-b7b9-467a-beaa-f427da08abc9	GALLERY	LABEL	2
240b814c-c0ad-40d4-9297-6f378af0e054	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	e9756ec0-3ee2-4e8e-99f2-f347cd838aa8	914cdc3c-157c-47f0-b93a-368e36094ea9	COVER	FRONT	0
c5de6bda-4557-488e-9c8f-4d4148e0c0cc	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	e9756ec0-3ee2-4e8e-99f2-f347cd838aa8	82fe8127-5f51-4cc1-a7ce-ce2e06da9cab	GALLERY	BACK	1
7c82239d-eed2-40a8-b9b9-b52459112913	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	e9756ec0-3ee2-4e8e-99f2-f347cd838aa8	c02ee95c-f192-45a2-af28-9f6e0006c401	GALLERY	LABEL	2
c6bfa699-51aa-4dd4-8fa6-6e09a9a317fb	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	a0e9ca59-a226-48f5-9bfe-02d520807dce	4b4f7378-1142-4782-ab70-4276ab9099d8	COVER	FRONT	0
f4230dcf-4ca0-495f-b1d5-0a78ea262b4d	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	a0e9ca59-a226-48f5-9bfe-02d520807dce	da8711c0-321b-4010-9d9b-c979be510a6c	GALLERY	BACK	1
293c4609-0cbe-4cea-b478-a9f49144bb6d	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	a0e9ca59-a226-48f5-9bfe-02d520807dce	5d2113e4-3dfb-4f30-b459-9ff6029afe6c	GALLERY	LABEL	2
4525fb30-c51a-41f2-833d-4f23753cf9c9	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b21dc310-aa5c-41f3-a7fc-b2a1dfc6cd01	a44bda8e-6b42-4bb3-8a1e-c1db26a61458	COVER	FRONT	0
f37e6d1c-6296-4aaa-938a-ae45ab011d4c	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b21dc310-aa5c-41f3-a7fc-b2a1dfc6cd01	d26d9174-dffc-44b2-b6bd-055db746979b	GALLERY	BACK	1
fc5201db-fa2c-4bc7-b1fa-83f0aea97439	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b21dc310-aa5c-41f3-a7fc-b2a1dfc6cd01	9c4fce87-6952-4d72-8ec1-46f6eebc1a06	GALLERY	LABEL	2
eaf26f48-2786-402a-af60-3c4ae9f478c5	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	634fd810-6210-415e-a417-3b594556d521	b7f01246-fadf-44af-ad29-4dd7e912712e	COVER	FRONT	0
cc67621f-ed00-4982-996c-4960ba4571dc	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	634fd810-6210-415e-a417-3b594556d521	f69c0951-f53b-45af-82e8-6a1d0806213c	GALLERY	BACK	1
dd1a8ebb-14ec-40f9-b5ae-0269b14b0934	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	634fd810-6210-415e-a417-3b594556d521	6563f799-46fa-4528-8c0f-e709ce88f8e9	GALLERY	LABEL	2
2c729151-d28d-4fbc-937b-1c188c9fd400	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	4cf2ca75-9d4e-4cd3-ba0a-60aab8175b89	dc28c66e-086f-49d1-b515-322cbf45a842	COVER	FRONT	0
14c0c193-d059-419e-b6c7-7fe8e979eed7	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	4cf2ca75-9d4e-4cd3-ba0a-60aab8175b89	03853eb6-94d2-4e65-8c20-b2d2bb3054b4	GALLERY	BACK	1
ccfe851f-fb7a-4ba5-ac6f-523b02b1bf48	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	4cf2ca75-9d4e-4cd3-ba0a-60aab8175b89	c18d3c07-1eca-4689-b9c2-95c011434ec1	GALLERY	LABEL	2
ab4ebf9c-cc16-4eb9-9a0c-06c18922f51f	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	68d17570-5a27-42b6-a54d-c58e32d73c88	921a5918-7adb-43d5-92ba-eda84d3ec6c4	COVER	FRONT	0
e8a25318-d648-42ec-ac14-b83afc426c75	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	68d17570-5a27-42b6-a54d-c58e32d73c88	cae78cd0-a376-4e1c-b4aa-b6bf8b39e717	GALLERY	BACK	1
82b891c6-94fc-4442-acf9-88ca38445be8	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	68d17570-5a27-42b6-a54d-c58e32d73c88	7bcc8cfc-b7b9-467a-beaa-f427da08abc9	GALLERY	LABEL	2
f3994386-ced3-465a-b647-f452beb779f8	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	bf196224-50e4-499f-bc84-56aacd39815b	3daee066-a4de-496d-8923-926e7d7ff814	COVER	FRONT	0
2df5098d-240a-4d1b-9544-9adef3373bdd	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	bf196224-50e4-499f-bc84-56aacd39815b	82fe8127-5f51-4cc1-a7ce-ce2e06da9cab	GALLERY	BACK	1
02adfd5b-b338-40eb-a576-5bb7dc2952a1	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	bf196224-50e4-499f-bc84-56aacd39815b	c02ee95c-f192-45a2-af28-9f6e0006c401	GALLERY	LABEL	2
d1572099-1d65-4015-9f2e-c1d4d0daa18e	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	e3c8cb27-8b9e-4f78-909a-16456ca49d33	cafff858-a980-4d72-aa85-d406fa4ee477	COVER	FRONT	0
e5132689-1900-41e6-82ac-0593fb921061	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	e3c8cb27-8b9e-4f78-909a-16456ca49d33	da8711c0-321b-4010-9d9b-c979be510a6c	GALLERY	BACK	1
a3291dd6-cfaa-485b-bd5d-2439152605e4	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	e3c8cb27-8b9e-4f78-909a-16456ca49d33	5d2113e4-3dfb-4f30-b459-9ff6029afe6c	GALLERY	LABEL	2
3f3cbba8-95ad-45c4-90e3-c7a96de04751	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	07426857-82ad-4d4f-86f0-d9a8f07f5bb2	d0d7b54e-f7b5-4757-bad4-8f08c3229406	COVER	FRONT	0
f21e6ddc-b5c8-4690-b23d-5105b49e2deb	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	07426857-82ad-4d4f-86f0-d9a8f07f5bb2	d26d9174-dffc-44b2-b6bd-055db746979b	GALLERY	BACK	1
600bb59d-8631-4b05-9b2d-ebdbb585687c	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	07426857-82ad-4d4f-86f0-d9a8f07f5bb2	9c4fce87-6952-4d72-8ec1-46f6eebc1a06	GALLERY	LABEL	2
0e2835d2-7767-4c8e-b462-8b42a73c4d47	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	fa5c35fd-2732-4669-8983-bdc0f9177948	3e5cdcf2-e3ff-4d97-8dc7-1a8133f1a3be	COVER	FRONT	0
db51271c-7f10-4ab0-a7e9-83685ebbfd6a	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	fa5c35fd-2732-4669-8983-bdc0f9177948	f69c0951-f53b-45af-82e8-6a1d0806213c	GALLERY	BACK	1
e3115f0b-b6b5-4e19-bea2-2d39ae8ae548	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	fa5c35fd-2732-4669-8983-bdc0f9177948	6563f799-46fa-4528-8c0f-e709ce88f8e9	GALLERY	LABEL	2
7387dbdf-74c9-4c8a-ac39-cf37a53ff43a	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	461f3ba0-032e-4751-9370-645753e37700	ec79e7ac-3667-408e-bcdf-adc75eabf24d	COVER	FRONT	0
8cde6d93-4867-4efd-8561-17e121f33655	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	461f3ba0-032e-4751-9370-645753e37700	03853eb6-94d2-4e65-8c20-b2d2bb3054b4	GALLERY	BACK	1
41919f95-ea84-48cb-a410-d1acff2d5d8f	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	461f3ba0-032e-4751-9370-645753e37700	c18d3c07-1eca-4689-b9c2-95c011434ec1	GALLERY	LABEL	2
fd1ff839-c6c2-4c08-b371-ba077ab33b7e	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	2f2d66b3-8d9f-4e79-874f-224c524f5fa1	a5b1b6d3-5879-4f43-ad9e-3999e0951b91	COVER	FRONT	0
b7e54c8f-f3ca-4e53-a6d7-c71ae903c4e7	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	2f2d66b3-8d9f-4e79-874f-224c524f5fa1	cae78cd0-a376-4e1c-b4aa-b6bf8b39e717	GALLERY	BACK	1
f847ea38-c060-48da-b9ca-256d0943abfd	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	2f2d66b3-8d9f-4e79-874f-224c524f5fa1	7bcc8cfc-b7b9-467a-beaa-f427da08abc9	GALLERY	LABEL	2
c75af25e-d1d6-4066-b7e1-aacfcc9c06c1	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	5c447070-fe49-4f3a-9312-f871e25c5cd4	1874aba0-bed3-4eb1-b323-8f29f5705b08	COVER	FRONT	0
78507ed2-ce23-4765-a3ba-15c605896410	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	5c447070-fe49-4f3a-9312-f871e25c5cd4	82fe8127-5f51-4cc1-a7ce-ce2e06da9cab	GALLERY	BACK	1
eb430fec-a955-4586-97e3-38226e802b0e	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	5c447070-fe49-4f3a-9312-f871e25c5cd4	c02ee95c-f192-45a2-af28-9f6e0006c401	GALLERY	LABEL	2
9d54d057-a7e4-4a13-bf00-c33d18fd865d	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	e5bfaa8a-eb3c-48df-9878-d9e83a6d2edf	0681fdfc-1ff9-4ecf-bdbd-cd81ed1aa4ad	COVER	FRONT	0
1103a95a-7bfd-44e8-8de0-080a0d449d5f	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	e5bfaa8a-eb3c-48df-9878-d9e83a6d2edf	da8711c0-321b-4010-9d9b-c979be510a6c	GALLERY	BACK	1
1bcdcc4d-407c-41db-9e43-f628d20e774b	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	e5bfaa8a-eb3c-48df-9878-d9e83a6d2edf	5d2113e4-3dfb-4f30-b459-9ff6029afe6c	GALLERY	LABEL	2
12c6038f-1d5e-4d5a-a5fa-1d2a4a8d7a89	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	280fdab5-dff5-4c1b-96b0-54f2e8e3583c	2c7a88e9-e97f-4742-84b3-f1d04f024a4e	COVER	FRONT	0
98450e4b-0e5b-40f6-8106-7cc189e923c5	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	280fdab5-dff5-4c1b-96b0-54f2e8e3583c	d26d9174-dffc-44b2-b6bd-055db746979b	GALLERY	BACK	1
7716a1cb-5459-4b2d-912b-f17b4feb6177	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	280fdab5-dff5-4c1b-96b0-54f2e8e3583c	9c4fce87-6952-4d72-8ec1-46f6eebc1a06	GALLERY	LABEL	2
ed106684-96c7-4eb6-8fd0-3af72a45287a	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	ed5b1ba8-b556-4001-a512-b4ecb8f81f9d	5cc72d06-5a04-42ea-aa1b-429b623a6ee8	COVER	FRONT	0
0bdcb65c-b2cc-4d5b-896b-7d2a51be5d07	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	ed5b1ba8-b556-4001-a512-b4ecb8f81f9d	f69c0951-f53b-45af-82e8-6a1d0806213c	GALLERY	BACK	1
d5847d66-69de-4b11-b61c-e8c2d9ce5c74	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	ed5b1ba8-b556-4001-a512-b4ecb8f81f9d	6563f799-46fa-4528-8c0f-e709ce88f8e9	GALLERY	LABEL	2
d472189a-e31c-4545-9391-d880ae9fd47c	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	9c031ea4-f6d4-4c3b-8a30-65e930071d8a	680e60d7-694a-485f-ade8-6a1846d7d751	COVER	FRONT	0
9f9bab94-39e9-4fe6-84e1-947c24b92823	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	9c031ea4-f6d4-4c3b-8a30-65e930071d8a	03853eb6-94d2-4e65-8c20-b2d2bb3054b4	GALLERY	BACK	1
d27ed020-d32f-4bef-b744-15a81d277bab	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	9c031ea4-f6d4-4c3b-8a30-65e930071d8a	c18d3c07-1eca-4689-b9c2-95c011434ec1	GALLERY	LABEL	2
d12df7d7-e06e-47ff-a50b-c544bddcf30a	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	62f529bd-0977-4273-b247-bfec4f521ae3	17957268-d2d9-406a-81ac-ae7e828fb6a5	COVER	FRONT	0
a0236e56-6cdd-4d3a-a9a0-be2580104587	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	62f529bd-0977-4273-b247-bfec4f521ae3	cae78cd0-a376-4e1c-b4aa-b6bf8b39e717	GALLERY	BACK	1
78bdfb5c-54d4-45b7-b7a6-f478422f5b54	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	62f529bd-0977-4273-b247-bfec4f521ae3	7bcc8cfc-b7b9-467a-beaa-f427da08abc9	GALLERY	LABEL	2
6955fbbd-7273-42b5-8f1d-171f31afeed9	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	1bc56ea2-f7cf-4a2b-ab34-44424dbf35f4	ade2aba4-2e15-4438-8930-c0c1578f72eb	COVER	FRONT	0
4f2e38ca-c623-43f3-9c58-70e42b5aa0c4	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	1bc56ea2-f7cf-4a2b-ab34-44424dbf35f4	82fe8127-5f51-4cc1-a7ce-ce2e06da9cab	GALLERY	BACK	1
6c9f8768-62b0-44ef-b49e-d53163aa683d	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	1bc56ea2-f7cf-4a2b-ab34-44424dbf35f4	c02ee95c-f192-45a2-af28-9f6e0006c401	GALLERY	LABEL	2
3af65fd7-53fa-4d8a-8efe-44caaa656d06	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	5f786e61-1720-4798-a858-cce1537eb059	a1f62f8a-0db3-495e-bb50-7b91a85a7c73	COVER	FRONT	0
fbfa39a7-84d8-4dd8-b6a0-043b378fc586	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	5f786e61-1720-4798-a858-cce1537eb059	da8711c0-321b-4010-9d9b-c979be510a6c	GALLERY	BACK	1
27f4c61e-d434-415c-aec5-ac8a10828989	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	5f786e61-1720-4798-a858-cce1537eb059	5d2113e4-3dfb-4f30-b459-9ff6029afe6c	GALLERY	LABEL	2
5be09e7d-8029-47fe-8f3e-67539aed654b	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	85193909-0050-4183-bacf-85e3fc358b12	4302969a-29be-47dd-8836-d4fb1e87f914	COVER	FRONT	0
88b06a8a-cf2d-491b-83a4-2b795244b250	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	85193909-0050-4183-bacf-85e3fc358b12	d26d9174-dffc-44b2-b6bd-055db746979b	GALLERY	BACK	1
986e9bb4-d0d2-4181-85e4-6b312dd119cb	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	85193909-0050-4183-bacf-85e3fc358b12	9c4fce87-6952-4d72-8ec1-46f6eebc1a06	GALLERY	LABEL	2
7f50fa31-2475-4281-b5be-afe2262580d5	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	430ca778-9889-4fee-b1e6-4d2a3f8219d4	343da3e3-ffab-448e-8f21-f00669a1010b	COVER	FRONT	0
beb6708a-90a7-4b68-aa7c-df55237f0d12	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	430ca778-9889-4fee-b1e6-4d2a3f8219d4	f69c0951-f53b-45af-82e8-6a1d0806213c	GALLERY	BACK	1
36d7dd0d-ea3c-4e35-873a-ff3c427c40bb	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	430ca778-9889-4fee-b1e6-4d2a3f8219d4	6563f799-46fa-4528-8c0f-e709ce88f8e9	GALLERY	LABEL	2
49beefb8-34d5-4554-8799-245c76037723	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	5e0af6da-5579-40fa-9ec4-a9a1e95d33b4	91d6153a-b3ac-4e40-8103-d61bc0a2172c	COVER	FRONT	0
cac8b7c6-5a8b-4e7a-8cb8-688f13157d23	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	5e0af6da-5579-40fa-9ec4-a9a1e95d33b4	03853eb6-94d2-4e65-8c20-b2d2bb3054b4	GALLERY	BACK	1
3dafbc1a-c0bb-43a1-b560-ff3940d26173	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	5e0af6da-5579-40fa-9ec4-a9a1e95d33b4	c18d3c07-1eca-4689-b9c2-95c011434ec1	GALLERY	LABEL	2
e220926f-971b-4cb7-8870-219c61d97a72	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	f5e6d9d5-6ee1-4843-bf1d-7d7d4926e1f6	ee8efd22-5503-43db-ab49-591d5d976a48	COVER	FRONT	0
239f7db0-3385-4379-b18f-d351e36b643f	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	42d91bbe-2875-46fa-b800-eff9b3d8ba5d	5367f9d4-080f-4983-a050-9354806df027	COVER	FRONT	0
9b7965a4-ac62-4d2f-b1d6-343160888160	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b4e54d3f-e07f-47b7-b89f-b3f619a27046	7570de75-1a20-4788-bf5c-77a2bc62d960	COVER	FRONT	0
8ab13c50-b3f6-40e8-a197-bfe7aeb31008	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	27f35b5c-9b44-4375-826b-7b4612d50652	51ce9e10-f36e-476b-8f0a-b6fc2b3ed3c5	COVER	FRONT	0
f04659b2-92cc-4c58-bc3b-ef41d27885cf	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	460d719f-ed69-440b-a9cb-24a26c6f1083	54b2573e-0502-424b-82ea-b35446b942e3	COVER	FRONT	0
03af19d5-a9dd-48a1-9655-9effb3949de1	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	d5fe59d8-797c-4661-b5c2-ddaf1f37fc3d	a1945f86-594e-4f0b-bfaf-f6cbd9a4f765	COVER	FRONT	0
ddee8c42-054f-4a6c-9673-0883644af3cd	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	87028cf6-0ea2-4e46-b722-8390abfb9c14	5392aa71-18c5-45e1-9513-1ff493703d16	COVER	FRONT	0
c63800ef-1e21-4aa9-9a9a-6d9980efe9d3	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	52dcfa3f-7572-42f7-9997-e7edb645fee8	096718f9-5f45-4baa-b5de-d56cc2b1edac	COVER	FRONT	0
2a231054-120d-4aa0-ab9e-d053e4ab95eb	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	9e715d60-5ce4-4499-97b0-4e1181d000e4	a19f442a-6a3b-4534-9eec-6cf1b372aa21	COVER	FRONT	0
931f86cf-56a9-4cf0-89d8-b09d98e9ba36	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	faa33348-0ad3-4c57-91b1-9a0c0fb69cce	cf083803-e670-4643-89fc-8cfa712b2827	COVER	FRONT	0
1c0b626f-300a-4d99-913e-fd27c67226e8	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b0b2fe87-33da-4b93-8cd0-e235af7141a6	54b2573e-0502-424b-82ea-b35446b942e3	COVER	FRONT	0
f005a405-085f-44aa-9742-6e37b7ee80d9	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	56454631-34a2-4ba4-aa42-adc9d088330a	a1945f86-594e-4f0b-bfaf-f6cbd9a4f765	COVER	FRONT	0
0edd89ef-8c50-41b2-8d8d-3a9c306360d4	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	9d35c7ee-ef5e-46c5-aa4a-a2625978462d	5392aa71-18c5-45e1-9513-1ff493703d16	COVER	FRONT	0
c0c14443-a527-40bd-a713-2d5ac4cfac57	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	55754b5c-b99c-4c1b-bacb-994ceb4ef296	096718f9-5f45-4baa-b5de-d56cc2b1edac	COVER	FRONT	0
c3ccf082-5e92-49ca-8d52-ab38622dcb60	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	e8d9008e-3430-44ee-a3d7-f2457d3599b9	a19f442a-6a3b-4534-9eec-6cf1b372aa21	COVER	FRONT	0
2c46c185-2b71-4673-8ae9-df5f4232406d	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	15088c70-041c-407e-8db6-ffb69fe9b440	cf083803-e670-4643-89fc-8cfa712b2827	COVER	FRONT	0
88661108-45e2-47a4-87d2-60b1ccd3bccc	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	157c7065-4d74-4039-a160-f4056212a10a	54b2573e-0502-424b-82ea-b35446b942e3	COVER	FRONT	0
d3b23d5b-be33-43d3-97e4-5ae0526d94d8	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	94d6bd1a-f9cb-4c7a-b989-3397fb8e4d7f	a1945f86-594e-4f0b-bfaf-f6cbd9a4f765	COVER	FRONT	0
dc29c5ee-9537-4b48-8b4f-1c4fab41827a	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	9fbfa48f-e5fd-4dd5-b7f6-f9d09bca80f7	5392aa71-18c5-45e1-9513-1ff493703d16	COVER	FRONT	0
03664643-2789-4940-a516-14fa4e2d67be	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	9d825b3f-7efe-4ae5-988b-0d8921a7d212	096718f9-5f45-4baa-b5de-d56cc2b1edac	COVER	FRONT	0
5c24dde7-fb45-4c3b-ae5f-bda514fc46c1	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	ad8ccc2e-bfee-4bf2-b22f-ec805da2d200	a19f442a-6a3b-4534-9eec-6cf1b372aa21	COVER	FRONT	0
8283a8cb-3849-4351-93f7-19d97a2db445	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	dd893801-d8e8-4046-a704-2b7dc857494e	cf083803-e670-4643-89fc-8cfa712b2827	COVER	FRONT	0
8872242d-5d17-469a-b879-5bfc3ca80937	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b9bf9fee-a1d3-42ac-abb9-3c68183a7703	54b2573e-0502-424b-82ea-b35446b942e3	COVER	FRONT	0
c2176a8c-3a1c-4e15-b822-abbbc5eb5c86	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	06fdc6c7-75cc-4273-b286-472e5a3e7dc2	a1945f86-594e-4f0b-bfaf-f6cbd9a4f765	COVER	FRONT	0
\.


--
-- Data for Name: products; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.products (id, "createdAt", "updatedAt", "categoryId", "shopId", title, description, condition, size, color, brand, price, "shippingPackage", measurements, repairs, defects, status, "publishedAt", "reservationId", "heldUntil", "soldAt", "soldOrderId", "reservedOrderId") FROM stdin;
518aa658-cd36-422a-bc4b-0e987fd89679	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	dec869c4-291c-40cf-9138-1facb41f1819	3922d2c3-2b44-409d-a995-5a51bb404b02	Black biker jacket	A black biker-style jacket with a notched collar and zip details. A statement layer for everyday outfits, offered pre-loved for its next owner.	GOOD	M	Black	\N	2000	{"widthCm": 28, "heightCm": 14, "lengthCm": 38, "weightGrams": 2600}	{"chest": 96, "length": 60, "sleeve": 58, "shoulder": 42}	The zipper was replaced and works smoothly.	[]	ACTIVE	2026-12-21 09:36:53.965+00	\N	\N	\N	\N	\N
7a69468c-ff3e-46d6-8b8e-7ff3be36fc46	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	9f08e4a9-bb1e-4e45-87d5-f9c17df35be0	f500d3c3-843b-47df-98b7-0aa9e5623f9d	Cream open-knit poncho	A lightweight open-knit poncho in a soft cream shade, finished with a fringed hem. Easy to layer over a simple top for cooler evenings. Pre-loved and ready for another wardrobe.	GOOD	One size	Cream	\N	720000	{"widthCm": 22, "heightCm": 6, "lengthCm": 28, "weightGrams": 750}	{"chest": 110, "length": 65}	\N	[]	ACTIVE	2026-12-21 09:36:53.975+00	\N	\N	\N	\N	\N
78a569aa-d458-41f9-b188-628877c6ba1a	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	d954e658-d7c9-4706-8582-3f6ec7548147	f500d3c3-843b-47df-98b7-0aa9e5623f9d	Blue floral summer dress	A blue floral dress with a relaxed summer feel. Light, easy to style and suitable for casual days. Please compare the measurements with a favourite dress before purchasing.	GOOD	M	Blue	\N	1350000	{"widthCm": 28, "heightCm": 14, "lengthCm": 38, "weightGrams": 2600}	{"chest": 92, "waist": 76, "length": 98}	\N	[]	ACTIVE	2026-12-21 09:36:53.98+00	\N	\N	\N	\N	\N
ed416128-f7ed-426f-9965-9e976c284c59	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	dec869c4-291c-40cf-9138-1facb41f1819	f500d3c3-843b-47df-98b7-0aa9e5623f9d	Black biker jacket	A black biker-style jacket with a notched collar and zip details. A statement layer for everyday outfits, offered pre-loved for its next owner.	GOOD	M	Black	\N	1850000	{"widthCm": 32, "heightCm": 18, "lengthCm": 42, "weightGrams": 4200}	{"chest": 96, "length": 60, "sleeve": 58, "shoulder": 42}	\N	[]	ACTIVE	2026-12-21 09:36:53.983+00	\N	\N	\N	\N	\N
efc9420c-9993-4a63-b6bc-af2703553457	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b2b437df-a078-4dc5-b37a-5cd0985d4956	f500d3c3-843b-47df-98b7-0aa9e5623f9d	Brown lace-up sneakers	Brown low-top lace-up sneakers with a contrasting white sole. A comfortable-looking casual style for everyday outfits. Check the listed size before purchasing.	GOOD	EU 40	Brown	\N	145000	{"widthCm": 18, "heightCm": 4, "lengthCm": 24, "weightGrams": 350}	{}	\N	[]	ACTIVE	2026-12-21 09:36:53.985+00	\N	\N	\N	\N	\N
a2e6daaf-b364-496b-b673-f72e40d621ba	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	ee17a99b-c46b-466b-90eb-703f73bcd458	f500d3c3-843b-47df-98b7-0aa9e5623f9d	Navy everyday backpack	A navy backpack with a front zip pocket and top handle. Its simple shape makes it a practical option for everyday essentials, commuting or short trips.	GOOD	One size	Navy	\N	195000	{"widthCm": 22, "heightCm": 6, "lengthCm": 28, "weightGrams": 750}	{}	\N	[]	ACTIVE	2026-12-21 09:36:53.988+00	\N	\N	\N	\N	\N
4171b8e9-14a8-44ea-80e8-82bae3f1b2a6	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	9f08e4a9-bb1e-4e45-87d5-f9c17df35be0	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	Cream open-knit poncho	A lightweight open-knit poncho in a soft cream shade, finished with a fringed hem. Easy to layer over a simple top for cooler evenings. Pre-loved and ready for another wardrobe.	GOOD	One size	Cream	\N	260000	{"widthCm": 25, "heightCm": 10, "lengthCm": 32, "weightGrams": 1400}	{"chest": 110, "length": 65}	\N	[]	ACTIVE	2026-12-21 09:36:53.99+00	\N	\N	\N	\N	\N
e9756ec0-3ee2-4e8e-99f2-f347cd838aa8	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	c076d5d5-fceb-46fb-80b1-8ae438be1af1	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	Classic denim jeans	Everyday denim with a timeless straight-leg silhouette and a classic five-pocket look. A versatile secondhand staple that pairs easily with shirts, knits and jackets.	GOOD	M	Blue	\N	340000	{"widthCm": 28, "heightCm": 14, "lengthCm": 38, "weightGrams": 2600}	{"hip": 98, "waist": 76, "inseam": 74}	\N	[]	ACTIVE	2026-12-21 09:36:53.992+00	\N	\N	\N	\N	\N
a0e9ca59-a226-48f5-9bfe-02d520807dce	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	d954e658-d7c9-4706-8582-3f6ec7548147	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	Blue floral summer dress	A blue floral dress with a relaxed summer feel. Light, easy to style and suitable for casual days. Please compare the measurements with a favourite dress before purchasing.	GOOD	M	Blue	\N	420000	{"widthCm": 32, "heightCm": 18, "lengthCm": 42, "weightGrams": 4200}	{"chest": 92, "waist": 76, "length": 98}	\N	[]	ACTIVE	2026-12-21 09:36:53.994+00	\N	\N	\N	\N	\N
b21dc310-aa5c-41f3-a7fc-b2a1dfc6cd01	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	dec869c4-291c-40cf-9138-1facb41f1819	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	Black biker jacket	A black biker-style jacket with a notched collar and zip details. A statement layer for everyday outfits, offered pre-loved for its next owner.	GOOD	M	Black	\N	550000	{"widthCm": 18, "heightCm": 4, "lengthCm": 24, "weightGrams": 350}	{"chest": 96, "length": 60, "sleeve": 58, "shoulder": 42}	\N	[]	ACTIVE	2026-12-21 09:36:53.996+00	\N	\N	\N	\N	\N
072f4f94-20ed-466c-8e1c-a0467c0bcd89	2026-12-21 09:36:53.714905	2026-12-21 10:16:55.52894	c076d5d5-fceb-46fb-80b1-8ae438be1af1	f500d3c3-843b-47df-98b7-0aa9e5623f9d	Classic denim jeans	Everyday denim with a timeless straight-leg silhouette and a classic five-pocket look. A versatile secondhand staple that pairs easily with shirts, knits and jackets.	GOOD	M	Blue	\N	980000	{"widthCm": 25, "heightCm": 10, "lengthCm": 32, "weightGrams": 1400}	{"hip": 98, "waist": 76, "inseam": 74}	\N	[]	ACTIVE	2026-12-21 09:36:53.978+00	\N	\N	\N	\N	\N
b970aade-df56-45f3-bcd5-7721c4ab90f0	2026-12-21 09:36:53.714905	2026-12-21 14:54:32.968181	9f08e4a9-bb1e-4e45-87d5-f9c17df35be0	3922d2c3-2b44-409d-a995-5a51bb404b02	Cream open-knit poncho	A lightweight open-knit poncho in a soft cream shade, finished with a fringed hem. Easy to layer over a simple top for cooler evenings. Pre-loved and ready for another wardrobe.	GOOD	One size	Cream	\N	2000	{"widthCm": 18, "heightCm": 4, "lengthCm": 24, "weightGrams": 350}	{"chest": 110, "length": 65}	\N	[]	SOLD	2026-12-21 09:36:53.947+00	\N	\N	2026-12-21 14:54:32.985+00	acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee	\N
a0e9ad74-2642-4a7d-b971-d37277e43cae	2026-12-21 09:36:53.714905	2026-12-21 16:16:03.604468	c076d5d5-fceb-46fb-80b1-8ae438be1af1	3922d2c3-2b44-409d-a995-5a51bb404b02	Classic denim jeans	Everyday denim with a timeless straight-leg silhouette and a classic five-pocket look. A versatile secondhand staple that pairs easily with shirts, knits and jackets.	GOOD	M	Blue	\N	2000	{"widthCm": 22, "heightCm": 6, "lengthCm": 28, "weightGrams": 750}	{"hip": 98, "waist": 76, "inseam": 74}	\N	[]	SOLD	2026-12-21 09:36:53.957+00	\N	\N	2026-12-21 16:16:03.63+00	7f65c56f-4add-4391-8e0e-95d45fb8194c	\N
16450d4e-a143-4342-bfc6-d1124145a630	2026-12-21 09:36:53.714905	2026-12-21 16:36:01.509501	ee17a99b-c46b-466b-90eb-703f73bcd458	3922d2c3-2b44-409d-a995-5a51bb404b02	Navy everyday backpack	A navy backpack with a front zip pocket and top handle. Its simple shape makes it a practical option for everyday essentials, commuting or short trips.	GOOD	One size	Navy	\N	2000	{"widthCm": 18, "heightCm": 4, "lengthCm": 24, "weightGrams": 350}	{}	\N	[]	SOLD	2026-12-21 09:36:53.972+00	\N	\N	2026-12-21 16:36:01.532+00	5f4bf97d-2621-4a71-a0a9-bbc328454ad5	\N
339f3c54-e409-4950-9ce6-6fcdc4422b01	2026-12-21 09:36:53.714905	2026-12-21 16:57:06.981671	b2b437df-a078-4dc5-b37a-5cd0985d4956	3922d2c3-2b44-409d-a995-5a51bb404b02	Brown lace-up sneakers	Brown low-top lace-up sneakers with a contrasting white sole. A comfortable-looking casual style for everyday outfits. Check the listed size before purchasing.	GOOD	EU 40	Brown	\N	2000	{"widthCm": 32, "heightCm": 18, "lengthCm": 42, "weightGrams": 4200}	{}	\N	[]	SOLD	2026-12-21 09:36:53.969+00	\N	\N	2026-12-21 16:57:07.006+00	76088b72-c5fc-4d8d-819d-a9b50a361b21	\N
634fd810-6210-415e-a417-3b594556d521	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b2b437df-a078-4dc5-b37a-5cd0985d4956	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	Brown lace-up sneakers	Brown low-top lace-up sneakers with a contrasting white sole. A comfortable-looking casual style for everyday outfits. Check the listed size before purchasing.	GOOD	EU 40	Brown	\N	720000	{"widthCm": 22, "heightCm": 6, "lengthCm": 28, "weightGrams": 750}	{}	\N	[]	ACTIVE	2026-12-21 09:36:53.998+00	\N	\N	\N	\N	\N
4cf2ca75-9d4e-4cd3-ba0a-60aab8175b89	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	ee17a99b-c46b-466b-90eb-703f73bcd458	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	Navy everyday backpack	A navy backpack with a front zip pocket and top handle. Its simple shape makes it a practical option for everyday essentials, commuting or short trips.	GOOD	One size	Navy	\N	980000	{"widthCm": 25, "heightCm": 10, "lengthCm": 32, "weightGrams": 1400}	{}	\N	[]	ACTIVE	2026-12-21 09:36:54.001+00	\N	\N	\N	\N	\N
68d17570-5a27-42b6-a54d-c58e32d73c88	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	9f08e4a9-bb1e-4e45-87d5-f9c17df35be0	3922d2c3-2b44-409d-a995-5a51bb404b02	Cream open-knit poncho	A lightweight open-knit poncho in a soft cream shade, finished with a fringed hem. Easy to layer over a simple top for cooler evenings. Pre-loved and ready for another wardrobe.	GOOD	One size	Cream	\N	1350000	{"widthCm": 28, "heightCm": 14, "lengthCm": 38, "weightGrams": 2600}	{"chest": 110, "length": 65}	\N	[]	ACTIVE	2026-12-21 09:36:54.003+00	\N	\N	\N	\N	\N
07426857-82ad-4d4f-86f0-d9a8f07f5bb2	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	dec869c4-291c-40cf-9138-1facb41f1819	3922d2c3-2b44-409d-a995-5a51bb404b02	Black biker jacket	A black biker-style jacket with a notched collar and zip details. A statement layer for everyday outfits, offered pre-loved for its next owner.	GOOD	M	Black	\N	195000	{"widthCm": 22, "heightCm": 6, "lengthCm": 28, "weightGrams": 750}	{"chest": 96, "length": 60, "sleeve": 58, "shoulder": 42}	\N	[]	ACTIVE	2026-12-21 09:36:54.011+00	\N	\N	\N	\N	\N
2f2d66b3-8d9f-4e79-874f-224c524f5fa1	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	9f08e4a9-bb1e-4e45-87d5-f9c17df35be0	f500d3c3-843b-47df-98b7-0aa9e5623f9d	Cream open-knit poncho	A lightweight open-knit poncho in a soft cream shade, finished with a fringed hem. Easy to layer over a simple top for cooler evenings. Pre-loved and ready for another wardrobe.	GOOD	One size	Cream	\N	420000	{"widthCm": 32, "heightCm": 18, "lengthCm": 42, "weightGrams": 4200}	{"chest": 110, "length": 65}	\N	[]	ACTIVE	2026-12-21 09:36:54.018+00	\N	\N	\N	\N	\N
5c447070-fe49-4f3a-9312-f871e25c5cd4	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	c076d5d5-fceb-46fb-80b1-8ae438be1af1	f500d3c3-843b-47df-98b7-0aa9e5623f9d	Classic denim jeans	Everyday denim with a timeless straight-leg silhouette and a classic five-pocket look. A versatile secondhand staple that pairs easily with shirts, knits and jackets.	GOOD	M	Blue	\N	550000	{"widthCm": 18, "heightCm": 4, "lengthCm": 24, "weightGrams": 350}	{"hip": 98, "waist": 76, "inseam": 74}	\N	[]	ACTIVE	2026-12-21 09:36:54.02+00	\N	\N	\N	\N	\N
e5bfaa8a-eb3c-48df-9878-d9e83a6d2edf	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	d954e658-d7c9-4706-8582-3f6ec7548147	f500d3c3-843b-47df-98b7-0aa9e5623f9d	Blue floral summer dress	A blue floral dress with a relaxed summer feel. Light, easy to style and suitable for casual days. Please compare the measurements with a favourite dress before purchasing.	GOOD	M	Blue	\N	720000	{"widthCm": 22, "heightCm": 6, "lengthCm": 28, "weightGrams": 750}	{"chest": 92, "waist": 76, "length": 98}	\N	[]	ACTIVE	2026-12-21 09:36:54.022+00	\N	\N	\N	\N	\N
280fdab5-dff5-4c1b-96b0-54f2e8e3583c	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	dec869c4-291c-40cf-9138-1facb41f1819	f500d3c3-843b-47df-98b7-0aa9e5623f9d	Black biker jacket	A black biker-style jacket with a notched collar and zip details. A statement layer for everyday outfits, offered pre-loved for its next owner.	GOOD	M	Black	\N	980000	{"widthCm": 25, "heightCm": 10, "lengthCm": 32, "weightGrams": 1400}	{"chest": 96, "length": 60, "sleeve": 58, "shoulder": 42}	\N	[]	ACTIVE	2026-12-21 09:36:54.023+00	\N	\N	\N	\N	\N
ed5b1ba8-b556-4001-a512-b4ecb8f81f9d	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b2b437df-a078-4dc5-b37a-5cd0985d4956	f500d3c3-843b-47df-98b7-0aa9e5623f9d	Brown lace-up sneakers	Brown low-top lace-up sneakers with a contrasting white sole. A comfortable-looking casual style for everyday outfits. Check the listed size before purchasing.	GOOD	EU 40	Brown	\N	1350000	{"widthCm": 28, "heightCm": 14, "lengthCm": 38, "weightGrams": 2600}	{}	\N	[]	ACTIVE	2026-12-21 09:36:54.025+00	\N	\N	\N	\N	\N
9c031ea4-f6d4-4c3b-8a30-65e930071d8a	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	ee17a99b-c46b-466b-90eb-703f73bcd458	f500d3c3-843b-47df-98b7-0aa9e5623f9d	Navy everyday backpack	A navy backpack with a front zip pocket and top handle. Its simple shape makes it a practical option for everyday essentials, commuting or short trips.	GOOD	One size	Navy	\N	1850000	{"widthCm": 32, "heightCm": 18, "lengthCm": 42, "weightGrams": 4200}	{}	\N	[]	ACTIVE	2026-12-21 09:36:54.027+00	\N	\N	\N	\N	\N
62f529bd-0977-4273-b247-bfec4f521ae3	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	9f08e4a9-bb1e-4e45-87d5-f9c17df35be0	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	\N	\N	\N	\N	\N	\N	\N	\N	{}	\N	[]	DRAFT	\N	\N	\N	\N	\N	\N
1bc56ea2-f7cf-4a2b-ab34-44424dbf35f4	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	c076d5d5-fceb-46fb-80b1-8ae438be1af1	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	Classic denim jeans	Everyday denim with a timeless straight-leg silhouette and a classic five-pocket look. A versatile secondhand staple that pairs easily with shirts, knits and jackets.	GOOD	M	Blue	\N	195000	{"widthCm": 22, "heightCm": 6, "lengthCm": 28, "weightGrams": 750}	{"hip": 98, "waist": 76, "inseam": 74}	\N	[]	PENDING_REVIEW	\N	\N	\N	\N	\N	\N
5f786e61-1720-4798-a858-cce1537eb059	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	d954e658-d7c9-4706-8582-3f6ec7548147	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	Blue floral summer dress	A blue floral dress with a relaxed summer feel. Light, easy to style and suitable for casual days. Please compare the measurements with a favourite dress before purchasing.	GOOD	M	Blue	\N	260000	{"widthCm": 25, "heightCm": 10, "lengthCm": 32, "weightGrams": 1400}	{"chest": 92, "waist": 76, "length": 98}	\N	[]	SUSPENDED	\N	\N	\N	\N	\N	\N
e3c8cb27-8b9e-4f78-909a-16456ca49d33	2026-12-21 09:36:53.714905	2026-12-21 15:41:24.802204	d954e658-d7c9-4706-8582-3f6ec7548147	3922d2c3-2b44-409d-a995-5a51bb404b02	Blue floral summer dress	A blue floral dress with a relaxed summer feel. Light, easy to style and suitable for casual days. Please compare the measurements with a favourite dress before purchasing.	GOOD	M	Blue	\N	145000	{"widthCm": 18, "heightCm": 4, "lengthCm": 24, "weightGrams": 350}	{"chest": 92, "waist": 76, "length": 98}	\N	[]	SOLD	2026-12-21 09:36:54.009+00	\N	\N	2026-12-21 15:41:24.827+00	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	\N
bf196224-50e4-499f-bc84-56aacd39815b	2026-12-21 09:36:53.714905	2026-12-21 15:53:33.179412	c076d5d5-fceb-46fb-80b1-8ae438be1af1	3922d2c3-2b44-409d-a995-5a51bb404b02	Classic denim jeans	Everyday denim with a timeless straight-leg silhouette and a classic five-pocket look. A versatile secondhand staple that pairs easily with shirts, knits and jackets.	GOOD	M	Blue	\N	1850000	{"widthCm": 32, "heightCm": 18, "lengthCm": 42, "weightGrams": 4200}	{"hip": 98, "waist": 76, "inseam": 74}	\N	[]	SOLD	2026-12-21 09:36:54.005+00	\N	\N	2026-12-21 15:53:33.202+00	2d7c4963-ba82-4303-98eb-80a01c5f9af1	\N
461f3ba0-032e-4751-9370-645753e37700	2026-12-21 09:36:53.714905	2026-12-21 16:19:00.388078	ee17a99b-c46b-466b-90eb-703f73bcd458	3922d2c3-2b44-409d-a995-5a51bb404b02	Navy everyday backpack	A navy backpack with a front zip pocket and top handle. Its simple shape makes it a practical option for everyday essentials, commuting or short trips.	GOOD	One size	Navy	\N	340000	{"widthCm": 28, "heightCm": 14, "lengthCm": 38, "weightGrams": 2600}	{}	\N	[]	SOLD	2026-12-21 09:36:54.015+00	\N	\N	2026-12-21 16:19:00.407+00	0acaa616-7536-4b2d-9cf7-28ff33052791	\N
85193909-0050-4183-bacf-85e3fc358b12	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	dec869c4-291c-40cf-9138-1facb41f1819	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	Black biker jacket	A black biker-style jacket with a notched collar and zip details. A statement layer for everyday outfits, offered pre-loved for its next owner.	GOOD	M	Black	\N	340000	{"widthCm": 28, "heightCm": 14, "lengthCm": 38, "weightGrams": 2600}	{"chest": 96, "length": 60, "sleeve": 58, "shoulder": 42}	\N	[]	INACTIVE	2026-12-21 09:36:54.032+00	\N	\N	\N	\N	\N
430ca778-9889-4fee-b1e6-4d2a3f8219d4	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b2b437df-a078-4dc5-b37a-5cd0985d4956	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	Brown lace-up sneakers	Brown low-top lace-up sneakers with a contrasting white sole. A comfortable-looking casual style for everyday outfits. Check the listed size before purchasing.	GOOD	EU 40	Brown	\N	420000	{"widthCm": 32, "heightCm": 18, "lengthCm": 42, "weightGrams": 4200}	{}	\N	[]	HELD	2026-12-21 09:36:54.034+00	\N	2026-12-21 09:46:54.034+00	\N	\N	\N
5e0af6da-5579-40fa-9ec4-a9a1e95d33b4	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	ee17a99b-c46b-466b-90eb-703f73bcd458	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	Navy everyday backpack	A navy backpack with a front zip pocket and top handle. Its simple shape makes it a practical option for everyday essentials, commuting or short trips.	GOOD	One size	Navy	\N	550000	{"widthCm": 18, "heightCm": 4, "lengthCm": 24, "weightGrams": 350}	{}	\N	[]	SOLD	2026-12-21 09:36:54.035+00	\N	\N	2026-12-21 09:36:54.035+00	\N	\N
b4e54d3f-e07f-47b7-b89f-b3f619a27046	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	d954e658-d7c9-4706-8582-3f6ec7548147	3922d2c3-2b44-409d-a995-5a51bb404b02	Blue floral summer dress	A blue floral dress with a relaxed summer feel. Light, easy to style and suitable for casual days. Please compare the measurements with a favourite dress before purchasing.	GOOD	M	Blue	\N	200000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{"chest": 92, "waist": 76, "length": 98}	\N	[]	HELD	2026-12-21 09:36:54.051+00	\N	\N	\N	\N	f1859b0e-70b0-4afa-9f0c-c2ad0826a841
27f35b5c-9b44-4375-826b-7b4612d50652	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	dec869c4-291c-40cf-9138-1facb41f1819	3922d2c3-2b44-409d-a995-5a51bb404b02	Black biker jacket	A black biker-style jacket with a notched collar and zip details. A statement layer for everyday outfits, offered pre-loved for its next owner.	GOOD	M	Black	\N	200000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{"chest": 96, "length": 60, "sleeve": 58, "shoulder": 42}	\N	[]	SOLD	2026-12-21 09:36:54.054+00	\N	\N	2026-12-21 02:36:53.714+00	01be890e-fc9c-4aec-a477-4c26a9f5a008	\N
460d719f-ed69-440b-a9cb-24a26c6f1083	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	9f08e4a9-bb1e-4e45-87d5-f9c17df35be0	3922d2c3-2b44-409d-a995-5a51bb404b02	Cream open-knit poncho	A lightweight open-knit poncho in a soft cream shade, finished with a fringed hem. Easy to layer over a simple top for cooler evenings. Pre-loved and ready for another wardrobe.	GOOD	One size	Cream	\N	200000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{"chest": 110, "length": 65}	\N	[]	SOLD	2026-12-21 09:36:54.057+00	\N	\N	2026-12-19 09:36:54.059+00	7b29c15f-b0f0-470c-a5d4-253cb2a79f8a	\N
d5fe59d8-797c-4661-b5c2-ddaf1f37fc3d	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	c076d5d5-fceb-46fb-80b1-8ae438be1af1	f500d3c3-843b-47df-98b7-0aa9e5623f9d	Classic denim jeans	Everyday denim with a timeless straight-leg silhouette and a classic five-pocket look. A versatile secondhand staple that pairs easily with shirts, knits and jackets.	GOOD	M	Blue	\N	200000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{"hip": 98, "waist": 76, "inseam": 74}	\N	[]	SOLD	2026-12-21 09:36:54.06+00	\N	\N	2026-12-18 09:36:54.061+00	2b3dbbd3-da33-49df-822b-caf20c5a6131	\N
42d91bbe-2875-46fa-b800-eff9b3d8ba5d	2026-12-21 09:36:53.714905	2026-12-21 09:47:50.031441	c076d5d5-fceb-46fb-80b1-8ae438be1af1	3922d2c3-2b44-409d-a995-5a51bb404b02	Classic denim jeans	Everyday denim with a timeless straight-leg silhouette and a classic five-pocket look. A versatile secondhand staple that pairs easily with shirts, knits and jackets.	GOOD	M	Blue	\N	200000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{"hip": 98, "waist": 76, "inseam": 74}	\N	[]	ACTIVE	2026-12-21 09:36:54.048+00	\N	\N	\N	\N	\N
f5e6d9d5-6ee1-4843-bf1d-7d7d4926e1f6	2026-12-21 09:36:53.714905	2026-12-21 13:01:38.54519	9f08e4a9-bb1e-4e45-87d5-f9c17df35be0	3922d2c3-2b44-409d-a995-5a51bb404b02	Cream open-knit poncho	A lightweight open-knit poncho in a soft cream shade, finished with a fringed hem. Easy to layer over a simple top for cooler evenings. Pre-loved and ready for another wardrobe.	GOOD	One size	Cream	\N	200000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{"chest": 110, "length": 65}	\N	[]	SOLD	2026-12-21 09:36:54.043+00	\N	\N	2026-12-21 13:01:38.551+00	b19d50d5-089a-4f0f-acb1-16f4e5cecf14	\N
87028cf6-0ea2-4e46-b722-8390abfb9c14	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	d954e658-d7c9-4706-8582-3f6ec7548147	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	Blue floral summer dress	A blue floral dress with a relaxed summer feel. Light, easy to style and suitable for casual days. Please compare the measurements with a favourite dress before purchasing.	GOOD	M	Blue	\N	200000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{"chest": 92, "waist": 76, "length": 98}	\N	[]	SOLD	2026-12-21 09:36:54.062+00	\N	\N	2026-12-17 09:36:54.063+00	903820bb-a863-4a8a-8770-da72a716f932	\N
52dcfa3f-7572-42f7-9997-e7edb645fee8	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	dec869c4-291c-40cf-9138-1facb41f1819	3922d2c3-2b44-409d-a995-5a51bb404b02	Black biker jacket	A black biker-style jacket with a notched collar and zip details. A statement layer for everyday outfits, offered pre-loved for its next owner.	GOOD	M	Black	\N	200000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{"chest": 96, "length": 60, "sleeve": 58, "shoulder": 42}	\N	[]	SOLD	2026-12-21 09:36:54.064+00	\N	\N	2026-12-16 09:36:54.065+00	e6d934b1-4a4d-470f-8528-27fc989b58fd	\N
9e715d60-5ce4-4499-97b0-4e1181d000e4	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b2b437df-a078-4dc5-b37a-5cd0985d4956	f500d3c3-843b-47df-98b7-0aa9e5623f9d	Brown lace-up sneakers	Brown low-top lace-up sneakers with a contrasting white sole. A comfortable-looking casual style for everyday outfits. Check the listed size before purchasing.	GOOD	EU 40	Brown	\N	200000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{}	\N	[]	SOLD	2026-12-21 09:36:54.066+00	\N	\N	2026-12-15 09:36:54.068+00	f0c2b836-9f61-4a3e-bb20-abdf63948fa1	\N
faa33348-0ad3-4c57-91b1-9a0c0fb69cce	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	ee17a99b-c46b-466b-90eb-703f73bcd458	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	Navy everyday backpack	A navy backpack with a front zip pocket and top handle. Its simple shape makes it a practical option for everyday essentials, commuting or short trips.	GOOD	One size	Navy	\N	200000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{}	\N	[]	ACTIVE	2026-12-21 09:36:54.069+00	\N	\N	\N	\N	\N
b0b2fe87-33da-4b93-8cd0-e235af7141a6	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	9f08e4a9-bb1e-4e45-87d5-f9c17df35be0	3922d2c3-2b44-409d-a995-5a51bb404b02	Cream open-knit poncho	A lightweight open-knit poncho in a soft cream shade, finished with a fringed hem. Easy to layer over a simple top for cooler evenings. Pre-loved and ready for another wardrobe.	GOOD	One size	Cream	\N	200000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{"chest": 110, "length": 65}	\N	[]	SOLD	2026-12-21 09:36:54.07+00	\N	\N	2026-12-13 09:36:54.072+00	0db2fac3-68d5-4ed5-9d65-c3534ae6182d	\N
56454631-34a2-4ba4-aa42-adc9d088330a	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	c076d5d5-fceb-46fb-80b1-8ae438be1af1	f500d3c3-843b-47df-98b7-0aa9e5623f9d	Classic denim jeans	Everyday denim with a timeless straight-leg silhouette and a classic five-pocket look. A versatile secondhand staple that pairs easily with shirts, knits and jackets.	GOOD	M	Blue	\N	200000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{"hip": 98, "waist": 76, "inseam": 74}	\N	[]	SOLD	2026-12-21 09:36:54.072+00	\N	\N	2026-12-12 09:36:54.074+00	7e3cf0a0-5eee-4cf0-9c66-88008bd0dc7c	\N
9d35c7ee-ef5e-46c5-aa4a-a2625978462d	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	d954e658-d7c9-4706-8582-3f6ec7548147	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	Blue floral summer dress	A blue floral dress with a relaxed summer feel. Light, easy to style and suitable for casual days. Please compare the measurements with a favourite dress before purchasing.	GOOD	M	Blue	\N	200000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{"chest": 92, "waist": 76, "length": 98}	\N	[]	SOLD	2026-12-21 09:36:54.075+00	\N	\N	2026-12-11 09:36:54.076+00	fb3d6658-cdd7-4fa4-8475-381e77c7965e	\N
55754b5c-b99c-4c1b-bacb-994ceb4ef296	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	dec869c4-291c-40cf-9138-1facb41f1819	3922d2c3-2b44-409d-a995-5a51bb404b02	Black biker jacket	A black biker-style jacket with a notched collar and zip details. A statement layer for everyday outfits, offered pre-loved for its next owner.	GOOD	M	Black	\N	200000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{"chest": 96, "length": 60, "sleeve": 58, "shoulder": 42}	\N	[]	SOLD	2026-12-21 09:36:54.077+00	\N	\N	2026-12-10 09:36:54.078+00	57aad1c4-04c8-437d-ba07-40d8605e4e87	\N
e8d9008e-3430-44ee-a3d7-f2457d3599b9	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b2b437df-a078-4dc5-b37a-5cd0985d4956	f500d3c3-843b-47df-98b7-0aa9e5623f9d	Brown lace-up sneakers	Brown low-top lace-up sneakers with a contrasting white sole. A comfortable-looking casual style for everyday outfits. Check the listed size before purchasing.	GOOD	EU 40	Brown	\N	200000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{}	\N	[]	SOLD	2026-12-21 09:36:54.079+00	\N	\N	2026-12-09 09:36:54.081+00	d0b79181-02df-4b0d-b47c-c62bad4d09aa	\N
15088c70-041c-407e-8db6-ffb69fe9b440	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	ee17a99b-c46b-466b-90eb-703f73bcd458	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	Navy everyday backpack	A navy backpack with a front zip pocket and top handle. Its simple shape makes it a practical option for everyday essentials, commuting or short trips.	GOOD	One size	Navy	\N	200000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{}	\N	[]	ACTIVE	2026-12-21 09:36:54.081+00	\N	\N	\N	\N	\N
157c7065-4d74-4039-a160-f4056212a10a	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	9f08e4a9-bb1e-4e45-87d5-f9c17df35be0	3922d2c3-2b44-409d-a995-5a51bb404b02	Cream open-knit poncho	A lightweight open-knit poncho in a soft cream shade, finished with a fringed hem. Easy to layer over a simple top for cooler evenings. Pre-loved and ready for another wardrobe.	GOOD	One size	Cream	\N	200000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{"chest": 110, "length": 65}	\N	[]	SOLD	2026-12-21 09:36:54.083+00	\N	\N	2026-12-07 09:36:54.084+00	39cdc859-ae31-4d50-b896-a82f896db77b	\N
94d6bd1a-f9cb-4c7a-b989-3397fb8e4d7f	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	c076d5d5-fceb-46fb-80b1-8ae438be1af1	f500d3c3-843b-47df-98b7-0aa9e5623f9d	Classic denim jeans	Everyday denim with a timeless straight-leg silhouette and a classic five-pocket look. A versatile secondhand staple that pairs easily with shirts, knits and jackets.	GOOD	M	Blue	\N	200000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{"hip": 98, "waist": 76, "inseam": 74}	\N	[]	SOLD	2026-12-21 09:36:54.085+00	\N	\N	2026-12-06 09:36:54.087+00	35e700c1-d19e-457f-84bc-45671492f643	\N
9fbfa48f-e5fd-4dd5-b7f6-f9d09bca80f7	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	d954e658-d7c9-4706-8582-3f6ec7548147	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	Blue floral summer dress	A blue floral dress with a relaxed summer feel. Light, easy to style and suitable for casual days. Please compare the measurements with a favourite dress before purchasing.	GOOD	M	Blue	\N	200000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{"chest": 92, "waist": 76, "length": 98}	\N	[]	SOLD	2026-12-21 09:36:54.087+00	\N	\N	2026-12-05 09:36:54.089+00	4f0c4630-94dd-4ff7-a9cf-dc87095ef6a1	\N
9d825b3f-7efe-4ae5-988b-0d8921a7d212	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	dec869c4-291c-40cf-9138-1facb41f1819	3922d2c3-2b44-409d-a995-5a51bb404b02	Black biker jacket	A black biker-style jacket with a notched collar and zip details. A statement layer for everyday outfits, offered pre-loved for its next owner.	GOOD	M	Black	\N	200000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{"chest": 96, "length": 60, "sleeve": 58, "shoulder": 42}	\N	[]	SOLD	2026-12-21 09:36:54.089+00	\N	\N	2026-12-04 09:36:54.091+00	c1a6de76-892f-4d1f-83c5-0bcb0e4f347e	\N
ad8ccc2e-bfee-4bf2-b22f-ec805da2d200	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b2b437df-a078-4dc5-b37a-5cd0985d4956	f500d3c3-843b-47df-98b7-0aa9e5623f9d	Brown lace-up sneakers	Brown low-top lace-up sneakers with a contrasting white sole. A comfortable-looking casual style for everyday outfits. Check the listed size before purchasing.	GOOD	EU 40	Brown	\N	200000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{}	\N	[]	SOLD	2026-12-21 09:36:54.092+00	\N	\N	2026-12-03 09:36:54.093+00	72341daf-e6e6-48c1-a307-646f6cdaa7c4	\N
dd893801-d8e8-4046-a704-2b7dc857494e	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	ee17a99b-c46b-466b-90eb-703f73bcd458	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	Navy everyday backpack	A navy backpack with a front zip pocket and top handle. Its simple shape makes it a practical option for everyday essentials, commuting or short trips.	GOOD	One size	Navy	\N	200000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{}	\N	[]	ACTIVE	2026-12-21 09:36:54.094+00	\N	\N	\N	\N	\N
b9bf9fee-a1d3-42ac-abb9-3c68183a7703	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	9f08e4a9-bb1e-4e45-87d5-f9c17df35be0	3922d2c3-2b44-409d-a995-5a51bb404b02	Cream open-knit poncho	A lightweight open-knit poncho in a soft cream shade, finished with a fringed hem. Easy to layer over a simple top for cooler evenings. Pre-loved and ready for another wardrobe.	GOOD	One size	Cream	\N	200000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{"chest": 110, "length": 65}	\N	[]	SOLD	2026-12-21 09:36:54.095+00	\N	\N	2026-12-01 09:36:54.096+00	0cc56a11-2a53-47cc-9e88-78100329cffa	\N
06fdc6c7-75cc-4273-b286-472e5a3e7dc2	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	c076d5d5-fceb-46fb-80b1-8ae438be1af1	f500d3c3-843b-47df-98b7-0aa9e5623f9d	Classic denim jeans	Everyday denim with a timeless straight-leg silhouette and a classic five-pocket look. A versatile secondhand staple that pairs easily with shirts, knits and jackets.	GOOD	M	Blue	\N	200000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{"hip": 98, "waist": 76, "inseam": 74}	\N	[]	SOLD	2026-12-21 09:36:54.097+00	\N	\N	2026-11-30 09:36:54.098+00	41c0a461-50c0-4695-8d1e-4aad18a477ac	\N
360a88ee-ee55-45b4-a2f4-d674bf3640e5	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	9f08e4a9-bb1e-4e45-87d5-f9c17df35be0	3922d2c3-2b44-409d-a995-5a51bb404b02	Cream open-knit poncho	A lightweight open-knit poncho in a soft cream shade, finished with a fringed hem. Easy to layer over a simple top for cooler evenings. Pre-loved and ready for another wardrobe.	GOOD	One size	Cream	\N	220000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{"chest": 110, "length": 65}	\N	[]	SOLD	2026-12-21 09:36:54.099+00	\N	\N	2026-12-21 09:36:54.099+00	9d09de58-bda9-4d8f-a2e7-464be22987cf	\N
f0f225d6-1f1c-4628-8cd0-8c24a817bfe3	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	c076d5d5-fceb-46fb-80b1-8ae438be1af1	3922d2c3-2b44-409d-a995-5a51bb404b02	Classic denim jeans	Everyday denim with a timeless straight-leg silhouette and a classic five-pocket look. A versatile secondhand staple that pairs easily with shirts, knits and jackets.	GOOD	M	Blue	\N	220000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{"hip": 98, "waist": 76, "inseam": 74}	\N	[]	SOLD	2026-12-21 09:36:54.102+00	\N	\N	2026-12-21 09:36:54.099+00	bd54aaea-d0af-45c9-a182-d7af2664515e	\N
caa07f70-833d-4d38-b1bc-412f3c53d765	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	d954e658-d7c9-4706-8582-3f6ec7548147	3922d2c3-2b44-409d-a995-5a51bb404b02	Blue floral summer dress	A blue floral dress with a relaxed summer feel. Light, easy to style and suitable for casual days. Please compare the measurements with a favourite dress before purchasing.	GOOD	M	Blue	\N	220000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{"chest": 92, "waist": 76, "length": 98}	\N	[]	SOLD	2026-12-21 09:36:54.104+00	\N	\N	2026-12-21 09:36:54.099+00	6ee7ff3a-2ddf-49a1-8636-1e2109ccdc95	\N
99062657-27a5-4424-8c88-3c5d058391ce	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	dec869c4-291c-40cf-9138-1facb41f1819	3922d2c3-2b44-409d-a995-5a51bb404b02	Black biker jacket	A black biker-style jacket with a notched collar and zip details. A statement layer for everyday outfits, offered pre-loved for its next owner.	GOOD	M	Black	\N	220000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{"chest": 96, "length": 60, "sleeve": 58, "shoulder": 42}	\N	[]	SOLD	2026-12-21 09:36:54.105+00	\N	\N	2026-12-21 09:36:54.099+00	edaa7af0-86f1-4920-a22b-3bd026f5c70f	\N
7c57f043-1341-48bc-932f-e277c4271669	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	c076d5d5-fceb-46fb-80b1-8ae438be1af1	f500d3c3-843b-47df-98b7-0aa9e5623f9d	Classic denim jeans	Everyday denim with a timeless straight-leg silhouette and a classic five-pocket look. A versatile secondhand staple that pairs easily with shirts, knits and jackets.	GOOD	M	Blue	\N	220000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{"hip": 98, "waist": 76, "inseam": 74}	\N	[]	SOLD	2026-12-21 09:36:54.107+00	\N	\N	2026-12-21 09:36:54.099+00	ffc3e230-ed32-4b98-bdb3-313f56dcc9b0	\N
b87bc039-ada4-4515-899f-d259f325d83e	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	d954e658-d7c9-4706-8582-3f6ec7548147	f500d3c3-843b-47df-98b7-0aa9e5623f9d	Blue floral summer dress	A blue floral dress with a relaxed summer feel. Light, easy to style and suitable for casual days. Please compare the measurements with a favourite dress before purchasing.	GOOD	M	Blue	\N	220000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{"chest": 92, "waist": 76, "length": 98}	\N	[]	SOLD	2026-12-21 09:36:54.108+00	\N	\N	2026-12-21 09:36:54.099+00	d472c46d-ec9f-4f6b-b0f2-a698b822ffbd	\N
93294b02-c287-41f4-8ad8-f59d82a70a20	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	dec869c4-291c-40cf-9138-1facb41f1819	f500d3c3-843b-47df-98b7-0aa9e5623f9d	Black biker jacket	A black biker-style jacket with a notched collar and zip details. A statement layer for everyday outfits, offered pre-loved for its next owner.	GOOD	M	Black	\N	220000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{"chest": 96, "length": 60, "sleeve": 58, "shoulder": 42}	\N	[]	SOLD	2026-12-21 09:36:54.11+00	\N	\N	2026-12-21 09:36:54.099+00	29d04eb7-0073-4d81-9ee6-b31c21a937ac	\N
24ad1572-6cbd-4e3d-9b96-7716397be254	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b2b437df-a078-4dc5-b37a-5cd0985d4956	f500d3c3-843b-47df-98b7-0aa9e5623f9d	Brown lace-up sneakers	Brown low-top lace-up sneakers with a contrasting white sole. A comfortable-looking casual style for everyday outfits. Check the listed size before purchasing.	GOOD	EU 40	Brown	\N	220000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{}	\N	[]	SOLD	2026-12-21 09:36:54.112+00	\N	\N	2026-12-21 09:36:54.099+00	0b605cb3-1c13-41e5-8bbd-bf4503ff2b76	\N
bce92774-ce2d-470b-8e5b-4aeebd2248d5	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	d954e658-d7c9-4706-8582-3f6ec7548147	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	Blue floral summer dress	A blue floral dress with a relaxed summer feel. Light, easy to style and suitable for casual days. Please compare the measurements with a favourite dress before purchasing.	GOOD	M	Blue	\N	220000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{"chest": 92, "waist": 76, "length": 98}	\N	[]	SOLD	2026-12-21 09:36:54.113+00	\N	\N	2026-12-21 09:36:54.099+00	c7868818-d6ff-4298-aaba-c2385f0e3238	\N
3c1b5b7d-2048-4ddc-ae68-6422bf8c01c8	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	dec869c4-291c-40cf-9138-1facb41f1819	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	Black biker jacket	A black biker-style jacket with a notched collar and zip details. A statement layer for everyday outfits, offered pre-loved for its next owner.	GOOD	M	Black	\N	220000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{"chest": 96, "length": 60, "sleeve": 58, "shoulder": 42}	\N	[]	SOLD	2026-12-21 09:36:54.115+00	\N	\N	2026-12-21 09:36:54.099+00	6a6a5775-1584-4737-b5d3-745f7b5bac7e	\N
028ec013-cf27-4976-8897-5455c1b5dc9c	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b2b437df-a078-4dc5-b37a-5cd0985d4956	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	Brown lace-up sneakers	Brown low-top lace-up sneakers with a contrasting white sole. A comfortable-looking casual style for everyday outfits. Check the listed size before purchasing.	GOOD	EU 40	Brown	\N	220000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{}	\N	[]	SOLD	2026-12-21 09:36:54.117+00	\N	\N	2026-12-21 09:36:54.099+00	c0470d4e-92e4-4857-bbf1-62451ad06c5e	\N
77e1534c-32ea-4cfe-a86a-a5d0e6e8d86f	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	9f08e4a9-bb1e-4e45-87d5-f9c17df35be0	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	Cream open-knit poncho	A lightweight open-knit poncho in a soft cream shade, finished with a fringed hem. Easy to layer over a simple top for cooler evenings. Pre-loved and ready for another wardrobe.	GOOD	One size	Cream	\N	220000	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	{"chest": 110, "length": 65}	\N	[]	SOLD	2026-12-21 09:36:54.118+00	\N	\N	2026-12-21 09:36:54.099+00	9a6c2b7e-168f-4915-ba7b-a08e0ac2cae8	\N
41c8c280-2c0c-4e78-8c7c-313653556234	2026-12-21 09:36:53.714905	2026-12-21 09:42:24.569681	d954e658-d7c9-4706-8582-3f6ec7548147	3922d2c3-2b44-409d-a995-5a51bb404b02	Blue floral summer dress	A blue floral dress with a relaxed summer feel. Light, easy to style and suitable for casual days. Please compare the measurements with a favourite dress before purchasing.	GOOD	M	Blue	\N	2000	{"widthCm": 25, "heightCm": 10, "lengthCm": 32, "weightGrams": 1400}	{"chest": 92, "waist": 76, "length": 98}	\N	[]	ACTIVE	2026-12-21 09:36:53.961+00	\N	\N	\N	\N	\N
fa5c35fd-2732-4669-8983-bdc0f9177948	2026-12-21 09:36:53.714905	2026-12-21 12:41:10.069761	b2b437df-a078-4dc5-b37a-5cd0985d4956	3922d2c3-2b44-409d-a995-5a51bb404b02	Brown lace-up sneakers	Brown low-top lace-up sneakers with a contrasting white sole. A comfortable-looking casual style for everyday outfits. Check the listed size before purchasing.	GOOD	EU 40	Brown	\N	260000	{"widthCm": 25, "heightCm": 10, "lengthCm": 32, "weightGrams": 1400}	{}	\N	[]	SOLD	2026-12-21 09:36:54.013+00	\N	\N	2026-12-21 12:41:10.076+00	6d450e19-6c9e-418a-bb8e-c212135ae223	\N
\.


--
-- Data for Name: shipments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.shipments (id, "createdAt", "updatedAt", "orderId", state, "orderCode", payload, input, "quotedParcel", "codAmount", "carrierFee", "nextQueryAt", "providerStatus", "providerUpdatedAt", "pickedObservedAt", "cancelRequestedAt", "returnRequestedAt", "codCollectedAt", "carrierTransferredAt", "reviewReason", "deliveryEvidence") FROM stdin;
36dbc487-b1cb-4d9b-a878-360ca85d86f2	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	f1859b0e-70b0-4afa-9f0c-c2ad0826a841	BOOKED	\N	{"seed": true, "simulated": true}	{"to": {"name": "Minh Anh", "phone": "0901234567", "wardName": "Phường 28", "countryCode": "VN", "addressLine1": "123 Bình Quới", "provinceName": "Hồ Chí Minh"}, "from": {"name": "Kho Second Story (Linh Nguyễn)", "phone": "0909876541", "wardName": "Phường Bến Nghé", "countryCode": "VN", "addressLine1": "158 Đồng Khởi, Bến Nghé, Quận 1", "provinceName": "Hồ Chí Minh"}, "value": 200000, "parcel": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	230000	\N	\N	picked	2026-12-21 02:36:53.714+00	2026-12-21 02:36:53.714+00	\N	\N	\N	\N	\N	\N
10f01146-cc20-40e8-8f66-5bb47f2dbef4	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	01be890e-fc9c-4aec-a477-4c26a9f5a008	BOOKED	\N	{"seed": true, "simulated": true}	{"to": {"name": "Minh Anh", "phone": "0901234567", "wardName": "Phường 28", "countryCode": "VN", "addressLine1": "123 Bình Quới", "provinceName": "Hồ Chí Minh"}, "from": {"name": "Kho Second Story (Linh Nguyễn)", "phone": "0909876541", "wardName": "Phường Bến Nghé", "countryCode": "VN", "addressLine1": "158 Đồng Khởi, Bến Nghé, Quận 1", "provinceName": "Hồ Chí Minh"}, "value": 200000, "parcel": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	230000	\N	\N	delivered	2026-12-21 02:36:53.714+00	2026-12-21 02:36:53.714+00	\N	\N	\N	\N	\N	https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/shipper/delivery-proof-v2.jpg
5c4ee817-ebdd-4c98-b471-b3d40afa2a18	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	7b29c15f-b0f0-470c-a5d4-253cb2a79f8a	BOOKED	\N	{"seed": true, "simulated": true}	{"to": {"name": "Minh Anh", "phone": "0901234567"}, "from": {"name": "Second Story"}, "value": 200000, "parcel": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	230000	30000	\N	delivered	2026-12-19 09:36:54.059+00	2026-12-19 09:36:54.059+00	\N	\N	\N	\N	\N	\N
84faaaba-f585-4a79-bef2-6a0390dea244	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	2b3dbbd3-da33-49df-822b-caf20c5a6131	BOOKED	\N	{"seed": true, "simulated": true}	{"to": {"name": "Minh Anh", "phone": "0901234567"}, "from": {"name": "The Vintage Edit"}, "value": 200000, "parcel": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	230000	30000	\N	delivered	2026-12-18 09:36:54.061+00	2026-12-18 09:36:54.061+00	\N	\N	\N	\N	\N	\N
aaa5c1ef-fbca-4ae5-90b5-99365b4d660d	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	903820bb-a863-4a8a-8770-da72a716f932	BOOKED	\N	{"seed": true, "simulated": true}	{"to": {"name": "Minh Anh", "phone": "0901234567"}, "from": {"name": "Little Wardrobe"}, "value": 200000, "parcel": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	230000	30000	\N	delivered	2026-12-17 09:36:54.063+00	2026-12-17 09:36:54.063+00	\N	\N	\N	\N	\N	\N
3c9878e7-c293-4d64-ae4a-15526bb56400	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	e6d934b1-4a4d-470f-8528-27fc989b58fd	BOOKED	\N	{"seed": true, "simulated": true}	{"to": {"name": "Minh Anh", "phone": "0901234567"}, "from": {"name": "Second Story"}, "value": 200000, "parcel": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	230000	30000	\N	delivered	2026-12-16 09:36:54.065+00	2026-12-16 09:36:54.065+00	\N	\N	\N	\N	\N	\N
e2ba969e-eb6e-4df6-a60d-f74dbff00503	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	f0c2b836-9f61-4a3e-bb20-abdf63948fa1	BOOKED	\N	{"seed": true, "simulated": true}	{"to": {"name": "Minh Anh", "phone": "0901234567"}, "from": {"name": "The Vintage Edit"}, "value": 200000, "parcel": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	230000	30000	\N	delivered	2026-12-15 09:36:54.068+00	2026-12-15 09:36:54.068+00	\N	\N	\N	\N	\N	\N
a19813b8-7970-4a9a-b6f5-a85fa6ef0f49	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0db2fac3-68d5-4ed5-9d65-c3534ae6182d	BOOKED	\N	{"seed": true, "simulated": true}	{"to": {"name": "Minh Anh", "phone": "0901234567"}, "from": {"name": "Second Story"}, "value": 200000, "parcel": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	230000	30000	\N	delivered	2026-12-13 09:36:54.072+00	2026-12-13 09:36:54.072+00	\N	\N	\N	\N	\N	\N
ef0d241c-f2df-4fa4-a0cd-4c6d39b1a42d	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	7e3cf0a0-5eee-4cf0-9c66-88008bd0dc7c	BOOKED	\N	{"seed": true, "simulated": true}	{"to": {"name": "Minh Anh", "phone": "0901234567"}, "from": {"name": "The Vintage Edit"}, "value": 200000, "parcel": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	230000	30000	\N	delivered	2026-12-12 09:36:54.074+00	2026-12-12 09:36:54.074+00	\N	\N	\N	\N	\N	\N
9d48385c-401e-44f9-814b-116e1c964b13	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	fb3d6658-cdd7-4fa4-8475-381e77c7965e	BOOKED	\N	{"seed": true, "simulated": true}	{"to": {"name": "Minh Anh", "phone": "0901234567"}, "from": {"name": "Little Wardrobe"}, "value": 200000, "parcel": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	230000	30000	\N	delivered	2026-12-11 09:36:54.076+00	2026-12-11 09:36:54.076+00	\N	\N	\N	\N	\N	\N
7f9f60e6-e675-4ee7-9277-ee226f0a5444	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	57aad1c4-04c8-437d-ba07-40d8605e4e87	BOOKED	\N	{"seed": true, "simulated": true}	{"to": {"name": "Minh Anh", "phone": "0901234567"}, "from": {"name": "Second Story"}, "value": 200000, "parcel": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	230000	30000	\N	delivered	2026-12-10 09:36:54.078+00	2026-12-10 09:36:54.078+00	\N	\N	\N	\N	\N	\N
5aad8f52-3065-456c-a988-7e421ee6ed25	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	d0b79181-02df-4b0d-b47c-c62bad4d09aa	BOOKED	\N	{"seed": true, "simulated": true}	{"to": {"name": "Minh Anh", "phone": "0901234567"}, "from": {"name": "The Vintage Edit"}, "value": 200000, "parcel": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	230000	30000	\N	delivered	2026-12-09 09:36:54.081+00	2026-12-09 09:36:54.081+00	\N	\N	\N	\N	\N	\N
13cb4116-7dc1-492e-b1b0-b97931fab03e	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	39cdc859-ae31-4d50-b896-a82f896db77b	BOOKED	\N	{"seed": true, "simulated": true}	{"to": {"name": "Minh Anh", "phone": "0901234567"}, "from": {"name": "Second Story"}, "value": 200000, "parcel": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	230000	30000	\N	delivered	2026-12-07 09:36:54.084+00	2026-12-07 09:36:54.084+00	\N	\N	\N	\N	\N	\N
26a12698-94ba-42f6-9b0e-5e16a294cc80	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	35e700c1-d19e-457f-84bc-45671492f643	BOOKED	\N	{"seed": true, "simulated": true}	{"to": {"name": "Minh Anh", "phone": "0901234567"}, "from": {"name": "The Vintage Edit"}, "value": 200000, "parcel": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	230000	30000	\N	delivered	2026-12-06 09:36:54.087+00	2026-12-06 09:36:54.087+00	\N	\N	\N	\N	\N	\N
ecab787a-a4ad-4f9c-87e3-a1b8b05f4888	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	4f0c4630-94dd-4ff7-a9cf-dc87095ef6a1	BOOKED	\N	{"seed": true, "simulated": true}	{"to": {"name": "Minh Anh", "phone": "0901234567"}, "from": {"name": "Little Wardrobe"}, "value": 200000, "parcel": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	230000	30000	\N	delivered	2026-12-05 09:36:54.089+00	2026-12-05 09:36:54.089+00	\N	\N	\N	\N	\N	\N
5331bca3-c8e0-4750-a093-e3e59d514b30	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	c1a6de76-892f-4d1f-83c5-0bcb0e4f347e	BOOKED	\N	{"seed": true, "simulated": true}	{"to": {"name": "Minh Anh", "phone": "0901234567"}, "from": {"name": "Second Story"}, "value": 200000, "parcel": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	230000	30000	\N	delivered	2026-12-04 09:36:54.091+00	2026-12-04 09:36:54.091+00	\N	\N	\N	\N	\N	\N
f5cd2790-e802-4390-8039-e59e5507ec1d	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	72341daf-e6e6-48c1-a307-646f6cdaa7c4	BOOKED	\N	{"seed": true, "simulated": true}	{"to": {"name": "Minh Anh", "phone": "0901234567"}, "from": {"name": "The Vintage Edit"}, "value": 200000, "parcel": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	230000	30000	\N	delivered	2026-12-03 09:36:54.093+00	2026-12-03 09:36:54.093+00	\N	\N	\N	\N	\N	\N
3dfee6fb-cf62-469c-ad85-7ea62d8bdde3	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0cc56a11-2a53-47cc-9e88-78100329cffa	BOOKED	\N	{"seed": true, "simulated": true}	{"to": {"name": "Minh Anh", "phone": "0901234567"}, "from": {"name": "Second Story"}, "value": 200000, "parcel": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	230000	30000	\N	delivered	2026-12-01 09:36:54.096+00	2026-12-01 09:36:54.096+00	\N	\N	\N	\N	\N	\N
eba8f129-ddd4-4115-beb4-9370ef25656e	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	41c0a461-50c0-4695-8d1e-4aad18a477ac	BOOKED	\N	{"seed": true, "simulated": true}	{"to": {"name": "Minh Anh", "phone": "0901234567"}, "from": {"name": "The Vintage Edit"}, "value": 200000, "parcel": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	230000	30000	\N	delivered	2026-11-30 09:36:54.098+00	2026-11-30 09:36:54.098+00	\N	\N	\N	\N	\N	\N
ffc5f409-43ba-4a7c-974c-0814612185ab	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	9d09de58-bda9-4d8f-a2e7-464be22987cf	BOOKED	\N	{"seed": true, "simulated": true}	{"to": {"name": "Tuấn Trần", "phone": "0903334455"}, "from": {"name": "Second Story"}, "value": 220000, "parcel": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	245000	25000	\N	delivered	2026-12-21 09:36:54.099+00	2026-12-21 09:36:54.099+00	\N	\N	\N	\N	\N	https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/shipper/delivery-proof-v2.jpg
ee88f0b1-03c8-4933-9142-dc009483145c	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	bd54aaea-d0af-45c9-a182-d7af2664515e	BOOKED	\N	{"seed": true, "simulated": true}	{"to": {"name": "Minh Anh", "phone": "0901234567"}, "from": {"name": "Second Story"}, "value": 220000, "parcel": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	245000	25000	\N	delivered	2026-12-21 09:36:54.099+00	2026-12-21 09:36:54.099+00	\N	\N	\N	\N	\N	https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/shipper/delivery-proof-v2.jpg
c829c07a-48aa-4af6-9694-286a99baaaea	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	6ee7ff3a-2ddf-49a1-8636-1e2109ccdc95	BOOKED	\N	{"seed": true, "simulated": true}	{"to": {"name": "Hà Phạm", "phone": "0904445566"}, "from": {"name": "Second Story"}, "value": 220000, "parcel": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	245000	25000	\N	delivered	2026-12-21 09:36:54.099+00	2026-12-21 09:36:54.099+00	\N	\N	\N	\N	\N	https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/shipper/delivery-proof-v2.jpg
e6424757-4727-40ce-949e-82c77efac56a	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	edaa7af0-86f1-4920-a22b-3bd026f5c70f	BOOKED	\N	{"seed": true, "simulated": true}	{"to": {"name": "Seed Admin", "phone": "0901112233"}, "from": {"name": "Second Story"}, "value": 220000, "parcel": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	245000	25000	\N	delivered	2026-12-21 09:36:54.099+00	2026-12-21 09:36:54.099+00	\N	\N	\N	\N	\N	https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/shipper/delivery-proof-v2.jpg
f2ff1652-7d25-470a-9822-728ddce8ffcc	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	ffc3e230-ed32-4b98-bdb3-313f56dcc9b0	BOOKED	\N	{"seed": true, "simulated": true}	{"to": {"name": "Seed Admin", "phone": "0901112233"}, "from": {"name": "The Vintage Edit"}, "value": 220000, "parcel": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	245000	25000	\N	delivered	2026-12-21 09:36:54.099+00	2026-12-21 09:36:54.099+00	\N	\N	\N	\N	\N	https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/shipper/delivery-proof-v2.jpg
cf33d233-8f5c-48aa-a8d8-91fc1050cb00	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	d472c46d-ec9f-4f6b-b0f2-a698b822ffbd	BOOKED	\N	{"seed": true, "simulated": true}	{"to": {"name": "Hà Phạm", "phone": "0904445566"}, "from": {"name": "The Vintage Edit"}, "value": 220000, "parcel": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	245000	25000	\N	delivered	2026-12-21 09:36:54.099+00	2026-12-21 09:36:54.099+00	\N	\N	\N	\N	\N	https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/shipper/delivery-proof-v2.jpg
1b4c0f80-7164-4028-9157-4d18ec9bb6ad	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	29d04eb7-0073-4d81-9ee6-b31c21a937ac	BOOKED	\N	{"seed": true, "simulated": true}	{"to": {"name": "Minh Anh", "phone": "0901234567"}, "from": {"name": "The Vintage Edit"}, "value": 220000, "parcel": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	245000	25000	\N	delivered	2026-12-21 09:36:54.099+00	2026-12-21 09:36:54.099+00	\N	\N	\N	\N	\N	https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/shipper/delivery-proof-v2.jpg
a62a44ec-766e-48a6-8491-da1641275c81	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0b605cb3-1c13-41e5-8bbd-bf4503ff2b76	BOOKED	\N	{"seed": true, "simulated": true}	{"to": {"name": "Linh Nguyễn", "phone": "0902223344"}, "from": {"name": "The Vintage Edit"}, "value": 220000, "parcel": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	245000	25000	\N	delivered	2026-12-21 09:36:54.099+00	2026-12-21 09:36:54.099+00	\N	\N	\N	\N	\N	https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/shipper/delivery-proof-v2.jpg
4a8b6988-cf5b-43a5-97aa-2bc063105996	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	c7868818-d6ff-4298-aaba-c2385f0e3238	BOOKED	\N	{"seed": true, "simulated": true}	{"to": {"name": "Linh Nguyễn", "phone": "0902223344"}, "from": {"name": "Little Wardrobe"}, "value": 220000, "parcel": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	245000	25000	\N	delivered	2026-12-21 09:36:54.099+00	2026-12-21 09:36:54.099+00	\N	\N	\N	\N	\N	https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/shipper/delivery-proof-v2.jpg
02ed844d-3365-4717-8b71-70f2624bf905	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	6a6a5775-1584-4737-b5d3-745f7b5bac7e	BOOKED	\N	{"seed": true, "simulated": true}	{"to": {"name": "Seed Admin", "phone": "0901112233"}, "from": {"name": "Little Wardrobe"}, "value": 220000, "parcel": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	245000	25000	\N	delivered	2026-12-21 09:36:54.099+00	2026-12-21 09:36:54.099+00	\N	\N	\N	\N	\N	https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/shipper/delivery-proof-v2.jpg
205e6c9c-a16b-4bfd-8075-809c3f83fb53	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	c0470d4e-92e4-4857-bbf1-62451ad06c5e	BOOKED	\N	{"seed": true, "simulated": true}	{"to": {"name": "Minh Anh", "phone": "0901234567"}, "from": {"name": "Little Wardrobe"}, "value": 220000, "parcel": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	245000	25000	\N	delivered	2026-12-21 09:36:54.099+00	2026-12-21 09:36:54.099+00	\N	\N	\N	\N	\N	https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/shipper/delivery-proof-v2.jpg
4f3674b7-15a0-40f6-9673-23f69302d7e8	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	9a6c2b7e-168f-4915-ba7b-a08e0ac2cae8	BOOKED	\N	{"seed": true, "simulated": true}	{"to": {"name": "Tuấn Trần", "phone": "0903334455"}, "from": {"name": "Little Wardrobe"}, "value": 220000, "parcel": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	245000	25000	\N	delivered	2026-12-21 09:36:54.099+00	2026-12-21 09:36:54.099+00	\N	\N	\N	\N	\N	https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/shipper/delivery-proof-v2.jpg
07f66028-063a-4ac3-8920-e415228fab7b	2026-12-21 12:41:35.238302	2026-12-21 12:45:22.48442	6d450e19-6c9e-418a-bb8e-c212135ae223	BOOKED	LY3NWU	{"items": [{"name": "Rewear combined parcel", "price": 260000, "width": 25, "height": 10, "length": 32, "weight": 1400, "quantity": 1}], "width": 25, "height": 10, "length": 32, "weight": 1400, "content": "Rewear combined parcel", "to_name": "Minh Anh", "to_phone": "0901234567", "from_name": "Kho Second Story (Linh Nguyễn)", "cod_amount": 0, "from_phone": "0909876541", "to_address": "123 Bình Quới", "order_value": 260000, "from_address": "158 Đồng Khởi, Bến Nghé, Quận 1", "to_ward_code": "21620", "required_note": "KHONGCHOXEMHANG", "from_ward_code": "20101", "to_district_id": 1462, "insurance_value": 260000, "payment_type_id": 1, "service_type_id": 2, "from_district_id": 1442, "client_order_code": "07f66028-063a-4ac3-8920-e415228fab7b", "cod_failed_amount": 0}	{"to": {"name": "Minh Anh", "phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh"}, "from": {"name": "Kho Second Story (Linh Nguyễn)", "phone": "0909876541", "wardCode": "20101", "wardName": "Phường Bến Nghé", "districtId": 1442, "provinceId": 202, "countryCode": "VN", "addressLine1": "158 Đồng Khởi, Bến Nghé, Quận 1", "districtName": "Quận 1", "provinceName": "Hồ Chí Minh"}, "value": 260000, "parcel": {"widthCm": 25, "heightCm": 10, "lengthCm": 32, "weightGrams": 1400}, "carrierShopId": 242676}	{"widthCm": 25, "heightCm": 10, "lengthCm": 32, "weightGrams": 1400}	0	20900	\N	delivered	2026-12-21 12:45:22.484+00	2026-12-21 12:42:19.058+00	\N	\N	\N	\N	\N	GHN status: delivered
cab76a7f-47bb-4de9-9412-8c8368f8d506	2026-12-21 13:40:49.229514	2026-12-21 14:45:39.109363	b19d50d5-089a-4f0f-acb1-16f4e5cecf14	BOOKED	LY3N8X	{"items": [{"name": "Rewear combined parcel", "price": 200000, "width": 20, "height": 5, "length": 25, "weight": 350, "quantity": 1}], "width": 20, "height": 5, "length": 25, "weight": 350, "content": "Rewear combined parcel", "to_name": "Minh Anh", "to_phone": "0901234567", "from_name": "Kho Second Story (Linh Nguyễn)", "cod_amount": 0, "from_phone": "0909876541", "to_address": "123 Bình Quới", "order_value": 200000, "from_address": "158 Đồng Khởi, Bến Nghé, Quận 1", "to_ward_code": "21620", "required_note": "KHONGCHOXEMHANG", "from_ward_code": "20101", "to_district_id": 1462, "insurance_value": 200000, "payment_type_id": 1, "service_type_id": 2, "from_district_id": 1442, "client_order_code": "cab76a7f-47bb-4de9-9412-8c8368f8d506", "cod_failed_amount": 0}	{"to": {"name": "Minh Anh", "phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh"}, "from": {"name": "Kho Second Story (Linh Nguyễn)", "phone": "0909876541", "wardCode": "20101", "wardName": "Phường Bến Nghé", "districtId": 1442, "provinceId": 202, "countryCode": "VN", "addressLine1": "158 Đồng Khởi, Bến Nghé, Quận 1", "districtName": "Quận 1", "provinceName": "Hồ Chí Minh"}, "value": 200000, "parcel": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}, "carrierShopId": 242676}	{"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}	0	20900	\N	returned	2026-12-21 14:45:39.116+00	2026-12-21 13:40:55.249+00	\N	\N	\N	\N	RETURN_REQUIRES_RECONCILIATION	\N
9f196b7e-ab5b-435a-9791-4c1765f77fa7	2026-12-21 14:55:25.628978	2026-12-21 14:55:38.780164	acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee	BOOKED	LY3DQA	{"items": [{"name": "Rewear combined parcel", "price": 2000, "width": 18, "height": 4, "length": 24, "weight": 350, "quantity": 1}], "width": 18, "height": 4, "length": 24, "weight": 350, "content": "Rewear combined parcel", "to_name": "Minh Anh", "to_phone": "0901234567", "from_name": "Kho Second Story (Linh Nguyễn)", "cod_amount": 0, "from_phone": "0909876541", "to_address": "123 Bình Quới", "order_value": 2000, "from_address": "158 Đồng Khởi, Bến Nghé, Quận 1", "to_ward_code": "21620", "required_note": "KHONGCHOXEMHANG", "from_ward_code": "20101", "to_district_id": 1462, "insurance_value": 2000, "payment_type_id": 1, "service_type_id": 2, "from_district_id": 1442, "client_order_code": "9f196b7e-ab5b-435a-9791-4c1765f77fa7", "cod_failed_amount": 0}	{"to": {"name": "Minh Anh", "phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh"}, "from": {"name": "Kho Second Story (Linh Nguyễn)", "phone": "0909876541", "wardCode": "20101", "wardName": "Phường Bến Nghé", "districtId": 1442, "provinceId": 202, "countryCode": "VN", "addressLine1": "158 Đồng Khởi, Bến Nghé, Quận 1", "districtName": "Quận 1", "provinceName": "Hồ Chí Minh"}, "value": 2000, "parcel": {"widthCm": 18, "heightCm": 4, "lengthCm": 24, "weightGrams": 350}, "carrierShopId": 242676}	{"widthCm": 18, "heightCm": 4, "lengthCm": 24, "weightGrams": 350}	0	20900	\N	delivered	2026-12-21 14:55:38.787+00	2026-12-21 14:55:33.636+00	\N	\N	\N	\N	\N	https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/shipper/delivery-proof-v2.jpg
328f9928-612a-4cf4-9ba7-b808b5343133	2026-12-21 15:41:45.939081	2026-12-21 15:42:06.072457	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	BOOKED	LY3DG4	{"items": [{"name": "Rewear combined parcel", "price": 145000, "width": 18, "height": 4, "length": 24, "weight": 350, "quantity": 1}], "width": 18, "height": 4, "length": 24, "weight": 350, "content": "Rewear combined parcel", "to_name": "Minh Anh", "to_phone": "0901234567", "from_name": "Kho Second Story (Linh Nguyễn)", "cod_amount": 0, "from_phone": "0909876541", "to_address": "123 Bình Quới", "order_value": 145000, "from_address": "158 Đồng Khởi, Bến Nghé, Quận 1", "to_ward_code": "21620", "required_note": "KHONGCHOXEMHANG", "from_ward_code": "20101", "to_district_id": 1462, "insurance_value": 145000, "payment_type_id": 1, "service_type_id": 2, "from_district_id": 1442, "client_order_code": "328f9928-612a-4cf4-9ba7-b808b5343133", "cod_failed_amount": 0}	{"to": {"name": "Minh Anh", "phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh"}, "from": {"name": "Kho Second Story (Linh Nguyễn)", "phone": "0909876541", "wardCode": "20101", "wardName": "Phường Bến Nghé", "districtId": 1442, "provinceId": 202, "countryCode": "VN", "addressLine1": "158 Đồng Khởi, Bến Nghé, Quận 1", "districtName": "Quận 1", "provinceName": "Hồ Chí Minh"}, "value": 145000, "parcel": {"widthCm": 18, "heightCm": 4, "lengthCm": 24, "weightGrams": 350}, "carrierShopId": 242676}	{"widthCm": 18, "heightCm": 4, "lengthCm": 24, "weightGrams": 350}	0	20900	\N	delivered	2026-12-21 15:42:06.084+00	2026-12-21 15:42:03.086+00	\N	\N	\N	\N	\N	https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/shipper/delivery-proof-v2.jpg
a51973da-b81c-41fe-81de-f6e06d46bbe6	2026-12-21 15:54:25.555449	2026-12-21 15:54:35.663637	2d7c4963-ba82-4303-98eb-80a01c5f9af1	BOOKED	LY3DU7	{"items": [{"name": "Rewear combined parcel", "price": 1850000, "width": 32, "height": 18, "length": 42, "weight": 4200, "quantity": 1}], "width": 32, "height": 18, "length": 42, "weight": 4200, "content": "Rewear combined parcel", "to_name": "Minh Anh", "to_phone": "0901234567", "from_name": "Kho Second Story (Linh Nguyễn)", "cod_amount": 0, "from_phone": "0909876541", "to_address": "123 Bình Quới", "order_value": 1850000, "from_address": "158 Đồng Khởi, Bến Nghé, Quận 1", "to_ward_code": "21620", "required_note": "KHONGCHOXEMHANG", "from_ward_code": "20101", "to_district_id": 1462, "insurance_value": 1850000, "payment_type_id": 1, "service_type_id": 2, "from_district_id": 1442, "client_order_code": "a51973da-b81c-41fe-81de-f6e06d46bbe6", "cod_failed_amount": 0}	{"to": {"name": "Minh Anh", "phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh"}, "from": {"name": "Kho Second Story (Linh Nguyễn)", "phone": "0909876541", "wardCode": "20101", "wardName": "Phường Bến Nghé", "districtId": 1442, "provinceId": 202, "countryCode": "VN", "addressLine1": "158 Đồng Khởi, Bến Nghé, Quận 1", "districtName": "Quận 1", "provinceName": "Hồ Chí Minh"}, "value": 1850000, "parcel": {"widthCm": 32, "heightCm": 18, "lengthCm": 42, "weightGrams": 4200}, "carrierShopId": 242676}	{"widthCm": 32, "heightCm": 18, "lengthCm": 42, "weightGrams": 4200}	0	43350	\N	delivered	2026-12-21 15:54:35.678+00	2026-12-21 15:54:34.819+00	\N	\N	\N	\N	\N	GHN status: delivered
16ca991d-c7eb-4ab6-9921-fcb5c2bf8f69	2026-12-21 16:15:17.287595	2026-12-21 16:34:39.817858	0acaa616-7536-4b2d-9cf7-28ff33052791	BOOKED	SIM-0F84BCAF12	{"items": [{"name": "Rewear combined parcel", "price": 340000, "width": 28, "height": 14, "length": 38, "weight": 2600, "quantity": 1}], "width": 28, "height": 14, "length": 38, "weight": 2600, "content": "Rewear combined parcel", "to_name": "Minh Anh", "to_phone": "0901234567", "from_name": "Kho Second Story (Linh Nguyễn)", "simulated": true, "cod_amount": 360900, "from_phone": "0909876541", "to_address": "123 Bình Quới", "order_value": 340000, "from_address": "158 Đồng Khởi, Bến Nghé, Quận 1", "to_ward_code": "21620", "required_note": "KHONGCHOXEMHANG", "from_ward_code": "20101", "to_district_id": 1462, "insurance_value": 340000, "payment_type_id": 1, "service_type_id": 2, "from_district_id": 1442, "client_order_code": "16ca991d-c7eb-4ab6-9921-fcb5c2bf8f69", "cod_failed_amount": 0}	{"to": {"name": "Minh Anh", "phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh"}, "from": {"name": "Kho Second Story (Linh Nguyễn)", "phone": "0909876541", "wardCode": "20101", "wardName": "Phường Bến Nghé", "districtId": 1442, "provinceId": 202, "countryCode": "VN", "addressLine1": "158 Đồng Khởi, Bến Nghé, Quận 1", "districtName": "Quận 1", "provinceName": "Hồ Chí Minh"}, "value": 340000, "parcel": {"widthCm": 28, "heightCm": 14, "lengthCm": 38, "weightGrams": 2600}, "carrierShopId": 242676}	{"widthCm": 28, "heightCm": 14, "lengthCm": 38, "weightGrams": 2600}	360900	20900	\N	delivered	2026-12-21 16:34:39.838+00	2026-12-21 16:18:49.858+00	\N	\N	2026-12-21 16:19:00.404+00	2026-12-21 16:19:00.404+00	\N	GHN status: delivered
f0aff03d-e1f8-41f3-9d25-ff1eadf8362b	2026-12-21 16:56:57.872815	2026-12-21 16:57:06.981671	76088b72-c5fc-4d8d-819d-a9b50a361b21	BOOKED	SIM-FB01D41EB1	{"items": [{"name": "Rewear combined parcel", "price": 2000, "width": 32, "height": 18, "length": 42, "weight": 4200, "quantity": 1}], "width": 32, "height": 18, "length": 42, "weight": 4200, "content": "Rewear combined parcel", "to_name": "Minh Anh", "to_phone": "0901234567", "from_name": "Kho Second Story (Linh Nguyễn)", "simulated": true, "cod_amount": 36100, "from_phone": "0909876541", "to_address": "123 Bình Quới", "order_value": 2000, "from_address": "158 Đồng Khởi, Bến Nghé, Quận 1", "to_ward_code": "21620", "required_note": "KHONGCHOXEMHANG", "from_ward_code": "20101", "to_district_id": 1462, "insurance_value": 2000, "payment_type_id": 1, "service_type_id": 2, "from_district_id": 1442, "client_order_code": "f0aff03d-e1f8-41f3-9d25-ff1eadf8362b", "cod_failed_amount": 0}	{"to": {"name": "Minh Anh", "phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh"}, "from": {"name": "Kho Second Story (Linh Nguyễn)", "phone": "0909876541", "wardCode": "20101", "wardName": "Phường Bến Nghé", "districtId": 1442, "provinceId": 202, "countryCode": "VN", "addressLine1": "158 Đồng Khởi, Bến Nghé, Quận 1", "districtName": "Quận 1", "provinceName": "Hồ Chí Minh"}, "value": 2000, "parcel": {"widthCm": 32, "heightCm": 18, "lengthCm": 42, "weightGrams": 4200}, "carrierShopId": 242676}	{"widthCm": 32, "heightCm": 18, "lengthCm": 42, "weightGrams": 4200}	36100	34100	\N	delivered	2026-12-21 16:57:07.003+00	2026-12-21 16:57:04.978+00	\N	\N	2026-12-21 16:57:07.003+00	2026-12-21 16:57:07.003+00	\N	https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/shipper/delivery-proof-v2.jpg
ada8b335-b290-43a6-8bc0-7e8396e4fed6	2026-12-21 16:35:50.163095	2026-12-21 16:36:01.509501	5f4bf97d-2621-4a71-a0a9-bbc328454ad5	BOOKED	SIM-AB30F5FB0A	{"items": [{"name": "Rewear combined parcel", "price": 2000, "width": 18, "height": 4, "length": 24, "weight": 350, "quantity": 1}], "width": 18, "height": 4, "length": 24, "weight": 350, "content": "Rewear combined parcel", "to_name": "Minh Anh", "to_phone": "0901234567", "from_name": "Kho Second Story (Linh Nguyễn)", "simulated": true, "cod_amount": 22900, "from_phone": "0909876541", "to_address": "123 Bình Quới", "order_value": 2000, "from_address": "158 Đồng Khởi, Bến Nghé, Quận 1", "to_ward_code": "21620", "required_note": "KHONGCHOXEMHANG", "from_ward_code": "20101", "to_district_id": 1462, "insurance_value": 2000, "payment_type_id": 1, "service_type_id": 2, "from_district_id": 1442, "client_order_code": "ada8b335-b290-43a6-8bc0-7e8396e4fed6", "cod_failed_amount": 0}	{"to": {"name": "Minh Anh", "phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh"}, "from": {"name": "Kho Second Story (Linh Nguyễn)", "phone": "0909876541", "wardCode": "20101", "wardName": "Phường Bến Nghé", "districtId": 1442, "provinceId": 202, "countryCode": "VN", "addressLine1": "158 Đồng Khởi, Bến Nghé, Quận 1", "districtName": "Quận 1", "provinceName": "Hồ Chí Minh"}, "value": 2000, "parcel": {"widthCm": 18, "heightCm": 4, "lengthCm": 24, "weightGrams": 350}, "carrierShopId": 242676}	{"widthCm": 18, "heightCm": 4, "lengthCm": 24, "weightGrams": 350}	22900	20900	\N	delivered	2026-12-21 16:36:01.529+00	2026-12-21 16:36:00.666+00	\N	\N	2026-12-21 16:36:01.529+00	2026-12-21 16:36:01.529+00	\N	GHN status: delivered
b8ab4c79-f25e-4711-bc5f-5be78deef779	2026-12-21 16:16:14.39697	2026-12-21 17:22:05.794093	7f65c56f-4add-4391-8e0e-95d45fb8194c	BOOKED	SIM-22DE39482D	{"items": [{"name": "Rewear combined parcel", "price": 2000, "width": 22, "height": 6, "length": 28, "weight": 750, "quantity": 1}], "width": 22, "height": 6, "length": 28, "weight": 750, "content": "Rewear combined parcel", "to_name": "Minh Anh", "to_phone": "0901234567", "from_name": "Kho Second Story (Linh Nguyễn)", "simulated": true, "cod_amount": 0, "from_phone": "0909876541", "to_address": "123 Bình Quới", "order_value": 2000, "from_address": "158 Đồng Khởi, Bến Nghé, Quận 1", "to_ward_code": "21620", "required_note": "KHONGCHOXEMHANG", "from_ward_code": "20101", "to_district_id": 1462, "insurance_value": 2000, "payment_type_id": 1, "service_type_id": 2, "from_district_id": 1442, "client_order_code": "b8ab4c79-f25e-4711-bc5f-5be78deef779", "cod_failed_amount": 0}	{"to": {"name": "Minh Anh", "phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh"}, "from": {"name": "Kho Second Story (Linh Nguyễn)", "phone": "0909876541", "wardCode": "20101", "wardName": "Phường Bến Nghé", "districtId": 1442, "provinceId": 202, "countryCode": "VN", "addressLine1": "158 Đồng Khởi, Bến Nghé, Quận 1", "districtName": "Quận 1", "provinceName": "Hồ Chí Minh"}, "value": 2000, "parcel": {"widthCm": 22, "heightCm": 6, "lengthCm": 28, "weightGrams": 750}, "carrierShopId": 242676}	{"widthCm": 22, "heightCm": 6, "lengthCm": 28, "weightGrams": 750}	0	20900	\N	delivered	2026-12-21 17:22:05.819+00	2026-12-21 17:21:55.264+00	\N	\N	\N	\N	\N	https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/shipper/delivery-proof-v2.jpg
\.


--
-- Data for Name: shop_bank_accounts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.shop_bank_accounts (id, "createdAt", "updatedAt", "shopId", "bankCode", "accountNumber", "accountName", "confirmedBy", "confirmedAt", "isDefault", "deletedAt") FROM stdin;
c0f43618-1a84-48ba-b368-74f9b95a16ad	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	3922d2c3-2b44-409d-a995-5a51bb404b02	VCB	0071001234567	SECOND STORY DEMO	afd3a346-b88b-4e09-936c-53b8be416978	2026-12-21 09:36:54.127+00	t	\N
3f84685b-df1f-443c-b7e8-b2d53ee1a0b5	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	f500d3c3-843b-47df-98b7-0aa9e5623f9d	MB	0987654321001	THE VINTAGE EDIT DEMO	2799ec6a-9fd8-4533-9cac-681630bc215a	2026-12-21 09:36:54.127+00	t	\N
f426c45d-b7f1-4855-84a4-45a055dbafad	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	TCB	1903688899901	LITTLE WARDROBE DEMO	4a38f7c7-39ab-466a-a110-37806fbd5a35	2026-12-21 09:36:54.127+00	t	\N
\.


--
-- Data for Name: shop_follows; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.shop_follows (id, "createdAt", "updatedAt", "userId", "shopId") FROM stdin;
7dc7a1e2-0031-48db-96fa-4430b2b7193f	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02
63521b4d-3f9b-4e8e-87cd-64011745741d	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	c387a9a1-1393-4dc4-8666-2c7929b84557	f500d3c3-843b-47df-98b7-0aa9e5623f9d
ae54d706-3ef9-4084-8411-dd898178d643	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	c387a9a1-1393-4dc4-8666-2c7929b84557	b960e5ba-99ca-4c33-a181-6d6b1cc620b3
\.


--
-- Data for Name: shop_invitations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.shop_invitations (id, "createdAt", "updatedAt", "shopId", "userId", "roleIds", "expiresAt") FROM stdin;
\.


--
-- Data for Name: shop_kyc; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.shop_kyc (id, "createdAt", "updatedAt", "shopId", "applicantId", "frontMediaId", "backMediaId", "documentNumber", "submittedAt", "reviewedById", "reviewedAt", reason) FROM stdin;
6a3555be-3bf9-4013-901f-47b2e0d6fcd2	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	3922d2c3-2b44-409d-a995-5a51bb404b02	afd3a346-b88b-4e09-936c-53b8be416978	\N	\N	079201001234	2026-12-21 09:36:53.943+00	cc5a7039-5f19-40c8-99fb-babaf61d1e67	2026-12-21 09:36:53.943+00	\N
\.


--
-- Data for Name: shop_ledger_entries; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.shop_ledger_entries (id, "createdAt", "updatedAt", "shopId", "orderId", "collectionId", type, amount, "actorId") FROM stdin;
435070a8-458c-43a8-b677-e0efd5c7d56c	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	3922d2c3-2b44-409d-a995-5a51bb404b02	57aad1c4-04c8-437d-ba07-40d8605e4e87	\N	PAYOS_FUNDED_HELD	200000	cc5a7039-5f19-40c8-99fb-babaf61d1e67
17a23258-bf9e-445b-884e-c14198892f07	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	3922d2c3-2b44-409d-a995-5a51bb404b02	39cdc859-ae31-4d50-b896-a82f896db77b	\N	PAYOS_FUNDED_HELD	200000	cc5a7039-5f19-40c8-99fb-babaf61d1e67
06ababc4-e60b-4696-8f42-e03ec160864d	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	3922d2c3-2b44-409d-a995-5a51bb404b02	c1a6de76-892f-4d1f-83c5-0bcb0e4f347e	\N	PAYOS_FUNDED_HELD	200000	cc5a7039-5f19-40c8-99fb-babaf61d1e67
437fdf30-6c87-40c7-bf92-1cf41a5ae613	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	3922d2c3-2b44-409d-a995-5a51bb404b02	0cc56a11-2a53-47cc-9e88-78100329cffa	\N	PAYOS_FUNDED_HELD	200000	cc5a7039-5f19-40c8-99fb-babaf61d1e67
78062b2f-9fcf-4b88-bae1-e7b1b2dc4349	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	f500d3c3-843b-47df-98b7-0aa9e5623f9d	2b3dbbd3-da33-49df-822b-caf20c5a6131	\N	PAYOS_FUNDED_HELD	200000	cc5a7039-5f19-40c8-99fb-babaf61d1e67
e90bf457-28b1-4444-bdef-d37cfa24d979	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	f500d3c3-843b-47df-98b7-0aa9e5623f9d	f0c2b836-9f61-4a3e-bb20-abdf63948fa1	\N	PAYOS_FUNDED_HELD	200000	cc5a7039-5f19-40c8-99fb-babaf61d1e67
3ad80958-99ce-4af3-b210-1417e80bb1d5	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	f500d3c3-843b-47df-98b7-0aa9e5623f9d	7e3cf0a0-5eee-4cf0-9c66-88008bd0dc7c	\N	PAYOS_FUNDED_HELD	200000	cc5a7039-5f19-40c8-99fb-babaf61d1e67
be6d8a5b-2962-4d39-b6c3-59c1dda99119	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	f500d3c3-843b-47df-98b7-0aa9e5623f9d	d0b79181-02df-4b0d-b47c-c62bad4d09aa	\N	PAYOS_FUNDED_HELD	200000	cc5a7039-5f19-40c8-99fb-babaf61d1e67
6b907e8c-4748-4caa-9653-197a85d3d98e	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	f500d3c3-843b-47df-98b7-0aa9e5623f9d	35e700c1-d19e-457f-84bc-45671492f643	\N	PAYOS_FUNDED_HELD	200000	cc5a7039-5f19-40c8-99fb-babaf61d1e67
ce255c10-0bf5-4ea5-befe-33bb069d4d10	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	f500d3c3-843b-47df-98b7-0aa9e5623f9d	72341daf-e6e6-48c1-a307-646f6cdaa7c4	\N	PAYOS_FUNDED_HELD	200000	cc5a7039-5f19-40c8-99fb-babaf61d1e67
38e8353d-458d-456d-93be-ab676f48a6fd	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	f500d3c3-843b-47df-98b7-0aa9e5623f9d	41c0a461-50c0-4695-8d1e-4aad18a477ac	\N	PAYOS_FUNDED_HELD	200000	cc5a7039-5f19-40c8-99fb-babaf61d1e67
649344dc-a3fe-473d-acfa-de79d960a942	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	903820bb-a863-4a8a-8770-da72a716f932	\N	PAYOS_FUNDED_HELD	200000	cc5a7039-5f19-40c8-99fb-babaf61d1e67
d168cce4-3534-4d55-b30d-9c23ba9234b8	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	fb3d6658-cdd7-4fa4-8475-381e77c7965e	\N	PAYOS_FUNDED_HELD	200000	cc5a7039-5f19-40c8-99fb-babaf61d1e67
02e19111-a27e-4812-9d9f-0b22df25bf24	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	4f0c4630-94dd-4ff7-a9cf-dc87095ef6a1	\N	PAYOS_FUNDED_HELD	200000	cc5a7039-5f19-40c8-99fb-babaf61d1e67
f2c2f279-5e94-4828-a321-f31c683eac62	2026-12-21 09:37:04.998635	2026-12-21 09:37:04.998635	3922d2c3-2b44-409d-a995-5a51bb404b02	01be890e-fc9c-4aec-a477-4c26a9f5a008	\N	COD_FUNDED_HELD	194000	\N
1ea191d6-ba12-45aa-b8af-6b21389914dc	2026-12-21 09:37:05.008301	2026-12-21 09:37:05.008301	f500d3c3-843b-47df-98b7-0aa9e5623f9d	0b605cb3-1c13-41e5-8bbd-bf4503ff2b76	\N	COD_FUNDED_HELD	213400	\N
cc367137-1a65-4d8a-bd5a-a0b3b0d81345	2026-12-21 09:37:05.014228	2026-12-21 09:37:05.014228	f500d3c3-843b-47df-98b7-0aa9e5623f9d	29d04eb7-0073-4d81-9ee6-b31c21a937ac	\N	COD_FUNDED_HELD	213400	\N
702469e7-4f2b-4d26-96de-537650b82e06	2026-12-21 09:37:05.019701	2026-12-21 09:37:05.019701	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	6a6a5775-1584-4737-b5d3-745f7b5bac7e	\N	COD_FUNDED_HELD	213400	\N
1dfab9d6-383e-4e40-98dc-594c669ffc9c	2026-12-21 09:37:05.024768	2026-12-21 09:37:05.024768	3922d2c3-2b44-409d-a995-5a51bb404b02	6ee7ff3a-2ddf-49a1-8636-1e2109ccdc95	\N	COD_FUNDED_HELD	213400	\N
b7af89c0-0e75-4a5e-93e9-d7a43446485f	2026-12-21 09:37:05.029369	2026-12-21 09:37:05.029369	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	9a6c2b7e-168f-4915-ba7b-a08e0ac2cae8	\N	COD_FUNDED_HELD	213400	\N
f7011939-043d-4e24-aa69-6b8930895f5b	2026-12-21 09:37:05.033301	2026-12-21 09:37:05.033301	3922d2c3-2b44-409d-a995-5a51bb404b02	9d09de58-bda9-4d8f-a2e7-464be22987cf	\N	COD_FUNDED_HELD	213400	\N
f1de0f61-8285-4730-a870-c088085ff28a	2026-12-21 09:37:05.038755	2026-12-21 09:37:05.038755	3922d2c3-2b44-409d-a995-5a51bb404b02	bd54aaea-d0af-45c9-a182-d7af2664515e	\N	COD_FUNDED_HELD	213400	\N
1bd5f2f3-9edd-4299-bac0-870985686578	2026-12-21 09:37:05.044045	2026-12-21 09:37:05.044045	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	c0470d4e-92e4-4857-bbf1-62451ad06c5e	\N	COD_FUNDED_HELD	213400	\N
8b76332f-6ab3-41a7-8120-c8e80824bcee	2026-12-21 09:37:05.048186	2026-12-21 09:37:05.048186	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	c7868818-d6ff-4298-aaba-c2385f0e3238	\N	COD_FUNDED_HELD	213400	\N
056459b1-1f83-477f-917b-4bd9fe3bf62f	2026-12-21 09:37:05.052076	2026-12-21 09:37:05.052076	f500d3c3-843b-47df-98b7-0aa9e5623f9d	d472c46d-ec9f-4f6b-b0f2-a698b822ffbd	\N	COD_FUNDED_HELD	213400	\N
739c8335-9322-4ffd-a4b4-7473b6a10d28	2026-12-21 09:37:05.056488	2026-12-21 09:37:05.056488	3922d2c3-2b44-409d-a995-5a51bb404b02	edaa7af0-86f1-4920-a22b-3bd026f5c70f	\N	COD_FUNDED_HELD	213400	\N
fd83acff-6474-4712-ad94-6c0b44a24a8d	2026-12-21 09:37:05.060211	2026-12-21 09:37:05.060211	f500d3c3-843b-47df-98b7-0aa9e5623f9d	ffc3e230-ed32-4b98-bdb3-313f56dcc9b0	\N	COD_FUNDED_HELD	213400	\N
9c327bc0-4cff-4656-a918-c1a682e643ce	2026-12-21 12:45:25.480758	2026-12-21 12:45:25.480758	3922d2c3-2b44-409d-a995-5a51bb404b02	6d450e19-6c9e-418a-bb8e-c212135ae223	\N	WALLET_FUNDED_HELD	252200	\N
b800e011-aa5a-473e-b727-b07d4e695e6c	2026-12-21 14:21:51.695037	2026-12-21 14:21:51.695037	3922d2c3-2b44-409d-a995-5a51bb404b02	7b29c15f-b0f0-470c-a5d4-253cb2a79f8a	\N	COD_FUNDED_HELD	194000	\N
94cd95d5-092c-4e55-8714-39a541f89ae7	2026-12-21 14:55:43.01861	2026-12-21 14:55:43.01861	3922d2c3-2b44-409d-a995-5a51bb404b02	acb3ef94-1bed-4e66-a4b3-b7f6dfec66ee	\N	WALLET_FUNDED_HELD	1940	\N
390ca6be-bdbf-474b-9e6a-61d9986b4ddc	2026-12-21 15:30:38.969365	2026-12-21 15:30:38.969365	3922d2c3-2b44-409d-a995-5a51bb404b02	e6d934b1-4a4d-470f-8528-27fc989b58fd	\N	COD_FUNDED_HELD	194000	\N
2794351f-07b7-48fb-9f63-10e80d0368d3	2026-12-21 15:30:38.969365	2026-12-21 15:30:38.969365	3922d2c3-2b44-409d-a995-5a51bb404b02	e6d934b1-4a4d-470f-8528-27fc989b58fd	\N	RETURN_SHIPPING_DEBIT	30000	cc5a7039-5f19-40c8-99fb-babaf61d1e67
2c7829cb-3e37-4afb-939a-6b553aa7b9d4	2026-12-21 15:42:11.011168	2026-12-21 15:42:11.011168	3922d2c3-2b44-409d-a995-5a51bb404b02	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	\N	WALLET_FUNDED_HELD	140650	\N
6893eb64-60ce-4676-abb8-582721a47264	2026-12-21 15:51:59.346699	2026-12-21 15:51:59.346699	3922d2c3-2b44-409d-a995-5a51bb404b02	fc9f5f2e-f4e4-48bf-b892-31775aaa3b1f	\N	RETURN_SHIPPING_DEBIT	20900	afd3a346-b88b-4e09-936c-53b8be416978
fa1a0a33-e904-447b-9424-e1b3310a3318	2026-12-21 15:54:40.923082	2026-12-21 15:54:40.923082	3922d2c3-2b44-409d-a995-5a51bb404b02	2d7c4963-ba82-4303-98eb-80a01c5f9af1	\N	WALLET_FUNDED_HELD	1794500	\N
a02bfd04-3df7-476b-ab8c-7af694461b04	2026-12-21 16:19:20.290708	2026-12-21 16:19:20.290708	3922d2c3-2b44-409d-a995-5a51bb404b02	0acaa616-7536-4b2d-9cf7-28ff33052791	\N	COD_FUNDED_HELD	329800	\N
72b63f61-8ef0-4a95-92b1-e2b604a9dd3b	2026-12-21 16:36:20.329612	2026-12-21 16:36:20.329612	3922d2c3-2b44-409d-a995-5a51bb404b02	5f4bf97d-2621-4a71-a0a9-bbc328454ad5	\N	COD_FUNDED_HELD	1940	\N
d3f74b08-ce9d-4a5d-987c-cef9b2dccdfa	2026-12-21 16:57:10.253552	2026-12-21 16:57:10.253552	3922d2c3-2b44-409d-a995-5a51bb404b02	76088b72-c5fc-4d8d-819d-a9b50a361b21	\N	COD_FUNDED_HELD	1940	\N
5d787749-e86c-4dff-8d84-d1fee31b0007	2026-12-21 17:26:42.551564	2026-12-21 17:26:42.551564	3922d2c3-2b44-409d-a995-5a51bb404b02	7f65c56f-4add-4391-8e0e-95d45fb8194c	\N	WALLET_FUNDED_HELD	1940	\N
\.


--
-- Data for Name: shop_member_roles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.shop_member_roles ("memberId", "roleId") FROM stdin;
30919870-5534-478b-a309-36c31fdc89ce	156e145c-f49e-4e1f-bd89-d9d2c7839556
\.


--
-- Data for Name: shop_members; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.shop_members (id, "createdAt", "updatedAt", "shopId", "userId", "memberRole") FROM stdin;
26acec46-15ea-424a-8328-0358e86ae4d3	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	3922d2c3-2b44-409d-a995-5a51bb404b02	afd3a346-b88b-4e09-936c-53b8be416978	OWNER
4df0b234-55e6-4eaf-a0fd-449913600a94	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	f500d3c3-843b-47df-98b7-0aa9e5623f9d	2799ec6a-9fd8-4533-9cac-681630bc215a	OWNER
d2ffdcb5-54e0-41a3-a3e8-2aa760d5e958	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	4a38f7c7-39ab-466a-a110-37806fbd5a35	OWNER
30919870-5534-478b-a309-36c31fdc89ce	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	3922d2c3-2b44-409d-a995-5a51bb404b02	6af601d6-5a6b-4424-a0ae-fd21c32b675d	STAFF
\.


--
-- Data for Name: shop_payouts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.shop_payouts (id, "createdAt", "updatedAt", "shopId", "ownerId", "requestId", status, amount, "bankAccountId", "recipientSnapshot", "dueAt", "processedAt", "completedAt", "bankReference", "bankTransferredAt", "transferEvidence", "transferEvidenceMediaId", reason) FROM stdin;
234b122d-af36-457c-b2af-4628fcbc04ec	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	3922d2c3-2b44-409d-a995-5a51bb404b02	afd3a346-b88b-4e09-936c-53b8be416978	seed-payout-succeeded-0	SUCCEEDED	300000	c0f43618-1a84-48ba-b368-74f9b95a16ad	{"bankCode": "VCB", "accountName": "SECOND STORY DEMO", "accountNumber": "0071001234567"}	2026-12-20 09:36:54.127+00	2026-12-20 09:36:54.127+00	2026-12-20 09:36:54.127+00	VCB-DEMO-20261220	2026-12-20 09:36:54.127+00	https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/shipper/delivery-proof-v2.jpg	\N	\N
aef746e6-5624-4df7-ab7a-a5087ba86a7f	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	f500d3c3-843b-47df-98b7-0aa9e5623f9d	2799ec6a-9fd8-4533-9cac-681630bc215a	seed-payout-pending-1	PENDING	300000	3f84685b-df1f-443c-b7e8-b2d53ee1a0b5	{"bankCode": "MB", "accountName": "THE VINTAGE EDIT DEMO", "accountNumber": "0987654321001"}	2026-12-23 09:36:54.127+00	\N	\N	\N	\N	\N	\N	\N
\.


--
-- Data for Name: shop_ratings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.shop_ratings (id, "createdAt", "updatedAt", "buyerId", "shopId", "orderId", stars, comment, "mediaIds", invalidated, reply) FROM stdin;
090af2ca-c375-4fc1-adfe-938efba59af9	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	2799ec6a-9fd8-4533-9cac-681630bc215a	3922d2c3-2b44-409d-a995-5a51bb404b02	9d09de58-bda9-4d8f-a2e7-464be22987cf	4	Exact color as in photos, arrived quickly in good condition.	[]	f	\N
9d8fea7f-e196-42a5-bd09-47f70d89cddd	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	c387a9a1-1393-4dc4-8666-2c7929b84557	3922d2c3-2b44-409d-a995-5a51bb404b02	bd54aaea-d0af-45c9-a182-d7af2664515e	5	Soft cotton, zero pilling, fits true to the chest measurement.	[]	f	So glad the fit worked out for you!
fe957775-9502-4849-ad33-9a0c9fb1d84e	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	4a38f7c7-39ab-466a-a110-37806fbd5a35	3922d2c3-2b44-409d-a995-5a51bb404b02	6ee7ff3a-2ddf-49a1-8636-1e2109ccdc95	4	Minor hem wear was clearly disclosed, great value for the price.	[]	f	Appreciate the honest feedback!
f966a1bd-a095-4e84-a9e8-6edd9a8be599	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	cc5a7039-5f19-40c8-99fb-babaf61d1e67	3922d2c3-2b44-409d-a995-5a51bb404b02	edaa7af0-86f1-4920-a22b-3bd026f5c70f	5	Fast dispatch via GHN and exactly as described.	[]	f	\N
71a7b550-20e6-4ea6-bea6-5de9e4a8b03c	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	cc5a7039-5f19-40c8-99fb-babaf61d1e67	f500d3c3-843b-47df-98b7-0aa9e5623f9d	ffc3e230-ed32-4b98-bdb3-313f56dcc9b0	5	Denim quality is great, stitching still looks crisp.	[]	f	Glad it fits well! Thanks for supporting secondhand.
075576ea-4d19-4ae4-93fe-136d5065804a	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	4a38f7c7-39ab-466a-a110-37806fbd5a35	f500d3c3-843b-47df-98b7-0aa9e5623f9d	d472c46d-ec9f-4f6b-b0f2-a698b822ffbd	5	Disclosed wear was spot on, super smooth delivery.	[]	f	\N
34b6ded8-46e2-4335-9e29-7582670cb38f	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	c387a9a1-1393-4dc4-8666-2c7929b84557	f500d3c3-843b-47df-98b7-0aa9e5623f9d	29d04eb7-0073-4d81-9ee6-b31c21a937ac	4	Nice vintage wash and sturdy zipper, slightly heavier than expected.	[]	f	\N
95fc7699-7e6d-4952-b5a9-e7d11775712a	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	afd3a346-b88b-4e09-936c-53b8be416978	f500d3c3-843b-47df-98b7-0aa9e5623f9d	0b605cb3-1c13-41e5-8bbd-bf4503ff2b76	5	True vintage cut with clean lining and no stains.	[]	f	Thank you for shopping with us!
102356f4-6045-43b9-9404-fdb1d9f9c3cb	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	afd3a346-b88b-4e09-936c-53b8be416978	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	c7868818-d6ff-4298-aaba-c2385f0e3238	4	Light and comfy piece, matches the listed size chart.	[]	f	Appreciate the kind words!
90e72105-18cd-4ed4-9793-3316c3cf8e0e	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	cc5a7039-5f19-40c8-99fb-babaf61d1e67	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	6a6a5775-1584-4737-b5d3-745f7b5bac7e	5	Fast handover and thoughtfully folded with zero odor.	[]	f	\N
2392447e-0856-4240-a79a-85ff7d2a82e8	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	c387a9a1-1393-4dc4-8666-2c7929b84557	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	c0470d4e-92e4-4857-bbf1-62451ad06c5e	5	Buttons intact and fabric feels fresh right out of the parcel.	[]	f	\N
f45c1d87-c3c0-4730-9e7d-3ec1eb5d2019	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	2799ec6a-9fd8-4533-9cac-681630bc215a	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	9a6c2b7e-168f-4915-ba7b-a08e0ac2cae8	5	Accurate flat-lay measurements, would buy from this shop again.	[]	f	\N
\.


--
-- Data for Name: shop_role_permissions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.shop_role_permissions ("roleId", "permissionKey") FROM stdin;
61016cc1-5083-4061-a1ed-d9d858fd9db9	product.view
61016cc1-5083-4061-a1ed-d9d858fd9db9	product.create
61016cc1-5083-4061-a1ed-d9d858fd9db9	product.update
61016cc1-5083-4061-a1ed-d9d858fd9db9	order.view
61016cc1-5083-4061-a1ed-d9d858fd9db9	order.update
61016cc1-5083-4061-a1ed-d9d858fd9db9	shop.update
61016cc1-5083-4061-a1ed-d9d858fd9db9	pickup.view
61016cc1-5083-4061-a1ed-d9d858fd9db9	pickup.update
156e145c-f49e-4e1f-bd89-d9d2c7839556	product.view
156e145c-f49e-4e1f-bd89-d9d2c7839556	product.create
156e145c-f49e-4e1f-bd89-d9d2c7839556	product.update
156e145c-f49e-4e1f-bd89-d9d2c7839556	order.view
156e145c-f49e-4e1f-bd89-d9d2c7839556	order.update
1522ca35-0579-4c94-a97c-f46a9a700f91	product.view
1522ca35-0579-4c94-a97c-f46a9a700f91	product.create
1522ca35-0579-4c94-a97c-f46a9a700f91	product.update
1522ca35-0579-4c94-a97c-f46a9a700f91	order.view
1522ca35-0579-4c94-a97c-f46a9a700f91	order.update
1522ca35-0579-4c94-a97c-f46a9a700f91	shop.update
1522ca35-0579-4c94-a97c-f46a9a700f91	pickup.view
1522ca35-0579-4c94-a97c-f46a9a700f91	pickup.update
92c5e095-6a54-457c-8636-519d4df9ab75	product.view
92c5e095-6a54-457c-8636-519d4df9ab75	product.create
92c5e095-6a54-457c-8636-519d4df9ab75	product.update
92c5e095-6a54-457c-8636-519d4df9ab75	order.view
92c5e095-6a54-457c-8636-519d4df9ab75	order.update
9a434525-46d9-4bd2-9cdd-8a3f744153f4	product.view
9a434525-46d9-4bd2-9cdd-8a3f744153f4	product.create
9a434525-46d9-4bd2-9cdd-8a3f744153f4	product.update
9a434525-46d9-4bd2-9cdd-8a3f744153f4	order.view
9a434525-46d9-4bd2-9cdd-8a3f744153f4	order.update
9a434525-46d9-4bd2-9cdd-8a3f744153f4	shop.update
9a434525-46d9-4bd2-9cdd-8a3f744153f4	pickup.view
9a434525-46d9-4bd2-9cdd-8a3f744153f4	pickup.update
42b1cc57-2425-4e29-bdf8-26297cebf3f8	product.view
42b1cc57-2425-4e29-bdf8-26297cebf3f8	product.create
42b1cc57-2425-4e29-bdf8-26297cebf3f8	product.update
42b1cc57-2425-4e29-bdf8-26297cebf3f8	order.view
42b1cc57-2425-4e29-bdf8-26297cebf3f8	order.update
\.


--
-- Data for Name: shop_roles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.shop_roles (id, "createdAt", "updatedAt", "shopId", name, "isDefault") FROM stdin;
61016cc1-5083-4061-a1ed-d9d858fd9db9	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	3922d2c3-2b44-409d-a995-5a51bb404b02	MANAGER	t
156e145c-f49e-4e1f-bd89-d9d2c7839556	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	3922d2c3-2b44-409d-a995-5a51bb404b02	STAFF	t
1522ca35-0579-4c94-a97c-f46a9a700f91	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	f500d3c3-843b-47df-98b7-0aa9e5623f9d	MANAGER	t
92c5e095-6a54-457c-8636-519d4df9ab75	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	f500d3c3-843b-47df-98b7-0aa9e5623f9d	STAFF	t
9a434525-46d9-4bd2-9cdd-8a3f744153f4	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	MANAGER	t
42b1cc57-2425-4e29-bdf8-26297cebf3f8	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	STAFF	t
\.


--
-- Data for Name: shop_settlements; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.shop_settlements (id, "createdAt", "updatedAt", "orderId", "shopId", "creditId", amount, "refundDebit") FROM stdin;
73c86794-231d-40cf-888c-5a8529056850	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	57aad1c4-04c8-437d-ba07-40d8605e4e87	3922d2c3-2b44-409d-a995-5a51bb404b02	435070a8-458c-43a8-b677-e0efd5c7d56c	190000	0
2f87152b-b722-414f-a047-5b6f0a746315	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	39cdc859-ae31-4d50-b896-a82f896db77b	3922d2c3-2b44-409d-a995-5a51bb404b02	17a23258-bf9e-445b-884e-c14198892f07	190000	0
b3e4702a-b511-4b04-962b-897fff79d459	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	c1a6de76-892f-4d1f-83c5-0bcb0e4f347e	3922d2c3-2b44-409d-a995-5a51bb404b02	06ababc4-e60b-4696-8f42-e03ec160864d	190000	0
d81a0804-f23c-4a62-939e-b923440256c8	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	0cc56a11-2a53-47cc-9e88-78100329cffa	3922d2c3-2b44-409d-a995-5a51bb404b02	437fdf30-6c87-40c7-bf92-1cf41a5ae613	190000	0
4079bc9b-d977-4455-b157-71081941bc34	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	2b3dbbd3-da33-49df-822b-caf20c5a6131	f500d3c3-843b-47df-98b7-0aa9e5623f9d	78062b2f-9fcf-4b88-bae1-e7b1b2dc4349	190000	0
d04b6cb4-75d2-48b4-940e-09921d41c80d	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	f0c2b836-9f61-4a3e-bb20-abdf63948fa1	f500d3c3-843b-47df-98b7-0aa9e5623f9d	e90bf457-28b1-4444-bdef-d37cfa24d979	190000	0
2b70db01-a61f-4761-a0df-03277eb80903	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	7e3cf0a0-5eee-4cf0-9c66-88008bd0dc7c	f500d3c3-843b-47df-98b7-0aa9e5623f9d	3ad80958-99ce-4af3-b210-1417e80bb1d5	190000	0
ecd8f81c-c51a-49fa-a398-12dbf03c332e	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	d0b79181-02df-4b0d-b47c-c62bad4d09aa	f500d3c3-843b-47df-98b7-0aa9e5623f9d	be6d8a5b-2962-4d39-b6c3-59c1dda99119	190000	0
c15c2b98-768e-4efd-9d13-7221a4b4f8a3	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	35e700c1-d19e-457f-84bc-45671492f643	f500d3c3-843b-47df-98b7-0aa9e5623f9d	6b907e8c-4748-4caa-9653-197a85d3d98e	190000	0
35ee9487-1755-49b4-a8d0-3bb8c546ca79	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	72341daf-e6e6-48c1-a307-646f6cdaa7c4	f500d3c3-843b-47df-98b7-0aa9e5623f9d	ce255c10-0bf5-4ea5-befe-33bb069d4d10	190000	0
84dc7d61-118b-4f54-a8b5-2fb72dc0ce30	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	41c0a461-50c0-4695-8d1e-4aad18a477ac	f500d3c3-843b-47df-98b7-0aa9e5623f9d	38e8353d-458d-456d-93be-ab676f48a6fd	190000	0
cfac98e3-afcf-4459-b23f-157b37762d0f	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	903820bb-a863-4a8a-8770-da72a716f932	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	649344dc-a3fe-473d-acfa-de79d960a942	190000	0
7ba9f517-b2ad-4815-b816-75cbea0c40bb	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	fb3d6658-cdd7-4fa4-8475-381e77c7965e	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	d168cce4-3534-4d55-b30d-9c23ba9234b8	190000	0
4dc61fbe-8453-4851-84e2-8c262dbad49c	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	4f0c4630-94dd-4ff7-a9cf-dc87095ef6a1	b960e5ba-99ca-4c33-a181-6d6b1cc620b3	02e19111-a27e-4812-9d9f-0b22df25bf24	190000	0
7dd54cc1-90f0-4281-b3c9-10fb4e631627	2026-12-21 17:07:21.585	2026-12-21 17:07:21.563332	76088b72-c5fc-4d8d-819d-a9b50a361b21	3922d2c3-2b44-409d-a995-5a51bb404b02	d3f74b08-ce9d-4a5d-987c-cef9b2dccdfa	1940	0
\.


--
-- Data for Name: shops; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.shops (id, "createdAt", "updatedAt", name, description, "logoMediaId", status) FROM stdin;
f500d3c3-843b-47df-98b7-0aa9e5623f9d	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	The Vintage Edit	Pre-loved denim, outerwear and wardrobe favourites.	f6e130f5-a81c-47c3-ba67-512fa88d457a	ACTIVE
b960e5ba-99ca-4c33-a181-6d6b1cc620b3	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	Little Wardrobe	Small finds with plenty of life left in them.	e9e6c96c-5f32-41f9-8111-d933bae37db1	ACTIVE
3922d2c3-2b44-409d-a995-5a51bb404b02	2026-12-21 09:36:53.714905	2026-12-21 17:44:30.661441	Second Story	Easy everyday pieces, selected for their next chapter.	48e7cf1b-3d3d-4b18-9189-76202fe7667b	INACTIVE
\.


--
-- Data for Name: user_addresses; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.user_addresses (id, "createdAt", "updatedAt", "userId", "recipientName", phone, "addressLine", "provinceId", "provinceName", "districtId", "districtName", "wardCode", "wardName", "isDefault") FROM stdin;
ab2a09fd-1811-4359-a07f-0b1621c4c52a	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	cc5a7039-5f19-40c8-99fb-babaf61d1e67	Seed Admin	0901112233	18 Yên Phụ	201	Hà Nội	1492	Quận Tây Hồ	1A0508	Phường Yên Phụ	t
1c2d7f18-37b2-4d6c-bd04-f5b67d55db0a	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	cc5a7039-5f19-40c8-99fb-babaf61d1e67	Seed Admin (Thanh Xuân)	0901112233	72 Nguyễn Trãi	201	Hà Nội	1493	Quận Thanh Xuân	1A0711	Phường Thượng Đình	f
0c089f29-9695-46a9-a855-4403bd84c7dd	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	cc5a7039-5f19-40c8-99fb-babaf61d1e67	Seed Admin (Chi nhánh Đà Nẵng)	0901112233	88 Hòa Tiến	203	Đà Nẵng	1687	Huyện Hòa Vang	40611	Xã Hòa Tiến	f
e1ed32e7-4e1a-4988-b9c4-f4cee5e37aa2	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	cc5a7039-5f19-40c8-99fb-babaf61d1e67	Seed Admin (Chi nhánh Cần Thơ)	0901112233	65 Thạnh Tiến	220	Cần Thơ	3317	Huyện Vĩnh Thạnh	55079	Xã Thạnh Tiến	f
ec04859d-4178-4a63-bee4-82ae84133b5a	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	c387a9a1-1393-4dc4-8666-2c7929b84557	Minh Anh	0901234567	123 Bình Quới	202	Hồ Chí Minh	1462	Quận Bình Thạnh	21620	Phường 28	t
0f2fd202-ecc5-4701-a5e2-7f5a1e81906b	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	c387a9a1-1393-4dc4-8666-2c7929b84557	Minh Anh (Bình Dương)	0901234567	45 Thường Tân	205	Bình Dương	3135	Huyện Bắc Tân Uyên	440910	Xã Thường Tân	f
7d341008-7fbf-4982-85d1-939ac474aa66	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	c387a9a1-1393-4dc4-8666-2c7929b84557	Minh Anh (Hải Phòng)	0901234567	28 Xuân Đám	224	Hải Phòng	2108	Huyện đảo Cát Hải	31312	Xã Xuân Đám	f
8e645ce0-3ed3-41ff-91cd-c91d274995c1	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	c387a9a1-1393-4dc4-8666-2c7929b84557	Minh Anh (Đồng Nai)	0901234567	720A Vĩnh Tân	204	Đồng Nai	2049	Huyện Vĩnh Cửu	480212	Xã Vĩnh Tân	f
c228fb8f-af3f-4a2a-9e72-30eda0fb849d	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	afd3a346-b88b-4e09-936c-53b8be416978	Linh Nguyễn	0902223344	158 An Khánh	202	Hồ Chí Minh	3695	Thành Phố Thủ Đức	90768	Phường An Khánh	t
d612cb85-b5fc-44fc-873d-a659705e9a19	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	2799ec6a-9fd8-4533-9cac-681630bc215a	Tuấn Trần	0903334455	88 Bình Quới	202	Hồ Chí Minh	1462	Quận Bình Thạnh	21620	Phường 28	t
9290f32f-9c45-4018-96cc-919e49e84ca2	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	4a38f7c7-39ab-466a-a110-37806fbd5a35	Hà Phạm	0904445566	24 Việt Hưng	201	Hà Nội	1491	Quận Long Biên	1A0914	Phường Việt Hưng	t
d7500327-be00-44d9-ac62-c4c4c4b05d34	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	446ce7ce-042c-4314-9ad3-7180166867a7	Hoàng Nam	0905556677	42 Nguyễn Huệ	202	Hồ Chí Minh	1442	Quận 1	20101	Phường Bến Nghé	t
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, "createdAt", "updatedAt", email, password, "fullName", provider, "providerAccountId", role, status) FROM stdin;
cc5a7039-5f19-40c8-99fb-babaf61d1e67	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	admin@demo.dev	$argon2id$v=19$m=65536,p=4,t=3$jk8lecTcxmEZB5sjfDiVfw$nyHrcv18+jKGRqHJ+v3oJVZ0zAdFNiwOo3hv0bW1/0U	Seed Admin	credentials	\N	ADMIN	ACTIVE
c387a9a1-1393-4dc4-8666-2c7929b84557	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	buyer@demo.dev	$argon2id$v=19$m=65536,p=4,t=3$frJmyPw4epPS1dQecgvtYw$3Gu/GznN1TUI2a8GKWeIgIsLUCz3q+yFMCsXan+x41E	Minh Anh	credentials	\N	USER	ACTIVE
afd3a346-b88b-4e09-936c-53b8be416978	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	shop@demo.dev	$argon2id$v=19$m=65536,p=4,t=3$XcD2TsKd51ipxo0A6OmNUg$tvzxcQtQxn81V+rIGLaZeqa8Pu7CQzuAyCTDRdiiCFM	Second Story (Owner)	credentials	\N	USER	ACTIVE
2799ec6a-9fd8-4533-9cac-681630bc215a	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	shop-2@demo.dev	$argon2id$v=19$m=65536,p=4,t=3$zQ2A74zCD2LhRquGnBEZxg$MSQTDzxZ7FZpeZnUBGiaNGJmOrG6hHTt/dRoxnou7MQ	The Vintage Edit (Owner)	credentials	\N	USER	ACTIVE
4a38f7c7-39ab-466a-a110-37806fbd5a35	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	shop-3@demo.dev	$argon2id$v=19$m=65536,p=4,t=3$KWWZZS0U5gdhMSfY/6OH/Q$mEO1LHonsS/7gnSaHZwOQKAAOij6Hd+VCaZoTaNUSBE	Little Wardrobe (Owner)	credentials	\N	USER	ACTIVE
6af601d6-5a6b-4424-a0ae-fd21c32b675d	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	staff@demo.dev	$argon2id$v=19$m=65536,p=4,t=3$z8RbV3q6BBSEOym0dM9k/A$jBB91K/QIqAKB1JisLPTcNHy9T7PDG7A0+5cezf6pPE	Second Story (Staff)	credentials	\N	USER	ACTIVE
446ce7ce-042c-4314-9ad3-7180166867a7	2026-12-21 09:36:53.714905	2026-12-21 17:44:22.500317	buyer-2@demo.dev	$argon2id$v=19$m=65536,p=4,t=3$lOxqqsAEubsLrL45G1EldA$RRQGCVm+tRxOhu7Xy1IWlMLWZ2EASwpFudW9/DqGfqo	Hoàng Nam	credentials	\N	USER	ACTIVE
\.


--
-- Data for Name: violation_reports; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.violation_reports (id, "createdAt", "updatedAt", "reporterId", "targetType", "targetId", target, reason, description, "mediaIds", status, "assignedAdminId", outcome, measure, "resolutionReason", "adminNote", "resolvedAt") FROM stdin;
\.


--
-- Data for Name: wallet_accounts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.wallet_accounts (id, "createdAt", "updatedAt", "userId", balance) FROM stdin;
8e043fc6-cf26-4b98-8405-bd0405bf4cef	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	cc5a7039-5f19-40c8-99fb-babaf61d1e67	0
b2a688a3-b2b2-4474-be5c-f9364dc50af0	2026-12-21 09:36:53.714905	2026-12-21 16:16:03.604468	c387a9a1-1393-4dc4-8666-2c7929b84557	2320150
\.


--
-- Data for Name: wallet_transactions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.wallet_transactions (id, "createdAt", "updatedAt", type, "userId", "orderId", "paymentId", "checkoutId", amount, "coinAmount", reason, orders) FROM stdin;
910d2652-ee7a-43dc-a60c-b7247fbecc05	2026-12-21 09:36:53.714905	2026-12-21 09:36:53.714905	CREDIT	c387a9a1-1393-4dc4-8666-2c7929b84557	cb7bc3d0-131b-4491-81b5-617d57cbb867	\N	\N	2530000	0	ORDER_CANCELLED	[]
a1396d0c-f61e-4001-b080-3764c7a89032	2026-12-21 09:42:13.698948	2026-12-21 09:42:13.698948	DEBIT	c387a9a1-1393-4dc4-8666-2c7929b84557	\N	\N	de20b13d-be60-4be0-9d72-74d64564b623	22900	0	\N	[{"items": [{"size": "M", "color": "Blue", "price": 2000, "title": "Blue floral summer dress", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1760097679488-f808c6aca11d-2.jpg", "condition": "GOOD", "productId": "41c8c280-2c0c-4e78-8c7c-313653556234", "coinDiscount": 0, "shippingPackage": {"widthCm": 25, "heightCm": 10, "lengthCm": 32, "weightGrams": 1400}}], "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "address": {"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}, "shopName": "Second Story", "subtotal": 2000, "shippingFee": 20900, "coinDiscount": 0, "checkoutOrderId": "f94b898e-15a7-49ad-bab3-77c2e3bb085e"}]
c59ac588-d4c8-4ad9-bd4b-894471e0b2e4	2026-12-21 09:42:24.569681	2026-12-21 09:42:24.569681	CREDIT	c387a9a1-1393-4dc4-8666-2c7929b84557	c86f5e37-bfdd-4abb-8573-675345240b09	\N	\N	22900	0	ORDER_CANCELLED	[]
828522a4-931b-4fa0-9dad-271beae2da88	2026-12-21 10:01:55.3331	2026-12-21 10:01:55.3331	DEBIT	c387a9a1-1393-4dc4-8666-2c7929b84557	\N	\N	ceb7c4bc-b465-4ca5-aada-959ed25707d8	902900	0	\N	[{"items": [{"size": "M", "color": "Blue", "price": 980000, "title": "Classic denim jeans", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1542272604-787c3835535d-7.jpg", "condition": "GOOD", "productId": "072f4f94-20ed-466c-8e1c-a0467c0bcd89", "coinDiscount": 98000, "shippingPackage": {"widthCm": 25, "heightCm": 10, "lengthCm": 32, "weightGrams": 1400}}], "shopId": "f500d3c3-843b-47df-98b7-0aa9e5623f9d", "address": {"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}, "shopName": "The Vintage Edit", "subtotal": 980000, "shippingFee": 20900, "coinDiscount": 98000, "checkoutOrderId": "4588a779-8723-41a1-a50e-bb9b7459ac4f"}]
4c8567a7-7bbf-4e09-9a6d-ee3b4914cd17	2026-12-21 10:02:29.503628	2026-12-21 10:02:29.503628	DEBIT	c387a9a1-1393-4dc4-8666-2c7929b84557	\N	\N	461f4a24-e405-4a67-afcf-d0727023813b	254900	0	\N	[{"items": [{"size": "EU 40", "color": "Brown", "price": 260000, "title": "Brown lace-up sneakers", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1549298916-b41d501d3772-22.jpg", "condition": "GOOD", "productId": "fa5c35fd-2732-4669-8983-bdc0f9177948", "coinDiscount": 26000, "shippingPackage": {"widthCm": 25, "heightCm": 10, "lengthCm": 32, "weightGrams": 1400}}], "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "address": {"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}, "shopName": "Second Story", "subtotal": 260000, "shippingFee": 20900, "coinDiscount": 26000, "checkoutOrderId": "4913a5a9-ba78-4597-af9c-983ba3c1092f"}]
8c2b6e65-a835-424a-a432-82e8097b5b77	2026-12-21 10:05:24.858132	2026-12-21 10:05:24.858132	CREDIT	c387a9a1-1393-4dc4-8666-2c7929b84557	605b5546-be05-4df9-b094-29950e19bc38	\N	\N	254900	26000	ORDER_CANCELLED	[]
a80a30ef-d320-4b05-8250-d14fb37c957b	2026-12-21 10:16:55.52894	2026-12-21 10:16:55.52894	CREDIT	c387a9a1-1393-4dc4-8666-2c7929b84557	cf30b34e-83b3-4175-b11c-da09ea13af6b	\N	\N	902900	98000	ORDER_CANCELLED	[]
01cbe5ac-07cc-4d7c-83bf-5593add40cd4	2026-12-21 12:41:10.069761	2026-12-21 12:41:10.069761	DEBIT	c387a9a1-1393-4dc4-8666-2c7929b84557	\N	\N	ea5b173e-a54c-4644-8894-1891b6f9031b	280900	0	\N	[{"items": [{"size": "EU 40", "color": "Brown", "price": 260000, "title": "Brown lace-up sneakers", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1549298916-b41d501d3772-22.jpg", "condition": "GOOD", "productId": "fa5c35fd-2732-4669-8983-bdc0f9177948", "coinDiscount": 0, "shippingPackage": {"widthCm": 25, "heightCm": 10, "lengthCm": 32, "weightGrams": 1400}}], "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "address": {"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}, "shopName": "Second Story", "subtotal": 260000, "shippingFee": 20900, "coinDiscount": 0, "checkoutOrderId": "fa8f1145-20b6-45e1-a67a-53763ad511ae"}]
3edc11b6-bd2b-4277-844c-68e5479ee660	2026-12-21 13:01:38.54519	2026-12-21 13:01:38.54519	DEBIT	c387a9a1-1393-4dc4-8666-2c7929b84557	\N	\N	384611da-b5fd-4c21-a073-2277dc627b12	220900	0	\N	[{"items": [{"size": "One size", "color": "Cream", "price": 200000, "title": "Cream open-knit poncho", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1434389677669-e08b4cac3105-order-0-pending.jpg", "condition": "GOOD", "productId": "f5e6d9d5-6ee1-4843-bf1d-7d7d4926e1f6", "coinDiscount": 0, "shippingPackage": {"widthCm": 20, "heightCm": 5, "lengthCm": 25, "weightGrams": 350}}], "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "address": {"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}, "shopName": "Second Story", "subtotal": 200000, "shippingFee": 20900, "coinDiscount": 0, "checkoutOrderId": "91fb77b0-4659-4505-a7d0-8b4c914be58c"}]
2c4c0f28-8e1f-49cf-8400-e85fe2672cb9	2026-12-21 14:54:32.968181	2026-12-21 14:54:32.968181	DEBIT	c387a9a1-1393-4dc4-8666-2c7929b84557	\N	\N	13e44783-8f8a-4cb3-acba-b6c77cb9ebd3	22900	0	\N	[{"items": [{"size": "One size", "color": "Cream", "price": 2000, "title": "Cream open-knit poncho", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1434389677669-e08b4cac3105-0.jpg", "condition": "GOOD", "productId": "b970aade-df56-45f3-bcd5-7721c4ab90f0", "coinDiscount": 0, "shippingPackage": {"widthCm": 18, "heightCm": 4, "lengthCm": 24, "weightGrams": 350}}], "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "address": {"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}, "shopName": "Second Story", "subtotal": 2000, "shippingFee": 20900, "coinDiscount": 0, "checkoutOrderId": "2c90fd8b-2b6e-4d41-b541-a1d6500876bf"}]
b509f718-46ea-4d46-a1bb-54b0ec62eea6	2026-12-21 15:41:24.802204	2026-12-21 15:41:24.802204	DEBIT	c387a9a1-1393-4dc4-8666-2c7929b84557	\N	\N	9596076a-829b-433f-bfef-bdb75ce21342	165900	0	\N	[{"items": [{"size": "M", "color": "Blue", "price": 145000, "title": "Blue floral summer dress", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1760097679488-f808c6aca11d-20.jpg", "condition": "GOOD", "productId": "e3c8cb27-8b9e-4f78-909a-16456ca49d33", "coinDiscount": 0, "shippingPackage": {"widthCm": 18, "heightCm": 4, "lengthCm": 24, "weightGrams": 350}}], "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "address": {"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}, "shopName": "Second Story", "subtotal": 145000, "shippingFee": 20900, "coinDiscount": 0, "checkoutOrderId": "f3f3f61c-2984-46c3-bc46-f033bc5344fa"}]
fae93a8e-fa4c-4371-b239-a21e751f6b22	2026-12-21 15:53:33.179412	2026-12-21 15:53:33.179412	DEBIT	c387a9a1-1393-4dc4-8666-2c7929b84557	\N	\N	63713944-7c15-447f-908a-f1ca865be067	1893350	0	\N	[{"items": [{"size": "M", "color": "Blue", "price": 1850000, "title": "Classic denim jeans", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1542272604-787c3835535d-19.jpg", "condition": "GOOD", "productId": "bf196224-50e4-499f-bc84-56aacd39815b", "coinDiscount": 0, "shippingPackage": {"widthCm": 32, "heightCm": 18, "lengthCm": 42, "weightGrams": 4200}}], "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "address": {"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}, "shopName": "Second Story", "subtotal": 1850000, "shippingFee": 43350, "coinDiscount": 0, "checkoutOrderId": "eb94d5ca-30d9-442b-9c11-e779f44402c0"}]
645eb636-2199-4236-b742-95d22397baad	2026-12-21 16:16:03.604468	2026-12-21 16:16:03.604468	DEBIT	c387a9a1-1393-4dc4-8666-2c7929b84557	\N	\N	aef43c8b-90c9-4664-8347-7545f669d78f	22900	0	\N	[{"items": [{"size": "M", "color": "Blue", "price": 2000, "title": "Classic denim jeans", "coverUrl": "https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/products/photo-1542272604-787c3835535d-1.jpg", "condition": "GOOD", "productId": "a0e9ad74-2642-4a7d-b971-d37277e43cae", "coinDiscount": 0, "shippingPackage": {"widthCm": 22, "heightCm": 6, "lengthCm": 28, "weightGrams": 750}}], "shopId": "3922d2c3-2b44-409d-a995-5a51bb404b02", "address": {"phone": "0901234567", "wardCode": "21620", "wardName": "Phường 28", "districtId": 1462, "postalCode": null, "provinceId": 202, "countryCode": "VN", "addressLine1": "123 Bình Quới", "addressLine2": null, "districtName": "Quận Bình Thạnh", "provinceName": "Hồ Chí Minh", "recipientName": "Minh Anh", "deliveryInstructions": null}, "shopName": "Second Story", "subtotal": 2000, "shippingFee": 20900, "coinDiscount": 0, "checkoutOrderId": "2cb8fefa-a483-4b0a-9664-65a0e9bfb261"}]
\.


--
-- Data for Name: wishlist_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.wishlist_items (id, "userId", "productId", "createdAt") FROM stdin;
5a36d97b-49f9-4840-8b1f-e3380f63af6f	c387a9a1-1393-4dc4-8666-2c7929b84557	b970aade-df56-45f3-bcd5-7721c4ab90f0	2026-12-21 09:36:53.714905
d9accb21-68b5-4a93-aa7b-9cc2907bc782	c387a9a1-1393-4dc4-8666-2c7929b84557	7a69468c-ff3e-46d6-8b8e-7ff3be36fc46	2026-12-21 09:36:53.714905
abe5c3bc-8ca5-4d26-9d44-343324641443	c387a9a1-1393-4dc4-8666-2c7929b84557	4171b8e9-14a8-44ea-80e8-82bae3f1b2a6	2026-12-21 09:36:53.714905
\.


--
-- Name: migrations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.migrations_id_seq', 8, true);


--
-- Name: products PK_0806c755e0aca124e67c0cf6d7d; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT "PK_0806c755e0aca124e67c0cf6d7d" PRIMARY KEY (id);


--
-- Name: dispute_cases PK_09d44c2c7230ad1315c8be5a5d1; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dispute_cases
    ADD CONSTRAINT "PK_09d44c2c7230ad1315c8be5a5d1" PRIMARY KEY (id);


--
-- Name: product_media PK_09d4639de8082a32aa27f3ac9a6; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_media
    ADD CONSTRAINT "PK_09d4639de8082a32aa27f3ac9a6" PRIMARY KEY (id);


--
-- Name: dispute_decisions PK_0a50f5902c7c969bcf1fbb23a46; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dispute_decisions
    ADD CONSTRAINT "PK_0a50f5902c7c969bcf1fbb23a46" PRIMARY KEY (id);


--
-- Name: wishlist_items PK_0bd52924a97cda208ed2a07bd69; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wishlist_items
    ADD CONSTRAINT "PK_0bd52924a97cda208ed2a07bd69" PRIMARY KEY (id);


--
-- Name: shop_settlements PK_1f1370ad66417fad8cd88bb0498; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_settlements
    ADD CONSTRAINT "PK_1f1370ad66417fad8cd88bb0498" PRIMARY KEY (id);


--
-- Name: categories PK_24dbc6126a28ff948da33e97d3b; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT "PK_24dbc6126a28ff948da33e97d3b" PRIMARY KEY (id);


--
-- Name: dispute_appeals PK_2bc33ffb44458efd8bc71e463b9; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dispute_appeals
    ADD CONSTRAINT "PK_2bc33ffb44458efd8bc71e463b9" PRIMARY KEY (id);


--
-- Name: shop_bank_accounts PK_2bc85fdf97293a32e986b2b1593; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_bank_accounts
    ADD CONSTRAINT "PK_2bc85fdf97293a32e986b2b1593" PRIMARY KEY (id);


--
-- Name: chat_message_media PK_2fdd88d00fb744207aeffc2fa92; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chat_message_media
    ADD CONSTRAINT "PK_2fdd88d00fb744207aeffc2fa92" PRIMARY KEY (id);


--
-- Name: checkout_orders PK_30e864f6a10037f8bfeaba17024; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.checkout_orders
    ADD CONSTRAINT "PK_30e864f6a10037f8bfeaba17024" PRIMARY KEY (id);


--
-- Name: dispute_refund_credits PK_395b73edaa02f1ef466c746aeb0; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dispute_refund_credits
    ADD CONSTRAINT "PK_395b73edaa02f1ef466c746aeb0" PRIMARY KEY (id);


--
-- Name: shops PK_3c6aaa6607d287de99815e60b96; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shops
    ADD CONSTRAINT "PK_3c6aaa6607d287de99815e60b96" PRIMARY KEY (id);


--
-- Name: chat_messages PK_40c55ee0e571e268b0d3cd37d10; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chat_messages
    ADD CONSTRAINT "PK_40c55ee0e571e268b0d3cd37d10" PRIMARY KEY (id);


--
-- Name: auth_tokens PK_41e9ddfbb32da18c4e85e45c2fd; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.auth_tokens
    ADD CONSTRAINT "PK_41e9ddfbb32da18c4e85e45c2fd" PRIMARY KEY (id);


--
-- Name: shop_invitations PK_47bfe77059aa63c2164dba321f2; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_invitations
    ADD CONSTRAINT "PK_47bfe77059aa63c2164dba321f2" PRIMARY KEY (id);


--
-- Name: wallet_transactions PK_5120f131bde2cda940ec1a621db; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT "PK_5120f131bde2cda940ec1a621db" PRIMARY KEY (id);


--
-- Name: moderations PK_562303c02478e2d671d51da023e; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.moderations
    ADD CONSTRAINT "PK_562303c02478e2d671d51da023e" PRIMARY KEY (id);


--
-- Name: checkouts PK_5800730d89f4137fc18770e4d4d; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.checkouts
    ADD CONSTRAINT "PK_5800730d89f4137fc18770e4d4d" PRIMARY KEY (id);


--
-- Name: shop_members PK_5935c3cb1290b7c356cb72e97cc; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_members
    ADD CONSTRAINT "PK_5935c3cb1290b7c356cb72e97cc" PRIMARY KEY (id);


--
-- Name: outbox_events PK_6689a16c00d09b8089f6237f1d2; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.outbox_events
    ADD CONSTRAINT "PK_6689a16c00d09b8089f6237f1d2" PRIMARY KEY (id);


--
-- Name: notifications PK_6a72c3c0f683f6462415e653c3a; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT "PK_6a72c3c0f683f6462415e653c3a" PRIMARY KEY (id);


--
-- Name: shipments PK_6deda4532ac542a93eab214b564; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shipments
    ADD CONSTRAINT "PK_6deda4532ac542a93eab214b564" PRIMARY KEY (id);


--
-- Name: cart_items PK_6fccf5ec03c172d27a28a82928b; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cart_items
    ADD CONSTRAINT "PK_6fccf5ec03c172d27a28a82928b" PRIMARY KEY (id);


--
-- Name: orders PK_710e2d4957aa5878dfe94e4ac2f; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT "PK_710e2d4957aa5878dfe94e4ac2f" PRIMARY KEY (id);


--
-- Name: shop_kyc PK_71cf9f5233d945ae51b9da38fd1; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_kyc
    ADD CONSTRAINT "PK_71cf9f5233d945ae51b9da38fd1" PRIMARY KEY (id);


--
-- Name: shop_role_permissions PK_7313e5cff584dabd3edc9cfab2d; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_role_permissions
    ADD CONSTRAINT "PK_7313e5cff584dabd3edc9cfab2d" PRIMARY KEY ("roleId", "permissionKey");


--
-- Name: cod_receipts PK_7671bef11ec99fd501c15574b4f; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cod_receipts
    ADD CONSTRAINT "PK_7671bef11ec99fd501c15574b4f" PRIMARY KEY (id);


--
-- Name: wallet_accounts PK_7d29a782bf4203c2ed2b613353d; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallet_accounts
    ADD CONSTRAINT "PK_7d29a782bf4203c2ed2b613353d" PRIMARY KEY (id);


--
-- Name: coin_transactions PK_7dad7cc20e8e6f4700b04928e12; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.coin_transactions
    ADD CONSTRAINT "PK_7dad7cc20e8e6f4700b04928e12" PRIMARY KEY (id);


--
-- Name: shop_member_roles PK_7fc30cc87f8e590c473f126a2cc; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_member_roles
    ADD CONSTRAINT "PK_7fc30cc87f8e590c473f126a2cc" PRIMARY KEY ("memberId", "roleId");


--
-- Name: shop_follows PK_8631e2c14374d72f81a8673ad8c; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_follows
    ADD CONSTRAINT "PK_8631e2c14374d72f81a8673ad8c" PRIMARY KEY (id);


--
-- Name: dispute_messages PK_8826f78d556a1846f8cbad5ed05; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dispute_messages
    ADD CONSTRAINT "PK_8826f78d556a1846f8cbad5ed05" PRIMARY KEY (id);


--
-- Name: user_addresses PK_8abbeb5e3239ff7877088ffc25b; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_addresses
    ADD CONSTRAINT "PK_8abbeb5e3239ff7877088ffc25b" PRIMARY KEY (id);


--
-- Name: dispute_returns PK_8b0ad3912b3cf0b8e42469ffe76; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dispute_returns
    ADD CONSTRAINT "PK_8b0ad3912b3cf0b8e42469ffe76" PRIMARY KEY (id);


--
-- Name: migrations PK_8c82d7f526340ab734260ea46be; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.migrations
    ADD CONSTRAINT "PK_8c82d7f526340ab734260ea46be" PRIMARY KEY (id);


--
-- Name: payment_attempts PK_a0d8a67c07a0fef98dfd20214e5; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment_attempts
    ADD CONSTRAINT "PK_a0d8a67c07a0fef98dfd20214e5" PRIMARY KEY (id);


--
-- Name: users PK_a3ffb1c0c8416b9fc6f907b7433; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY (id);


--
-- Name: pickup_locations PK_ae21c8ae3c8da001fb6303b052c; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pickup_locations
    ADD CONSTRAINT "PK_ae21c8ae3c8da001fb6303b052c" PRIMARY KEY (id);


--
-- Name: coin_accounts PK_b1bbbf6349977fa42cf96e6ca17; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.coin_accounts
    ADD CONSTRAINT "PK_b1bbbf6349977fa42cf96e6ca17" PRIMARY KEY (id);


--
-- Name: shop_ratings PK_b8af8856a930e775fbb78890ea4; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_ratings
    ADD CONSTRAINT "PK_b8af8856a930e775fbb78890ea4" PRIMARY KEY (id);


--
-- Name: shop_payouts PK_b8e600369f8de645b3f7ad84406; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_payouts
    ADD CONSTRAINT "PK_b8e600369f8de645b3f7ad84406" PRIMARY KEY (id);


--
-- Name: shop_roles PK_c1c5483ad5e045356d8085121b8; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_roles
    ADD CONSTRAINT "PK_c1c5483ad5e045356d8085121b8" PRIMARY KEY (id);


--
-- Name: event_deliveries PK_ca0ffb54b343624dfb988080657; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_deliveries
    ADD CONSTRAINT "PK_ca0ffb54b343624dfb988080657" PRIMARY KEY (id);


--
-- Name: order_events PK_cc1b82b0fcf1be577d9d7ecbf8b; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_events
    ADD CONSTRAINT "PK_cc1b82b0fcf1be577d9d7ecbf8b" PRIMARY KEY (id);


--
-- Name: shop_ledger_entries PK_ccad2f0781a04199c07747c5e0c; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_ledger_entries
    ADD CONSTRAINT "PK_ccad2f0781a04199c07747c5e0c" PRIMARY KEY (id);


--
-- Name: violation_reports PK_d90dd15f5811f5ac24597b12101; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.violation_reports
    ADD CONSTRAINT "PK_d90dd15f5811f5ac24597b12101" PRIMARY KEY (id);


--
-- Name: dispute_issues PK_f4dddaeaeee6848a42e6bf72779; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dispute_issues
    ADD CONSTRAINT "PK_f4dddaeaeee6848a42e6bf72779" PRIMARY KEY (id);


--
-- Name: media PK_f4e0fcac36e050de337b670d8bd; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.media
    ADD CONSTRAINT "PK_f4e0fcac36e050de337b670d8bd" PRIMARY KEY (id);


--
-- Name: chat_conversations PK_ff117d9f57807c4f2e3034a39f3; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chat_conversations
    ADD CONSTRAINT "PK_ff117d9f57807c4f2e3034a39f3" PRIMARY KEY (id);


--
-- Name: pickup_locations REL_25fbf2af7f8a9ef58a8967d924; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pickup_locations
    ADD CONSTRAINT "REL_25fbf2af7f8a9ef58a8967d924" UNIQUE ("shopId");


--
-- Name: moderations REL_8945a11e68591177ac534331b5; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.moderations
    ADD CONSTRAINT "REL_8945a11e68591177ac534331b5" UNIQUE ("productId");


--
-- Name: shop_kyc REL_ec66667fb0d1819b168f8598b9; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_kyc
    ADD CONSTRAINT "REL_ec66667fb0d1819b168f8598b9" UNIQUE ("shopId");


--
-- Name: wishlist_items UQ_d461b3ed3990144aa6d5c45083b; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wishlist_items
    ADD CONSTRAINT "UQ_d461b3ed3990144aa6d5c45083b" UNIQUE ("userId", "productId");


--
-- Name: event_deliveries UQ_event_deliveries_event_consumer; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_deliveries
    ADD CONSTRAINT "UQ_event_deliveries_event_consumer" UNIQUE (event_id, consumer_name);


--
-- Name: IDX_017fa0f0d73753cd8dbe1acca1; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "IDX_017fa0f0d73753cd8dbe1acca1" ON public.coin_accounts USING btree ("userId");


--
-- Name: IDX_06a051324c76276ca2a9d1feb0; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_06a051324c76276ca2a9d1feb0" ON public.orders USING btree ("paymentId");


--
-- Name: IDX_0b5aad22bb231358e8fe052824; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "IDX_0b5aad22bb231358e8fe052824" ON public.payment_attempts USING btree ("providerTransId");


--
-- Name: IDX_0c6eaabf8f990fcb4015b28113; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_0c6eaabf8f990fcb4015b28113" ON public.shop_ratings USING btree ("orderId");


--
-- Name: IDX_0d1b1d15d0cf9773485ab39c94; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "IDX_0d1b1d15d0cf9773485ab39c94" ON public.shop_payouts USING btree ("shopId", "requestId");


--
-- Name: IDX_1040db70cdc1cadcc8333591cd; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_1040db70cdc1cadcc8333591cd" ON public.shop_ledger_entries USING btree ("shopId", "createdAt");


--
-- Name: IDX_13ba957bcb616719a0dc3fca82; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "IDX_13ba957bcb616719a0dc3fca82" ON public.shipments USING btree ("orderId");


--
-- Name: IDX_1599731080e7ce8506d74f63d8; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_1599731080e7ce8506d74f63d8" ON public.orders USING btree ("buyerId", "createdAt");


--
-- Name: IDX_1e1a1a3b68c6a610abd53bae4f; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "IDX_1e1a1a3b68c6a610abd53bae4f" ON public.orders USING btree ("checkoutOrderId");


--
-- Name: IDX_2d7c1bf144317d68e3674458b2; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_2d7c1bf144317d68e3674458b2" ON public.orders USING btree (status, "sellerConfirmBy");


--
-- Name: IDX_3143129b8d71b0fea45e166bc4; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_3143129b8d71b0fea45e166bc4" ON public.dispute_refund_credits USING btree ("shopId");


--
-- Name: IDX_323c4ca6708c6a8b81af2b4ee0; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "IDX_323c4ca6708c6a8b81af2b4ee0" ON public.auth_tokens USING btree ("tokenHash");


--
-- Name: IDX_339a44378f07a4f6f0b3598511; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "IDX_339a44378f07a4f6f0b3598511" ON public.dispute_decisions USING btree ("issueId");


--
-- Name: IDX_347dfa7c14d2c708d81541c5fb; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_347dfa7c14d2c708d81541c5fb" ON public.violation_reports USING btree (status, "createdAt", id);


--
-- Name: IDX_380dd61667652acc65a2f25731; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "IDX_380dd61667652acc65a2f25731" ON public.dispute_refund_credits USING btree ("decisionId");


--
-- Name: IDX_3b42c854013f7c7bfe24a3fdd1; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "IDX_3b42c854013f7c7bfe24a3fdd1" ON public.wallet_accounts USING btree ("userId");


--
-- Name: IDX_3c2baffe7e88c2d31d86445667; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_3c2baffe7e88c2d31d86445667" ON public.dispute_refund_credits USING btree ("orderId");


--
-- Name: IDX_3d608ec04d2cd595725bfc0c87; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_3d608ec04d2cd595725bfc0c87" ON public.payment_attempts USING btree (state, "nextQueryAt");


--
-- Name: IDX_3d6498c41f1e8ee09100bf9986; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_3d6498c41f1e8ee09100bf9986" ON public.shop_follows USING btree ("shopId");


--
-- Name: IDX_4484780f2c305ca4a6420705a8; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_4484780f2c305ca4a6420705a8" ON public.cart_items USING btree ("userId", "createdAt");


--
-- Name: IDX_485ece8ab9b569d1c560144aa2; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_485ece8ab9b569d1c560144aa2" ON public.wishlist_items USING btree ("productId");


--
-- Name: IDX_4867d1058b47376042d049be1d; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "IDX_4867d1058b47376042d049be1d" ON public.shipments USING btree ("orderCode");


--
-- Name: IDX_539014ab0d7207c4556ccacbe2; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_539014ab0d7207c4556ccacbe2" ON public.shop_follows USING btree ("userId", "createdAt", id);


--
-- Name: IDX_566b49e3873c923b1d7ba96076; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "IDX_566b49e3873c923b1d7ba96076" ON public.payment_attempts USING btree ("checkoutId", "requestId");


--
-- Name: IDX_5954f49e921881a0beef94c17a; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_5954f49e921881a0beef94c17a" ON public.orders USING btree (status, id);


--
-- Name: IDX_69ffa53d54276c3c72aecb5392; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_69ffa53d54276c3c72aecb5392" ON public.chat_conversations USING btree ("shopId", "lastMessageAt");


--
-- Name: IDX_6a18a963cb1f1775606bbb6775; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "IDX_6a18a963cb1f1775606bbb6775" ON public.shop_settlements USING btree ("creditId");


--
-- Name: IDX_6d130f50e2ee093d9fd0f0b0bf; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "IDX_6d130f50e2ee093d9fd0f0b0bf" ON public.shop_settlements USING btree ("orderId");


--
-- Name: IDX_73dedd855adbc93bb715c06e8c; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "IDX_73dedd855adbc93bb715c06e8c" ON public.shop_ledger_entries USING btree ("orderId", type);


--
-- Name: IDX_7adb8dbd789d51f226ade318a0; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_7adb8dbd789d51f226ade318a0" ON public.orders USING btree ("shopId", status, "createdAt");


--
-- Name: IDX_7ea222c9c8d181257ff60b5cb5; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_7ea222c9c8d181257ff60b5cb5" ON public.product_media USING btree ("mediaId");


--
-- Name: IDX_85724a1fb30b569f6969e29843; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_85724a1fb30b569f6969e29843" ON public.wallet_transactions USING btree ("userId", type, "createdAt");


--
-- Name: IDX_8f1deb433bdf7c554805cf2a04; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_8f1deb433bdf7c554805cf2a04" ON public.dispute_cases USING btree ("shopId", "createdAt");


--
-- Name: IDX_9abd90e3e6b197456e3a357367; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "IDX_9abd90e3e6b197456e3a357367" ON public.shop_follows USING btree ("userId", "shopId");


--
-- Name: IDX_a029a44cc4b0f11ef36a605370; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "IDX_a029a44cc4b0f11ef36a605370" ON public.chat_message_media USING btree ("messageId", "mediaId");


--
-- Name: IDX_a1ce632d5ca0172307c37ef6c2; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_a1ce632d5ca0172307c37ef6c2" ON public.dispute_issues USING btree (status, "reviewDueAt");


--
-- Name: IDX_a42435d7c36ac57a478da8a33c; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_a42435d7c36ac57a478da8a33c" ON public.shop_kyc USING btree ("applicantId", "createdAt");


--
-- Name: IDX_a84e03f092bf957c55b825f28f; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_a84e03f092bf957c55b825f28f" ON public.chat_messages USING btree ("conversationId", "createdAt", id);


--
-- Name: IDX_a8dc972cd4c6b7297f9b791fbb; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_a8dc972cd4c6b7297f9b791fbb" ON public.violation_reports USING btree ("reporterId", "createdAt", id);


--
-- Name: IDX_aa0b2e9a848168b8b4c9d97143; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "IDX_aa0b2e9a848168b8b4c9d97143" ON public.users USING btree (provider, "providerAccountId");


--
-- Name: IDX_aa68fb54808c0f42944c6fc4ad; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_aa68fb54808c0f42944c6fc4ad" ON public.coin_transactions USING btree ("buyerId", type, "createdAt");


--
-- Name: IDX_b610a22e5ce5597e88a8d9c9b2; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "IDX_b610a22e5ce5597e88a8d9c9b2" ON public.media USING btree ("storageKey");


--
-- Name: IDX_bc9078556f22e3344db343e61d; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "IDX_bc9078556f22e3344db343e61d" ON public.shop_ledger_entries USING btree ("collectionId");


--
-- Name: IDX_bffade8d542b15e00acdcb3c63; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "IDX_bffade8d542b15e00acdcb3c63" ON public.chat_conversations USING btree ("buyerId", "shopId");


--
-- Name: IDX_c1a0ef9911cbd5e69ffe0d6cb5; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_c1a0ef9911cbd5e69ffe0d6cb5" ON public.chat_conversations USING btree ("buyerId", "lastMessageAt");


--
-- Name: IDX_c25fb956ebada4b256501585cc; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_c25fb956ebada4b256501585cc" ON public.auth_tokens USING btree ("userId");


--
-- Name: IDX_cart_items_product; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_cart_items_product" ON public.cart_items USING btree ("productId");


--
-- Name: IDX_cb76200df5b919739bdad97904; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "IDX_cb76200df5b919739bdad97904" ON public.payment_attempts USING btree ("providerOrderCode");


--
-- Name: IDX_checkout_expiry; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_checkout_expiry" ON public.checkouts USING btree (status, "expiresAt");


--
-- Name: IDX_checkout_orders_checkout; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_checkout_orders_checkout" ON public.checkout_orders USING btree ("checkoutId");


--
-- Name: IDX_d92ebdfc3a4b2a361e1a1d7cb0; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_d92ebdfc3a4b2a361e1a1d7cb0" ON public.shipments USING btree ("nextQueryAt");


--
-- Name: IDX_daeec9393c12fa81df0296ed0d; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_daeec9393c12fa81df0296ed0d" ON public.shop_settlements USING btree ("shopId", "createdAt");


--
-- Name: IDX_dispute_cases_order_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_dispute_cases_order_id" ON public.dispute_cases USING btree ("orderId");


--
-- Name: IDX_e5270ac00cdab0dbe06b77a44c; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_e5270ac00cdab0dbe06b77a44c" ON public.orders USING btree ("walletDebitId");


--
-- Name: IDX_e574a4c42acbc4a21e3ecb86d2; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "IDX_e574a4c42acbc4a21e3ecb86d2" ON public.dispute_returns USING btree ("decisionId");


--
-- Name: IDX_e8738cc48c77775a3a5874696e; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_e8738cc48c77775a3a5874696e" ON public.dispute_returns USING btree ("orderId");


--
-- Name: IDX_ea743700586157dd7ac60f7e1a; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_ea743700586157dd7ac60f7e1a" ON public.dispute_messages USING btree ("issueId", "createdAt");


--
-- Name: IDX_eb7de0a70e988950d236208124; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_eb7de0a70e988950d236208124" ON public.checkout_orders USING btree ("shopId");


--
-- Name: IDX_f047ce9bb3c4cfac3096cc478e; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "IDX_f047ce9bb3c4cfac3096cc478e" ON public.dispute_appeals USING btree ("decisionId", party);


--
-- Name: IDX_f9201a9414589cb42ee8ad74f3; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "IDX_f9201a9414589cb42ee8ad74f3" ON public.shop_ratings USING btree ("buyerId", "shopId");


--
-- Name: IDX_f9b7d4456ec42fa1dd1a4947fc; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_f9b7d4456ec42fa1dd1a4947fc" ON public.shop_ratings USING btree ("shopId", invalidated, "updatedAt");


--
-- Name: IDX_fba5d4a3990f62e289479593e4; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "IDX_fba5d4a3990f62e289479593e4" ON public.order_events USING btree ("orderId", action);


--
-- Name: IDX_notifications_recipient_read_created; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_notifications_recipient_read_created" ON public.notifications USING btree (recipient_id, is_read, "createdAt");


--
-- Name: IDX_orders_checkout; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_orders_checkout" ON public.orders USING btree ("checkoutId");


--
-- Name: IDX_outbox_events_status_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_outbox_events_status_created_at" ON public.outbox_events USING btree (status, "createdAt");


--
-- Name: IDX_product_media_order; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_product_media_order" ON public.product_media USING btree ("productId", "sortOrder");


--
-- Name: IDX_products_reservation; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_products_reservation" ON public.products USING btree ("reservationId");


--
-- Name: IDX_products_reserved_order; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_products_reserved_order" ON public.products USING btree ("reservedOrderId");


--
-- Name: IDX_products_shop_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_products_shop_status" ON public.products USING btree ("shopId", status);


--
-- Name: IDX_products_sold_order; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_products_sold_order" ON public.products USING btree ("soldOrderId");


--
-- Name: IDX_products_status_category_published; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_products_status_category_published" ON public.products USING btree (status, "categoryId", "publishedAt");


--
-- Name: IDX_user_addresses_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_user_addresses_user_id" ON public.user_addresses USING btree ("userId");


--
-- Name: UQ_cart_items_user_product; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "UQ_cart_items_user_product" ON public.cart_items USING btree ("userId", "productId");


--
-- Name: UQ_categories_slug; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "UQ_categories_slug" ON public.categories USING btree (slug);


--
-- Name: UQ_checkout_buyer_request; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "UQ_checkout_buyer_request" ON public.checkouts USING btree ("buyerId", "requestId");


--
-- Name: UQ_cod_receipts_order_reference; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "UQ_cod_receipts_order_reference" ON public.cod_receipts USING btree ("orderId", "bankReference");


--
-- Name: UQ_coin_tx_order_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "UQ_coin_tx_order_type" ON public.coin_transactions USING btree ("orderId", type) WHERE ("orderId" IS NOT NULL);


--
-- Name: UQ_dispute_issues_case_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "UQ_dispute_issues_case_id" ON public.dispute_issues USING btree ("caseId");


--
-- Name: UQ_orders_orderCode; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "UQ_orders_orderCode" ON public.orders USING btree ("orderCode");


--
-- Name: UQ_pickup_locations_ghn_shop; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "UQ_pickup_locations_ghn_shop" ON public.pickup_locations USING btree ("ghnShopId") WHERE ("ghnShopId" IS NOT NULL);


--
-- Name: UQ_product_media_cover; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "UQ_product_media_cover" ON public.product_media USING btree ("productId") WHERE (role = 'COVER'::public.product_media_role_enum);


--
-- Name: UQ_product_media_product_media; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "UQ_product_media_product_media" ON public.product_media USING btree ("productId", "mediaId");


--
-- Name: UQ_shop_bank_default; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "UQ_shop_bank_default" ON public.shop_bank_accounts USING btree ("shopId") WHERE (("isDefault" = true) AND ("deletedAt" IS NULL));


--
-- Name: UQ_shop_invitation_shop_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "UQ_shop_invitation_shop_user" ON public.shop_invitations USING btree ("shopId", "userId");


--
-- Name: UQ_shop_members_owner; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "UQ_shop_members_owner" ON public.shop_members USING btree ("shopId") WHERE ("memberRole" = 'OWNER'::public.shop_members_memberrole_enum);


--
-- Name: UQ_shop_members_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "UQ_shop_members_user" ON public.shop_members USING btree ("userId");


--
-- Name: UQ_shop_payout_active; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "UQ_shop_payout_active" ON public.shop_payouts USING btree ("shopId") WHERE ((status)::text = ANY ((ARRAY['PENDING'::character varying, 'PROCESSING'::character varying])::text[]));


--
-- Name: UQ_shop_payout_reference; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "UQ_shop_payout_reference" ON public.shop_payouts USING btree ("bankReference") WHERE ("bankReference" IS NOT NULL);


--
-- Name: UQ_shop_roles_shop_id_name; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "UQ_shop_roles_shop_id_name" ON public.shop_roles USING btree ("shopId", name);


--
-- Name: UQ_user_addresses_default_per_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "UQ_user_addresses_default_per_user" ON public.user_addresses USING btree ("userId") WHERE ("isDefault" = true);


--
-- Name: UQ_users_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "UQ_users_email" ON public.users USING btree (email);


--
-- Name: UQ_wallet_tx_credit_order; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "UQ_wallet_tx_credit_order" ON public.wallet_transactions USING btree ("orderId") WHERE (((type)::text = 'CREDIT'::text) AND ("orderId" IS NOT NULL));


--
-- Name: UQ_wallet_tx_credit_payment; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "UQ_wallet_tx_credit_payment" ON public.wallet_transactions USING btree ("paymentId") WHERE (((type)::text = 'CREDIT'::text) AND ("paymentId" IS NOT NULL));


--
-- Name: UQ_wallet_tx_debit_checkout; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "UQ_wallet_tx_debit_checkout" ON public.wallet_transactions USING btree ("checkoutId") WHERE (((type)::text = 'DEBIT'::text) AND ("checkoutId" IS NOT NULL));


--
-- Name: chat_message_media FK_0579c310cef100691e1bedc3b53; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chat_message_media
    ADD CONSTRAINT "FK_0579c310cef100691e1bedc3b53" FOREIGN KEY ("messageId") REFERENCES public.chat_messages(id) ON DELETE CASCADE;


--
-- Name: orders FK_06a051324c76276ca2a9d1feb08; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT "FK_06a051324c76276ca2a9d1feb08" FOREIGN KEY ("paymentId") REFERENCES public.payment_attempts(id) ON DELETE RESTRICT;


--
-- Name: shop_ratings FK_0c6eaabf8f990fcb4015b281136; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_ratings
    ADD CONSTRAINT "FK_0c6eaabf8f990fcb4015b281136" FOREIGN KEY ("orderId") REFERENCES public.orders(id) ON DELETE RESTRICT;


--
-- Name: shipments FK_13ba957bcb616719a0dc3fca82f; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shipments
    ADD CONSTRAINT "FK_13ba957bcb616719a0dc3fca82f" FOREIGN KEY ("orderId") REFERENCES public.orders(id) ON DELETE RESTRICT;


--
-- Name: violation_reports FK_18b022a8b44ffbfc71ba950a067; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.violation_reports
    ADD CONSTRAINT "FK_18b022a8b44ffbfc71ba950a067" FOREIGN KEY ("reporterId") REFERENCES public.users(id) ON DELETE RESTRICT;


--
-- Name: shop_invitations FK_1beec3892f84c78ae05db2bc590; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_invitations
    ADD CONSTRAINT "FK_1beec3892f84c78ae05db2bc590" FOREIGN KEY ("shopId") REFERENCES public.shops(id) ON DELETE CASCADE;


--
-- Name: coin_transactions FK_23077e008f78e1e9b8549274849; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.coin_transactions
    ADD CONSTRAINT "FK_23077e008f78e1e9b8549274849" FOREIGN KEY ("buyerId") REFERENCES public.users(id) ON DELETE RESTRICT;


--
-- Name: shop_settlements FK_241edb8c99cc2fa7199417806ea; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_settlements
    ADD CONSTRAINT "FK_241edb8c99cc2fa7199417806ea" FOREIGN KEY ("shopId") REFERENCES public.shops(id) ON DELETE RESTRICT;


--
-- Name: pickup_locations FK_25fbf2af7f8a9ef58a8967d9248; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pickup_locations
    ADD CONSTRAINT "FK_25fbf2af7f8a9ef58a8967d9248" FOREIGN KEY ("shopId") REFERENCES public.shops(id) ON DELETE CASCADE;


--
-- Name: chat_message_media FK_300a822ae4b60c79b70b2974c86; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chat_message_media
    ADD CONSTRAINT "FK_300a822ae4b60c79b70b2974c86" FOREIGN KEY ("mediaId") REFERENCES public.media(id) ON DELETE RESTRICT;


--
-- Name: wishlist_items FK_3167e7490f12ed329a36703d980; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wishlist_items
    ADD CONSTRAINT "FK_3167e7490f12ed329a36703d980" FOREIGN KEY ("userId") REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: dispute_decisions FK_339a44378f07a4f6f0b35985119; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dispute_decisions
    ADD CONSTRAINT "FK_339a44378f07a4f6f0b35985119" FOREIGN KEY ("issueId") REFERENCES public.dispute_issues(id) ON DELETE RESTRICT;


--
-- Name: dispute_refund_credits FK_380dd61667652acc65a2f25731a; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dispute_refund_credits
    ADD CONSTRAINT "FK_380dd61667652acc65a2f25731a" FOREIGN KEY ("decisionId") REFERENCES public.dispute_decisions(id) ON DELETE RESTRICT;


--
-- Name: wallet_accounts FK_3b42c854013f7c7bfe24a3fdd18; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallet_accounts
    ADD CONSTRAINT "FK_3b42c854013f7c7bfe24a3fdd18" FOREIGN KEY ("userId") REFERENCES public.users(id) ON DELETE RESTRICT;


--
-- Name: shop_follows FK_3d6498c41f1e8ee09100bf99865; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_follows
    ADD CONSTRAINT "FK_3d6498c41f1e8ee09100bf99865" FOREIGN KEY ("shopId") REFERENCES public.shops(id) ON DELETE CASCADE;


--
-- Name: shop_roles FK_3e2acd49886a0080d912eedbcd1; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_roles
    ADD CONSTRAINT "FK_3e2acd49886a0080d912eedbcd1" FOREIGN KEY ("shopId") REFERENCES public.shops(id) ON DELETE CASCADE;


--
-- Name: shop_ratings FK_43465651b91a52136f728e51bc1; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_ratings
    ADD CONSTRAINT "FK_43465651b91a52136f728e51bc1" FOREIGN KEY ("buyerId") REFERENCES public.users(id) ON DELETE RESTRICT;


--
-- Name: chat_messages FK_45745953065384cc9c4264c2a3d; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chat_messages
    ADD CONSTRAINT "FK_45745953065384cc9c4264c2a3d" FOREIGN KEY ("conversationId") REFERENCES public.chat_conversations(id) ON DELETE CASCADE;


--
-- Name: wishlist_items FK_485ece8ab9b569d1c560144aa25; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wishlist_items
    ADD CONSTRAINT "FK_485ece8ab9b569d1c560144aa25" FOREIGN KEY ("productId") REFERENCES public.products(id) ON DELETE CASCADE;


--
-- Name: media FK_4974d31d47717ebefc8b613eb27; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.media
    ADD CONSTRAINT "FK_4974d31d47717ebefc8b613eb27" FOREIGN KEY ("uploadedById") REFERENCES public.users(id) ON DELETE RESTRICT;


--
-- Name: product_media FK_50e3945c6150d80b69b5f18515a; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_media
    ADD CONSTRAINT "FK_50e3945c6150d80b69b5f18515a" FOREIGN KEY ("productId") REFERENCES public.products(id) ON DELETE CASCADE;


--
-- Name: shop_invitations FK_5105bc2fad4cd43c4f66a5a151f; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_invitations
    ADD CONSTRAINT "FK_5105bc2fad4cd43c4f66a5a151f" FOREIGN KEY ("userId") REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: products FK_51a281693ebef6fa8729de39381; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT "FK_51a281693ebef6fa8729de39381" FOREIGN KEY ("shopId") REFERENCES public.shops(id) ON DELETE RESTRICT;


--
-- Name: chat_conversations FK_67a234b48fd2ad125480a1ce343; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chat_conversations
    ADD CONSTRAINT "FK_67a234b48fd2ad125480a1ce343" FOREIGN KEY ("buyerId") REFERENCES public.users(id) ON DELETE RESTRICT;


--
-- Name: shops FK_693f57a0dce94971e21adf643dc; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shops
    ADD CONSTRAINT "FK_693f57a0dce94971e21adf643dc" FOREIGN KEY ("logoMediaId") REFERENCES public.media(id) ON DELETE RESTRICT;


--
-- Name: wallet_transactions FK_69454773f1e666a14c6a9539353; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT "FK_69454773f1e666a14c6a9539353" FOREIGN KEY ("userId") REFERENCES public.users(id) ON DELETE RESTRICT;


--
-- Name: shop_settlements FK_6a18a963cb1f1775606bbb67751; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_settlements
    ADD CONSTRAINT "FK_6a18a963cb1f1775606bbb67751" FOREIGN KEY ("creditId") REFERENCES public.shop_ledger_entries(id) ON DELETE RESTRICT;


--
-- Name: shop_members FK_6ab7bb73973776c4fd0ab675228; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_members
    ADD CONSTRAINT "FK_6ab7bb73973776c4fd0ab675228" FOREIGN KEY ("shopId") REFERENCES public.shops(id) ON DELETE CASCADE;


--
-- Name: shop_settlements FK_6d130f50e2ee093d9fd0f0b0bf2; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_settlements
    ADD CONSTRAINT "FK_6d130f50e2ee093d9fd0f0b0bf2" FOREIGN KEY ("orderId") REFERENCES public.orders(id) ON DELETE RESTRICT;


--
-- Name: dispute_issues FK_70d1306ee0461558de6ffc73466; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dispute_issues
    ADD CONSTRAINT "FK_70d1306ee0461558de6ffc73466" FOREIGN KEY ("caseId") REFERENCES public.dispute_cases(id) ON DELETE RESTRICT;


--
-- Name: cart_items FK_72679d98b31c737937b8932ebe6; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cart_items
    ADD CONSTRAINT "FK_72679d98b31c737937b8932ebe6" FOREIGN KEY ("productId") REFERENCES public.products(id) ON DELETE CASCADE;


--
-- Name: order_events FK_74f8a596c01980f8e99f503c27b; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_events
    ADD CONSTRAINT "FK_74f8a596c01980f8e99f503c27b" FOREIGN KEY ("orderId") REFERENCES public.orders(id) ON DELETE RESTRICT;


--
-- Name: user_addresses FK_781afdedafe920f331f6229cb62; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_addresses
    ADD CONSTRAINT "FK_781afdedafe920f331f6229cb62" FOREIGN KEY ("userId") REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: product_media FK_7ea222c9c8d181257ff60b5cb53; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_media
    ADD CONSTRAINT "FK_7ea222c9c8d181257ff60b5cb53" FOREIGN KEY ("mediaId") REFERENCES public.media(id) ON DELETE RESTRICT;


--
-- Name: shop_kyc FK_83f7d490bd0e2e077133c7797a6; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_kyc
    ADD CONSTRAINT "FK_83f7d490bd0e2e077133c7797a6" FOREIGN KEY ("backMediaId") REFERENCES public.media(id) ON DELETE RESTRICT;


--
-- Name: cart_items FK_84e765378a5f03ad9900df3a9ba; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cart_items
    ADD CONSTRAINT "FK_84e765378a5f03ad9900df3a9ba" FOREIGN KEY ("userId") REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: moderations FK_8945a11e68591177ac534331b53; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.moderations
    ADD CONSTRAINT "FK_8945a11e68591177ac534331b53" FOREIGN KEY ("productId") REFERENCES public.products(id) ON DELETE CASCADE;


--
-- Name: shop_ledger_entries FK_8a20e5f53a0b83e1efbd62adaa2; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_ledger_entries
    ADD CONSTRAINT "FK_8a20e5f53a0b83e1efbd62adaa2" FOREIGN KEY ("orderId") REFERENCES public.orders(id) ON DELETE RESTRICT;


--
-- Name: shop_ratings FK_949d4af177d6463801c3647d11f; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_ratings
    ADD CONSTRAINT "FK_949d4af177d6463801c3647d11f" FOREIGN KEY ("shopId") REFERENCES public.shops(id) ON DELETE RESTRICT;


--
-- Name: dispute_messages FK_9510d35b74a20e7236e7fe64f4f; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dispute_messages
    ADD CONSTRAINT "FK_9510d35b74a20e7236e7fe64f4f" FOREIGN KEY ("issueId") REFERENCES public.dispute_issues(id) ON DELETE RESTRICT;


--
-- Name: shop_members FK_95987536a8f2c4710d16bded9d0; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_members
    ADD CONSTRAINT "FK_95987536a8f2c4710d16bded9d0" FOREIGN KEY ("userId") REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: shop_member_roles FK_969b29c4d2f396ba6b6ce136567; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_member_roles
    ADD CONSTRAINT "FK_969b29c4d2f396ba6b6ce136567" FOREIGN KEY ("roleId") REFERENCES public.shop_roles(id) ON DELETE CASCADE;


--
-- Name: chat_conversations FK_973ec1d7c2f403c958601add4a0; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chat_conversations
    ADD CONSTRAINT "FK_973ec1d7c2f403c958601add4a0" FOREIGN KEY ("shopId") REFERENCES public.shops(id) ON DELETE RESTRICT;


--
-- Name: shop_kyc FK_9bc5fb294a404f3ea7c45da814b; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_kyc
    ADD CONSTRAINT "FK_9bc5fb294a404f3ea7c45da814b" FOREIGN KEY ("applicantId") REFERENCES public.users(id) ON DELETE RESTRICT;


--
-- Name: wallet_transactions FK_a1f48073615059b64ef5e443a0d; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT "FK_a1f48073615059b64ef5e443a0d" FOREIGN KEY ("orderId") REFERENCES public.orders(id) ON DELETE RESTRICT;


--
-- Name: shop_kyc FK_a2dc7325becf656845133a7900e; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_kyc
    ADD CONSTRAINT "FK_a2dc7325becf656845133a7900e" FOREIGN KEY ("frontMediaId") REFERENCES public.media(id) ON DELETE RESTRICT;


--
-- Name: checkouts FK_a66ffa24db32d4fece13258e16c; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.checkouts
    ADD CONSTRAINT "FK_a66ffa24db32d4fece13258e16c" FOREIGN KEY ("buyerId") REFERENCES public.users(id) ON DELETE RESTRICT;


--
-- Name: shop_follows FK_a6a3c8810008bc20a86181aec5a; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_follows
    ADD CONSTRAINT "FK_a6a3c8810008bc20a86181aec5a" FOREIGN KEY ("userId") REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: shop_member_roles FK_b2ae375c31f5da99da3c173f7cc; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_member_roles
    ADD CONSTRAINT "FK_b2ae375c31f5da99da3c173f7cc" FOREIGN KEY ("memberId") REFERENCES public.shop_members(id) ON DELETE CASCADE;


--
-- Name: dispute_appeals FK_b37a6c5a0f0a3bd2b0c3e491783; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dispute_appeals
    ADD CONSTRAINT "FK_b37a6c5a0f0a3bd2b0c3e491783" FOREIGN KEY ("decisionId") REFERENCES public.dispute_decisions(id) ON DELETE RESTRICT;


--
-- Name: checkout_orders FK_b3f487ec5dc48917c4a76f3fe98; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.checkout_orders
    ADD CONSTRAINT "FK_b3f487ec5dc48917c4a76f3fe98" FOREIGN KEY ("checkoutId") REFERENCES public.checkouts(id) ON DELETE RESTRICT;


--
-- Name: shop_payouts FK_b5db15c9fdee820afa6bf2df856; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_payouts
    ADD CONSTRAINT "FK_b5db15c9fdee820afa6bf2df856" FOREIGN KEY ("transferEvidenceMediaId") REFERENCES public.media(id) ON DELETE RESTRICT;


--
-- Name: auth_tokens FK_c25fb956ebada4b256501585cca; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.auth_tokens
    ADD CONSTRAINT "FK_c25fb956ebada4b256501585cca" FOREIGN KEY ("userId") REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: wallet_transactions FK_ca55b0a1bc9d45efad878c9d317; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT "FK_ca55b0a1bc9d45efad878c9d317" FOREIGN KEY ("checkoutId") REFERENCES public.checkouts(id) ON DELETE RESTRICT;


--
-- Name: cod_receipts FK_cod_receipts_evidence_media; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cod_receipts
    ADD CONSTRAINT "FK_cod_receipts_evidence_media" FOREIGN KEY ("evidenceMediaId") REFERENCES public.media(id) ON DELETE RESTRICT;


--
-- Name: cod_receipts FK_d1bdf5b5e90d545d596553e0a5f; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cod_receipts
    ADD CONSTRAINT "FK_d1bdf5b5e90d545d596553e0a5f" FOREIGN KEY ("orderId") REFERENCES public.orders(id) ON DELETE RESTRICT;


--
-- Name: orders FK_e5270ac00cdab0dbe06b77a44ce; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT "FK_e5270ac00cdab0dbe06b77a44ce" FOREIGN KEY ("walletDebitId") REFERENCES public.wallet_transactions(id) ON DELETE RESTRICT;


--
-- Name: dispute_returns FK_e574a4c42acbc4a21e3ecb86d21; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dispute_returns
    ADD CONSTRAINT "FK_e574a4c42acbc4a21e3ecb86d21" FOREIGN KEY ("decisionId") REFERENCES public.dispute_decisions(id) ON DELETE RESTRICT;


--
-- Name: shop_ledger_entries FK_ea91e340a2bd22f6908a3c29fb9; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_ledger_entries
    ADD CONSTRAINT "FK_ea91e340a2bd22f6908a3c29fb9" FOREIGN KEY ("shopId") REFERENCES public.shops(id) ON DELETE RESTRICT;


--
-- Name: checkout_orders FK_eb7de0a70e988950d2362081247; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.checkout_orders
    ADD CONSTRAINT "FK_eb7de0a70e988950d2362081247" FOREIGN KEY ("shopId") REFERENCES public.shops(id) ON DELETE RESTRICT;


--
-- Name: shop_kyc FK_ec66667fb0d1819b168f8598b97; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_kyc
    ADD CONSTRAINT "FK_ec66667fb0d1819b168f8598b97" FOREIGN KEY ("shopId") REFERENCES public.shops(id) ON DELETE RESTRICT;


--
-- Name: dispute_cases FK_f3f2d6a1c2418b22d0dca023601; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dispute_cases
    ADD CONSTRAINT "FK_f3f2d6a1c2418b22d0dca023601" FOREIGN KEY ("orderId") REFERENCES public.orders(id) ON DELETE RESTRICT;


--
-- Name: shop_role_permissions FK_f486dd5797ba9e263afc2892597; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shop_role_permissions
    ADD CONSTRAINT "FK_f486dd5797ba9e263afc2892597" FOREIGN KEY ("roleId") REFERENCES public.shop_roles(id) ON DELETE CASCADE;


--
-- Name: coin_transactions FK_f90112477ee68a32d3fdf04e073; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.coin_transactions
    ADD CONSTRAINT "FK_f90112477ee68a32d3fdf04e073" FOREIGN KEY ("orderId") REFERENCES public.orders(id) ON DELETE RESTRICT;


--
-- Name: payment_attempts FK_fbfc5a83a91442345ba9928f91f; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment_attempts
    ADD CONSTRAINT "FK_fbfc5a83a91442345ba9928f91f" FOREIGN KEY ("checkoutId") REFERENCES public.checkouts(id) ON DELETE RESTRICT;


--
-- Name: chat_messages FK_fc6b58e41e9a871dacbe9077def; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chat_messages
    ADD CONSTRAINT "FK_fc6b58e41e9a871dacbe9077def" FOREIGN KEY ("senderId") REFERENCES public.users(id) ON DELETE RESTRICT;


--
-- Name: products FK_ff56834e735fa78a15d0cf21926; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT "FK_ff56834e735fa78a15d0cf21926" FOREIGN KEY ("categoryId") REFERENCES public.categories(id) ON DELETE RESTRICT;


--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: postgres
--

REVOKE USAGE ON SCHEMA public FROM PUBLIC;


--
-- PostgreSQL database dump complete
--

\unrestrict rr7mntXKIzAWcbod0bao8IseXQf20377Aps28DzlwRYfQEyb8RA7nOIY9CU8Z71

