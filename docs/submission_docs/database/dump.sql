--
-- PostgreSQL database dump
--

\restrict WIpkcckryPZTA4tpBQLqZf981yDzcNMjYtOSCZ2NRPYbQzjWt5BpuvXe30gQo9J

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
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--

-- *not* creating schema, since initdb creates it


--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON SCHEMA public IS '';


--
-- Name: uuid-ossp; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public;


--
-- Name: EXTENSION "uuid-ossp"; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION "uuid-ossp" IS 'generate universally unique identifiers (UUIDs)';


--
-- Name: auth_tokens_type_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.auth_tokens_type_enum AS ENUM (
    'VERIFY_EMAIL',
    'RESET_PASSWORD',
    'REFRESH'
);


--
-- Name: checkouts_status_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.checkouts_status_enum AS ENUM (
    'HELD',
    'COMPLETED',
    'CANCELLED',
    'EXPIRED'
);


--
-- Name: media_mediatype_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.media_mediatype_enum AS ENUM (
    'IMAGE',
    'VIDEO'
);


--
-- Name: product_media_role_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.product_media_role_enum AS ENUM (
    'COVER',
    'GALLERY'
);


--
-- Name: products_condition_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.products_condition_enum AS ENUM (
    'FAIR',
    'GOOD',
    'EXCELLENT',
    'PRISTINE'
);


--
-- Name: products_status_enum; Type: TYPE; Schema: public; Owner: -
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


--
-- Name: shop_members_memberrole_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.shop_members_memberrole_enum AS ENUM (
    'OWNER',
    'STAFF'
);


--
-- Name: shops_status_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.shops_status_enum AS ENUM (
    'ACTIVE',
    'INACTIVE'
);


--
-- Name: users_provider_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.users_provider_enum AS ENUM (
    'credentials',
    'google'
);


--
-- Name: users_role_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.users_role_enum AS ENUM (
    'USER',
    'ADMIN'
);


--
-- Name: users_status_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.users_status_enum AS ENUM (
    'ACTIVE',
    'INACTIVE'
);


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: auth_tokens; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: cart_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cart_items (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "userId" uuid NOT NULL,
    "productId" uuid NOT NULL
);


--
-- Name: categories; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: chat_conversations; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: chat_message_media; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.chat_message_media (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "messageId" uuid NOT NULL,
    "mediaId" uuid NOT NULL,
    "sortOrder" integer DEFAULT 0 NOT NULL
);


--
-- Name: chat_messages; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.chat_messages (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "conversationId" uuid NOT NULL,
    "senderId" uuid NOT NULL,
    text text
);


--
-- Name: checkout_orders; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: checkouts; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: cod_receipts; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: coin_accounts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.coin_accounts (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "userId" uuid NOT NULL,
    balance bigint DEFAULT '0'::bigint NOT NULL,
    CONSTRAINT "CHK_coin_account_nonnegative" CHECK ((balance >= 0))
);


--
-- Name: coin_transactions; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: dispute_appeals; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: dispute_cases; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: dispute_decisions; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: dispute_issues; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: dispute_messages; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: dispute_refund_credits; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: dispute_returns; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: event_deliveries; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.event_deliveries (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    event_id uuid NOT NULL,
    consumer_name character varying(100) NOT NULL
);


--
-- Name: media; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: migrations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.migrations (
    id integer NOT NULL,
    "timestamp" bigint NOT NULL,
    name character varying NOT NULL
);


--
-- Name: migrations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.migrations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: migrations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.migrations_id_seq OWNED BY public.migrations.id;


--
-- Name: moderations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.moderations (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "productId" uuid NOT NULL,
    version integer DEFAULT 1 NOT NULL,
    reason text
);


--
-- Name: notifications; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: order_events; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: orders; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: outbox_events; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: payment_attempts; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: pickup_locations; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: product_media; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: products; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: shipments; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: shop_bank_accounts; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: shop_follows; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.shop_follows (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "userId" uuid NOT NULL,
    "shopId" uuid NOT NULL
);


--
-- Name: shop_invitations; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: shop_kyc; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: shop_ledger_entries; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: shop_member_roles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.shop_member_roles (
    "memberId" uuid NOT NULL,
    "roleId" uuid NOT NULL
);


--
-- Name: shop_members; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.shop_members (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "shopId" uuid NOT NULL,
    "userId" uuid NOT NULL,
    "memberRole" public.shop_members_memberrole_enum NOT NULL
);


--
-- Name: shop_payouts; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: shop_ratings; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: shop_role_permissions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.shop_role_permissions (
    "roleId" uuid NOT NULL,
    "permissionKey" character varying(100) NOT NULL
);


--
-- Name: shop_roles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.shop_roles (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "shopId" uuid NOT NULL,
    name character varying(80) NOT NULL,
    "isDefault" boolean DEFAULT false NOT NULL
);


--
-- Name: shop_settlements; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: shops; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: user_addresses; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: violation_reports; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: wallet_accounts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.wallet_accounts (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL,
    "userId" uuid NOT NULL,
    balance bigint DEFAULT '0'::bigint NOT NULL,
    CONSTRAINT "CHK_wallet_balance_safe" CHECK (((balance >= 0) AND (balance <= '9007199254740991'::bigint)))
);


--
-- Name: wallet_transactions; Type: TABLE; Schema: public; Owner: -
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


--
-- Name: wishlist_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.wishlist_items (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    "userId" uuid NOT NULL,
    "productId" uuid NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: migrations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.migrations ALTER COLUMN id SET DEFAULT nextval('public.migrations_id_seq'::regclass);


--
-- Name: products PK_0806c755e0aca124e67c0cf6d7d; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT "PK_0806c755e0aca124e67c0cf6d7d" PRIMARY KEY (id);


--
-- Name: dispute_cases PK_09d44c2c7230ad1315c8be5a5d1; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dispute_cases
    ADD CONSTRAINT "PK_09d44c2c7230ad1315c8be5a5d1" PRIMARY KEY (id);


--
-- Name: product_media PK_09d4639de8082a32aa27f3ac9a6; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product_media
    ADD CONSTRAINT "PK_09d4639de8082a32aa27f3ac9a6" PRIMARY KEY (id);


--
-- Name: dispute_decisions PK_0a50f5902c7c969bcf1fbb23a46; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dispute_decisions
    ADD CONSTRAINT "PK_0a50f5902c7c969bcf1fbb23a46" PRIMARY KEY (id);


--
-- Name: wishlist_items PK_0bd52924a97cda208ed2a07bd69; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wishlist_items
    ADD CONSTRAINT "PK_0bd52924a97cda208ed2a07bd69" PRIMARY KEY (id);


--
-- Name: shop_settlements PK_1f1370ad66417fad8cd88bb0498; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_settlements
    ADD CONSTRAINT "PK_1f1370ad66417fad8cd88bb0498" PRIMARY KEY (id);


--
-- Name: categories PK_24dbc6126a28ff948da33e97d3b; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT "PK_24dbc6126a28ff948da33e97d3b" PRIMARY KEY (id);


--
-- Name: dispute_appeals PK_2bc33ffb44458efd8bc71e463b9; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dispute_appeals
    ADD CONSTRAINT "PK_2bc33ffb44458efd8bc71e463b9" PRIMARY KEY (id);


--
-- Name: shop_bank_accounts PK_2bc85fdf97293a32e986b2b1593; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_bank_accounts
    ADD CONSTRAINT "PK_2bc85fdf97293a32e986b2b1593" PRIMARY KEY (id);


--
-- Name: chat_message_media PK_2fdd88d00fb744207aeffc2fa92; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chat_message_media
    ADD CONSTRAINT "PK_2fdd88d00fb744207aeffc2fa92" PRIMARY KEY (id);


--
-- Name: checkout_orders PK_30e864f6a10037f8bfeaba17024; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.checkout_orders
    ADD CONSTRAINT "PK_30e864f6a10037f8bfeaba17024" PRIMARY KEY (id);


--
-- Name: dispute_refund_credits PK_395b73edaa02f1ef466c746aeb0; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dispute_refund_credits
    ADD CONSTRAINT "PK_395b73edaa02f1ef466c746aeb0" PRIMARY KEY (id);


--
-- Name: shops PK_3c6aaa6607d287de99815e60b96; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shops
    ADD CONSTRAINT "PK_3c6aaa6607d287de99815e60b96" PRIMARY KEY (id);


--
-- Name: chat_messages PK_40c55ee0e571e268b0d3cd37d10; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chat_messages
    ADD CONSTRAINT "PK_40c55ee0e571e268b0d3cd37d10" PRIMARY KEY (id);


--
-- Name: auth_tokens PK_41e9ddfbb32da18c4e85e45c2fd; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auth_tokens
    ADD CONSTRAINT "PK_41e9ddfbb32da18c4e85e45c2fd" PRIMARY KEY (id);


--
-- Name: shop_invitations PK_47bfe77059aa63c2164dba321f2; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_invitations
    ADD CONSTRAINT "PK_47bfe77059aa63c2164dba321f2" PRIMARY KEY (id);


--
-- Name: wallet_transactions PK_5120f131bde2cda940ec1a621db; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT "PK_5120f131bde2cda940ec1a621db" PRIMARY KEY (id);


--
-- Name: moderations PK_562303c02478e2d671d51da023e; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.moderations
    ADD CONSTRAINT "PK_562303c02478e2d671d51da023e" PRIMARY KEY (id);


--
-- Name: checkouts PK_5800730d89f4137fc18770e4d4d; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.checkouts
    ADD CONSTRAINT "PK_5800730d89f4137fc18770e4d4d" PRIMARY KEY (id);


--
-- Name: shop_members PK_5935c3cb1290b7c356cb72e97cc; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_members
    ADD CONSTRAINT "PK_5935c3cb1290b7c356cb72e97cc" PRIMARY KEY (id);


--
-- Name: outbox_events PK_6689a16c00d09b8089f6237f1d2; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.outbox_events
    ADD CONSTRAINT "PK_6689a16c00d09b8089f6237f1d2" PRIMARY KEY (id);


--
-- Name: notifications PK_6a72c3c0f683f6462415e653c3a; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT "PK_6a72c3c0f683f6462415e653c3a" PRIMARY KEY (id);


--
-- Name: shipments PK_6deda4532ac542a93eab214b564; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shipments
    ADD CONSTRAINT "PK_6deda4532ac542a93eab214b564" PRIMARY KEY (id);


--
-- Name: cart_items PK_6fccf5ec03c172d27a28a82928b; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cart_items
    ADD CONSTRAINT "PK_6fccf5ec03c172d27a28a82928b" PRIMARY KEY (id);


--
-- Name: orders PK_710e2d4957aa5878dfe94e4ac2f; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT "PK_710e2d4957aa5878dfe94e4ac2f" PRIMARY KEY (id);


--
-- Name: shop_kyc PK_71cf9f5233d945ae51b9da38fd1; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_kyc
    ADD CONSTRAINT "PK_71cf9f5233d945ae51b9da38fd1" PRIMARY KEY (id);


--
-- Name: shop_role_permissions PK_7313e5cff584dabd3edc9cfab2d; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_role_permissions
    ADD CONSTRAINT "PK_7313e5cff584dabd3edc9cfab2d" PRIMARY KEY ("roleId", "permissionKey");


--
-- Name: cod_receipts PK_7671bef11ec99fd501c15574b4f; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cod_receipts
    ADD CONSTRAINT "PK_7671bef11ec99fd501c15574b4f" PRIMARY KEY (id);


--
-- Name: wallet_accounts PK_7d29a782bf4203c2ed2b613353d; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wallet_accounts
    ADD CONSTRAINT "PK_7d29a782bf4203c2ed2b613353d" PRIMARY KEY (id);


--
-- Name: coin_transactions PK_7dad7cc20e8e6f4700b04928e12; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coin_transactions
    ADD CONSTRAINT "PK_7dad7cc20e8e6f4700b04928e12" PRIMARY KEY (id);


--
-- Name: shop_member_roles PK_7fc30cc87f8e590c473f126a2cc; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_member_roles
    ADD CONSTRAINT "PK_7fc30cc87f8e590c473f126a2cc" PRIMARY KEY ("memberId", "roleId");


--
-- Name: shop_follows PK_8631e2c14374d72f81a8673ad8c; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_follows
    ADD CONSTRAINT "PK_8631e2c14374d72f81a8673ad8c" PRIMARY KEY (id);


--
-- Name: dispute_messages PK_8826f78d556a1846f8cbad5ed05; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dispute_messages
    ADD CONSTRAINT "PK_8826f78d556a1846f8cbad5ed05" PRIMARY KEY (id);


--
-- Name: user_addresses PK_8abbeb5e3239ff7877088ffc25b; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_addresses
    ADD CONSTRAINT "PK_8abbeb5e3239ff7877088ffc25b" PRIMARY KEY (id);


--
-- Name: dispute_returns PK_8b0ad3912b3cf0b8e42469ffe76; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dispute_returns
    ADD CONSTRAINT "PK_8b0ad3912b3cf0b8e42469ffe76" PRIMARY KEY (id);


--
-- Name: migrations PK_8c82d7f526340ab734260ea46be; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.migrations
    ADD CONSTRAINT "PK_8c82d7f526340ab734260ea46be" PRIMARY KEY (id);


--
-- Name: payment_attempts PK_a0d8a67c07a0fef98dfd20214e5; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_attempts
    ADD CONSTRAINT "PK_a0d8a67c07a0fef98dfd20214e5" PRIMARY KEY (id);


--
-- Name: users PK_a3ffb1c0c8416b9fc6f907b7433; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY (id);


--
-- Name: pickup_locations PK_ae21c8ae3c8da001fb6303b052c; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pickup_locations
    ADD CONSTRAINT "PK_ae21c8ae3c8da001fb6303b052c" PRIMARY KEY (id);


--
-- Name: coin_accounts PK_b1bbbf6349977fa42cf96e6ca17; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coin_accounts
    ADD CONSTRAINT "PK_b1bbbf6349977fa42cf96e6ca17" PRIMARY KEY (id);


--
-- Name: shop_ratings PK_b8af8856a930e775fbb78890ea4; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_ratings
    ADD CONSTRAINT "PK_b8af8856a930e775fbb78890ea4" PRIMARY KEY (id);


--
-- Name: shop_payouts PK_b8e600369f8de645b3f7ad84406; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_payouts
    ADD CONSTRAINT "PK_b8e600369f8de645b3f7ad84406" PRIMARY KEY (id);


--
-- Name: shop_roles PK_c1c5483ad5e045356d8085121b8; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_roles
    ADD CONSTRAINT "PK_c1c5483ad5e045356d8085121b8" PRIMARY KEY (id);


--
-- Name: event_deliveries PK_ca0ffb54b343624dfb988080657; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_deliveries
    ADD CONSTRAINT "PK_ca0ffb54b343624dfb988080657" PRIMARY KEY (id);


--
-- Name: order_events PK_cc1b82b0fcf1be577d9d7ecbf8b; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_events
    ADD CONSTRAINT "PK_cc1b82b0fcf1be577d9d7ecbf8b" PRIMARY KEY (id);


--
-- Name: shop_ledger_entries PK_ccad2f0781a04199c07747c5e0c; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_ledger_entries
    ADD CONSTRAINT "PK_ccad2f0781a04199c07747c5e0c" PRIMARY KEY (id);


--
-- Name: violation_reports PK_d90dd15f5811f5ac24597b12101; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.violation_reports
    ADD CONSTRAINT "PK_d90dd15f5811f5ac24597b12101" PRIMARY KEY (id);


--
-- Name: dispute_issues PK_f4dddaeaeee6848a42e6bf72779; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dispute_issues
    ADD CONSTRAINT "PK_f4dddaeaeee6848a42e6bf72779" PRIMARY KEY (id);


--
-- Name: media PK_f4e0fcac36e050de337b670d8bd; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.media
    ADD CONSTRAINT "PK_f4e0fcac36e050de337b670d8bd" PRIMARY KEY (id);


--
-- Name: chat_conversations PK_ff117d9f57807c4f2e3034a39f3; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chat_conversations
    ADD CONSTRAINT "PK_ff117d9f57807c4f2e3034a39f3" PRIMARY KEY (id);


--
-- Name: pickup_locations REL_25fbf2af7f8a9ef58a8967d924; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pickup_locations
    ADD CONSTRAINT "REL_25fbf2af7f8a9ef58a8967d924" UNIQUE ("shopId");


--
-- Name: moderations REL_8945a11e68591177ac534331b5; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.moderations
    ADD CONSTRAINT "REL_8945a11e68591177ac534331b5" UNIQUE ("productId");


--
-- Name: shop_kyc REL_ec66667fb0d1819b168f8598b9; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_kyc
    ADD CONSTRAINT "REL_ec66667fb0d1819b168f8598b9" UNIQUE ("shopId");


--
-- Name: wishlist_items UQ_d461b3ed3990144aa6d5c45083b; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wishlist_items
    ADD CONSTRAINT "UQ_d461b3ed3990144aa6d5c45083b" UNIQUE ("userId", "productId");


--
-- Name: event_deliveries UQ_event_deliveries_event_consumer; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_deliveries
    ADD CONSTRAINT "UQ_event_deliveries_event_consumer" UNIQUE (event_id, consumer_name);


--
-- Name: IDX_017fa0f0d73753cd8dbe1acca1; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_017fa0f0d73753cd8dbe1acca1" ON public.coin_accounts USING btree ("userId");


--
-- Name: IDX_06a051324c76276ca2a9d1feb0; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_06a051324c76276ca2a9d1feb0" ON public.orders USING btree ("paymentId");


--
-- Name: IDX_0b5aad22bb231358e8fe052824; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_0b5aad22bb231358e8fe052824" ON public.payment_attempts USING btree ("providerTransId");


--
-- Name: IDX_0c6eaabf8f990fcb4015b28113; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_0c6eaabf8f990fcb4015b28113" ON public.shop_ratings USING btree ("orderId");


--
-- Name: IDX_0d1b1d15d0cf9773485ab39c94; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_0d1b1d15d0cf9773485ab39c94" ON public.shop_payouts USING btree ("shopId", "requestId");


--
-- Name: IDX_1040db70cdc1cadcc8333591cd; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_1040db70cdc1cadcc8333591cd" ON public.shop_ledger_entries USING btree ("shopId", "createdAt");


--
-- Name: IDX_13ba957bcb616719a0dc3fca82; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_13ba957bcb616719a0dc3fca82" ON public.shipments USING btree ("orderId");


--
-- Name: IDX_1599731080e7ce8506d74f63d8; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_1599731080e7ce8506d74f63d8" ON public.orders USING btree ("buyerId", "createdAt");


--
-- Name: IDX_1e1a1a3b68c6a610abd53bae4f; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_1e1a1a3b68c6a610abd53bae4f" ON public.orders USING btree ("checkoutOrderId");


--
-- Name: IDX_2d7c1bf144317d68e3674458b2; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_2d7c1bf144317d68e3674458b2" ON public.orders USING btree (status, "sellerConfirmBy");


--
-- Name: IDX_3143129b8d71b0fea45e166bc4; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_3143129b8d71b0fea45e166bc4" ON public.dispute_refund_credits USING btree ("shopId");


--
-- Name: IDX_323c4ca6708c6a8b81af2b4ee0; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_323c4ca6708c6a8b81af2b4ee0" ON public.auth_tokens USING btree ("tokenHash");


--
-- Name: IDX_339a44378f07a4f6f0b3598511; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_339a44378f07a4f6f0b3598511" ON public.dispute_decisions USING btree ("issueId");


--
-- Name: IDX_347dfa7c14d2c708d81541c5fb; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_347dfa7c14d2c708d81541c5fb" ON public.violation_reports USING btree (status, "createdAt", id);


--
-- Name: IDX_380dd61667652acc65a2f25731; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_380dd61667652acc65a2f25731" ON public.dispute_refund_credits USING btree ("decisionId");


--
-- Name: IDX_3b42c854013f7c7bfe24a3fdd1; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_3b42c854013f7c7bfe24a3fdd1" ON public.wallet_accounts USING btree ("userId");


--
-- Name: IDX_3c2baffe7e88c2d31d86445667; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_3c2baffe7e88c2d31d86445667" ON public.dispute_refund_credits USING btree ("orderId");


--
-- Name: IDX_3d608ec04d2cd595725bfc0c87; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_3d608ec04d2cd595725bfc0c87" ON public.payment_attempts USING btree (state, "nextQueryAt");


--
-- Name: IDX_3d6498c41f1e8ee09100bf9986; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_3d6498c41f1e8ee09100bf9986" ON public.shop_follows USING btree ("shopId");


--
-- Name: IDX_4484780f2c305ca4a6420705a8; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_4484780f2c305ca4a6420705a8" ON public.cart_items USING btree ("userId", "createdAt");


--
-- Name: IDX_485ece8ab9b569d1c560144aa2; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_485ece8ab9b569d1c560144aa2" ON public.wishlist_items USING btree ("productId");


--
-- Name: IDX_4867d1058b47376042d049be1d; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_4867d1058b47376042d049be1d" ON public.shipments USING btree ("orderCode");


--
-- Name: IDX_539014ab0d7207c4556ccacbe2; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_539014ab0d7207c4556ccacbe2" ON public.shop_follows USING btree ("userId", "createdAt", id);


--
-- Name: IDX_566b49e3873c923b1d7ba96076; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_566b49e3873c923b1d7ba96076" ON public.payment_attempts USING btree ("checkoutId", "requestId");


--
-- Name: IDX_5954f49e921881a0beef94c17a; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_5954f49e921881a0beef94c17a" ON public.orders USING btree (status, id);


--
-- Name: IDX_69ffa53d54276c3c72aecb5392; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_69ffa53d54276c3c72aecb5392" ON public.chat_conversations USING btree ("shopId", "lastMessageAt");


--
-- Name: IDX_6a18a963cb1f1775606bbb6775; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_6a18a963cb1f1775606bbb6775" ON public.shop_settlements USING btree ("creditId");


--
-- Name: IDX_6d130f50e2ee093d9fd0f0b0bf; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_6d130f50e2ee093d9fd0f0b0bf" ON public.shop_settlements USING btree ("orderId");


--
-- Name: IDX_73dedd855adbc93bb715c06e8c; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_73dedd855adbc93bb715c06e8c" ON public.shop_ledger_entries USING btree ("orderId", type);


--
-- Name: IDX_7adb8dbd789d51f226ade318a0; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_7adb8dbd789d51f226ade318a0" ON public.orders USING btree ("shopId", status, "createdAt");


--
-- Name: IDX_7ea222c9c8d181257ff60b5cb5; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_7ea222c9c8d181257ff60b5cb5" ON public.product_media USING btree ("mediaId");


--
-- Name: IDX_85724a1fb30b569f6969e29843; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_85724a1fb30b569f6969e29843" ON public.wallet_transactions USING btree ("userId", type, "createdAt");


--
-- Name: IDX_8f1deb433bdf7c554805cf2a04; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_8f1deb433bdf7c554805cf2a04" ON public.dispute_cases USING btree ("shopId", "createdAt");


--
-- Name: IDX_9abd90e3e6b197456e3a357367; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_9abd90e3e6b197456e3a357367" ON public.shop_follows USING btree ("userId", "shopId");


--
-- Name: IDX_a029a44cc4b0f11ef36a605370; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_a029a44cc4b0f11ef36a605370" ON public.chat_message_media USING btree ("messageId", "mediaId");


--
-- Name: IDX_a1ce632d5ca0172307c37ef6c2; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_a1ce632d5ca0172307c37ef6c2" ON public.dispute_issues USING btree (status, "reviewDueAt");


--
-- Name: IDX_a42435d7c36ac57a478da8a33c; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_a42435d7c36ac57a478da8a33c" ON public.shop_kyc USING btree ("applicantId", "createdAt");


--
-- Name: IDX_a84e03f092bf957c55b825f28f; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_a84e03f092bf957c55b825f28f" ON public.chat_messages USING btree ("conversationId", "createdAt", id);


--
-- Name: IDX_a8dc972cd4c6b7297f9b791fbb; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_a8dc972cd4c6b7297f9b791fbb" ON public.violation_reports USING btree ("reporterId", "createdAt", id);


--
-- Name: IDX_aa0b2e9a848168b8b4c9d97143; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_aa0b2e9a848168b8b4c9d97143" ON public.users USING btree (provider, "providerAccountId");


--
-- Name: IDX_aa68fb54808c0f42944c6fc4ad; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_aa68fb54808c0f42944c6fc4ad" ON public.coin_transactions USING btree ("buyerId", type, "createdAt");


--
-- Name: IDX_b610a22e5ce5597e88a8d9c9b2; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_b610a22e5ce5597e88a8d9c9b2" ON public.media USING btree ("storageKey");


--
-- Name: IDX_bc9078556f22e3344db343e61d; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_bc9078556f22e3344db343e61d" ON public.shop_ledger_entries USING btree ("collectionId");


--
-- Name: IDX_bffade8d542b15e00acdcb3c63; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_bffade8d542b15e00acdcb3c63" ON public.chat_conversations USING btree ("buyerId", "shopId");


--
-- Name: IDX_c1a0ef9911cbd5e69ffe0d6cb5; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_c1a0ef9911cbd5e69ffe0d6cb5" ON public.chat_conversations USING btree ("buyerId", "lastMessageAt");


--
-- Name: IDX_c25fb956ebada4b256501585cc; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_c25fb956ebada4b256501585cc" ON public.auth_tokens USING btree ("userId");


--
-- Name: IDX_cart_items_product; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_cart_items_product" ON public.cart_items USING btree ("productId");


--
-- Name: IDX_cb76200df5b919739bdad97904; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_cb76200df5b919739bdad97904" ON public.payment_attempts USING btree ("providerOrderCode");


--
-- Name: IDX_checkout_expiry; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_checkout_expiry" ON public.checkouts USING btree (status, "expiresAt");


--
-- Name: IDX_checkout_orders_checkout; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_checkout_orders_checkout" ON public.checkout_orders USING btree ("checkoutId");


--
-- Name: IDX_d92ebdfc3a4b2a361e1a1d7cb0; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_d92ebdfc3a4b2a361e1a1d7cb0" ON public.shipments USING btree ("nextQueryAt");


--
-- Name: IDX_daeec9393c12fa81df0296ed0d; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_daeec9393c12fa81df0296ed0d" ON public.shop_settlements USING btree ("shopId", "createdAt");


--
-- Name: IDX_dispute_cases_order_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_dispute_cases_order_id" ON public.dispute_cases USING btree ("orderId");


--
-- Name: IDX_e5270ac00cdab0dbe06b77a44c; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_e5270ac00cdab0dbe06b77a44c" ON public.orders USING btree ("walletDebitId");


--
-- Name: IDX_e574a4c42acbc4a21e3ecb86d2; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_e574a4c42acbc4a21e3ecb86d2" ON public.dispute_returns USING btree ("decisionId");


--
-- Name: IDX_e8738cc48c77775a3a5874696e; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_e8738cc48c77775a3a5874696e" ON public.dispute_returns USING btree ("orderId");


--
-- Name: IDX_ea743700586157dd7ac60f7e1a; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_ea743700586157dd7ac60f7e1a" ON public.dispute_messages USING btree ("issueId", "createdAt");


--
-- Name: IDX_eb7de0a70e988950d236208124; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_eb7de0a70e988950d236208124" ON public.checkout_orders USING btree ("shopId");


--
-- Name: IDX_f047ce9bb3c4cfac3096cc478e; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_f047ce9bb3c4cfac3096cc478e" ON public.dispute_appeals USING btree ("decisionId", party);


--
-- Name: IDX_f9201a9414589cb42ee8ad74f3; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_f9201a9414589cb42ee8ad74f3" ON public.shop_ratings USING btree ("buyerId", "shopId");


--
-- Name: IDX_f9b7d4456ec42fa1dd1a4947fc; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_f9b7d4456ec42fa1dd1a4947fc" ON public.shop_ratings USING btree ("shopId", invalidated, "updatedAt");


--
-- Name: IDX_fba5d4a3990f62e289479593e4; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IDX_fba5d4a3990f62e289479593e4" ON public.order_events USING btree ("orderId", action);


--
-- Name: IDX_notifications_recipient_read_created; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_notifications_recipient_read_created" ON public.notifications USING btree (recipient_id, is_read, "createdAt");


--
-- Name: IDX_orders_checkout; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_orders_checkout" ON public.orders USING btree ("checkoutId");


--
-- Name: IDX_outbox_events_status_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_outbox_events_status_created_at" ON public.outbox_events USING btree (status, "createdAt");


--
-- Name: IDX_product_media_order; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_product_media_order" ON public.product_media USING btree ("productId", "sortOrder");


--
-- Name: IDX_products_reservation; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_products_reservation" ON public.products USING btree ("reservationId");


--
-- Name: IDX_products_reserved_order; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_products_reserved_order" ON public.products USING btree ("reservedOrderId");


--
-- Name: IDX_products_shop_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_products_shop_status" ON public.products USING btree ("shopId", status);


--
-- Name: IDX_products_sold_order; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_products_sold_order" ON public.products USING btree ("soldOrderId");


--
-- Name: IDX_products_status_category_published; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_products_status_category_published" ON public.products USING btree (status, "categoryId", "publishedAt");


--
-- Name: IDX_user_addresses_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IDX_user_addresses_user_id" ON public.user_addresses USING btree ("userId");


--
-- Name: UQ_cart_items_user_product; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "UQ_cart_items_user_product" ON public.cart_items USING btree ("userId", "productId");


--
-- Name: UQ_categories_slug; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "UQ_categories_slug" ON public.categories USING btree (slug);


--
-- Name: UQ_checkout_buyer_request; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "UQ_checkout_buyer_request" ON public.checkouts USING btree ("buyerId", "requestId");


--
-- Name: UQ_cod_receipts_order_reference; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "UQ_cod_receipts_order_reference" ON public.cod_receipts USING btree ("orderId", "bankReference");


--
-- Name: UQ_coin_tx_order_type; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "UQ_coin_tx_order_type" ON public.coin_transactions USING btree ("orderId", type) WHERE ("orderId" IS NOT NULL);


--
-- Name: UQ_dispute_issues_case_id; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "UQ_dispute_issues_case_id" ON public.dispute_issues USING btree ("caseId");


--
-- Name: UQ_orders_orderCode; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "UQ_orders_orderCode" ON public.orders USING btree ("orderCode");


--
-- Name: UQ_pickup_locations_ghn_shop; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "UQ_pickup_locations_ghn_shop" ON public.pickup_locations USING btree ("ghnShopId") WHERE ("ghnShopId" IS NOT NULL);


--
-- Name: UQ_product_media_cover; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "UQ_product_media_cover" ON public.product_media USING btree ("productId") WHERE (role = 'COVER'::public.product_media_role_enum);


--
-- Name: UQ_product_media_product_media; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "UQ_product_media_product_media" ON public.product_media USING btree ("productId", "mediaId");


--
-- Name: UQ_shop_bank_default; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "UQ_shop_bank_default" ON public.shop_bank_accounts USING btree ("shopId") WHERE (("isDefault" = true) AND ("deletedAt" IS NULL));


--
-- Name: UQ_shop_invitation_shop_user; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "UQ_shop_invitation_shop_user" ON public.shop_invitations USING btree ("shopId", "userId");


--
-- Name: UQ_shop_members_owner; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "UQ_shop_members_owner" ON public.shop_members USING btree ("shopId") WHERE ("memberRole" = 'OWNER'::public.shop_members_memberrole_enum);


--
-- Name: UQ_shop_members_user; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "UQ_shop_members_user" ON public.shop_members USING btree ("userId");


--
-- Name: UQ_shop_payout_active; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "UQ_shop_payout_active" ON public.shop_payouts USING btree ("shopId") WHERE ((status)::text = ANY ((ARRAY['PENDING'::character varying, 'PROCESSING'::character varying])::text[]));


--
-- Name: UQ_shop_payout_reference; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "UQ_shop_payout_reference" ON public.shop_payouts USING btree ("bankReference") WHERE ("bankReference" IS NOT NULL);


--
-- Name: UQ_shop_roles_shop_id_name; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "UQ_shop_roles_shop_id_name" ON public.shop_roles USING btree ("shopId", name);


--
-- Name: UQ_user_addresses_default_per_user; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "UQ_user_addresses_default_per_user" ON public.user_addresses USING btree ("userId") WHERE ("isDefault" = true);


--
-- Name: UQ_users_email; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "UQ_users_email" ON public.users USING btree (email);


--
-- Name: UQ_wallet_tx_credit_order; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "UQ_wallet_tx_credit_order" ON public.wallet_transactions USING btree ("orderId") WHERE (((type)::text = 'CREDIT'::text) AND ("orderId" IS NOT NULL));


--
-- Name: UQ_wallet_tx_credit_payment; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "UQ_wallet_tx_credit_payment" ON public.wallet_transactions USING btree ("paymentId") WHERE (((type)::text = 'CREDIT'::text) AND ("paymentId" IS NOT NULL));


--
-- Name: UQ_wallet_tx_debit_checkout; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "UQ_wallet_tx_debit_checkout" ON public.wallet_transactions USING btree ("checkoutId") WHERE (((type)::text = 'DEBIT'::text) AND ("checkoutId" IS NOT NULL));


--
-- Name: chat_message_media FK_0579c310cef100691e1bedc3b53; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chat_message_media
    ADD CONSTRAINT "FK_0579c310cef100691e1bedc3b53" FOREIGN KEY ("messageId") REFERENCES public.chat_messages(id) ON DELETE CASCADE;


--
-- Name: orders FK_06a051324c76276ca2a9d1feb08; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT "FK_06a051324c76276ca2a9d1feb08" FOREIGN KEY ("paymentId") REFERENCES public.payment_attempts(id) ON DELETE RESTRICT;


--
-- Name: shop_ratings FK_0c6eaabf8f990fcb4015b281136; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_ratings
    ADD CONSTRAINT "FK_0c6eaabf8f990fcb4015b281136" FOREIGN KEY ("orderId") REFERENCES public.orders(id) ON DELETE RESTRICT;


--
-- Name: shipments FK_13ba957bcb616719a0dc3fca82f; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shipments
    ADD CONSTRAINT "FK_13ba957bcb616719a0dc3fca82f" FOREIGN KEY ("orderId") REFERENCES public.orders(id) ON DELETE RESTRICT;


--
-- Name: violation_reports FK_18b022a8b44ffbfc71ba950a067; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.violation_reports
    ADD CONSTRAINT "FK_18b022a8b44ffbfc71ba950a067" FOREIGN KEY ("reporterId") REFERENCES public.users(id) ON DELETE RESTRICT;


--
-- Name: shop_invitations FK_1beec3892f84c78ae05db2bc590; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_invitations
    ADD CONSTRAINT "FK_1beec3892f84c78ae05db2bc590" FOREIGN KEY ("shopId") REFERENCES public.shops(id) ON DELETE CASCADE;


--
-- Name: coin_transactions FK_23077e008f78e1e9b8549274849; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coin_transactions
    ADD CONSTRAINT "FK_23077e008f78e1e9b8549274849" FOREIGN KEY ("buyerId") REFERENCES public.users(id) ON DELETE RESTRICT;


--
-- Name: shop_settlements FK_241edb8c99cc2fa7199417806ea; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_settlements
    ADD CONSTRAINT "FK_241edb8c99cc2fa7199417806ea" FOREIGN KEY ("shopId") REFERENCES public.shops(id) ON DELETE RESTRICT;


--
-- Name: pickup_locations FK_25fbf2af7f8a9ef58a8967d9248; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pickup_locations
    ADD CONSTRAINT "FK_25fbf2af7f8a9ef58a8967d9248" FOREIGN KEY ("shopId") REFERENCES public.shops(id) ON DELETE CASCADE;


--
-- Name: chat_message_media FK_300a822ae4b60c79b70b2974c86; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chat_message_media
    ADD CONSTRAINT "FK_300a822ae4b60c79b70b2974c86" FOREIGN KEY ("mediaId") REFERENCES public.media(id) ON DELETE RESTRICT;


--
-- Name: wishlist_items FK_3167e7490f12ed329a36703d980; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wishlist_items
    ADD CONSTRAINT "FK_3167e7490f12ed329a36703d980" FOREIGN KEY ("userId") REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: dispute_decisions FK_339a44378f07a4f6f0b35985119; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dispute_decisions
    ADD CONSTRAINT "FK_339a44378f07a4f6f0b35985119" FOREIGN KEY ("issueId") REFERENCES public.dispute_issues(id) ON DELETE RESTRICT;


--
-- Name: dispute_refund_credits FK_380dd61667652acc65a2f25731a; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dispute_refund_credits
    ADD CONSTRAINT "FK_380dd61667652acc65a2f25731a" FOREIGN KEY ("decisionId") REFERENCES public.dispute_decisions(id) ON DELETE RESTRICT;


--
-- Name: wallet_accounts FK_3b42c854013f7c7bfe24a3fdd18; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wallet_accounts
    ADD CONSTRAINT "FK_3b42c854013f7c7bfe24a3fdd18" FOREIGN KEY ("userId") REFERENCES public.users(id) ON DELETE RESTRICT;


--
-- Name: shop_follows FK_3d6498c41f1e8ee09100bf99865; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_follows
    ADD CONSTRAINT "FK_3d6498c41f1e8ee09100bf99865" FOREIGN KEY ("shopId") REFERENCES public.shops(id) ON DELETE CASCADE;


--
-- Name: shop_roles FK_3e2acd49886a0080d912eedbcd1; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_roles
    ADD CONSTRAINT "FK_3e2acd49886a0080d912eedbcd1" FOREIGN KEY ("shopId") REFERENCES public.shops(id) ON DELETE CASCADE;


--
-- Name: shop_ratings FK_43465651b91a52136f728e51bc1; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_ratings
    ADD CONSTRAINT "FK_43465651b91a52136f728e51bc1" FOREIGN KEY ("buyerId") REFERENCES public.users(id) ON DELETE RESTRICT;


--
-- Name: chat_messages FK_45745953065384cc9c4264c2a3d; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chat_messages
    ADD CONSTRAINT "FK_45745953065384cc9c4264c2a3d" FOREIGN KEY ("conversationId") REFERENCES public.chat_conversations(id) ON DELETE CASCADE;


--
-- Name: wishlist_items FK_485ece8ab9b569d1c560144aa25; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wishlist_items
    ADD CONSTRAINT "FK_485ece8ab9b569d1c560144aa25" FOREIGN KEY ("productId") REFERENCES public.products(id) ON DELETE CASCADE;


--
-- Name: media FK_4974d31d47717ebefc8b613eb27; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.media
    ADD CONSTRAINT "FK_4974d31d47717ebefc8b613eb27" FOREIGN KEY ("uploadedById") REFERENCES public.users(id) ON DELETE RESTRICT;


--
-- Name: product_media FK_50e3945c6150d80b69b5f18515a; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product_media
    ADD CONSTRAINT "FK_50e3945c6150d80b69b5f18515a" FOREIGN KEY ("productId") REFERENCES public.products(id) ON DELETE CASCADE;


--
-- Name: shop_invitations FK_5105bc2fad4cd43c4f66a5a151f; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_invitations
    ADD CONSTRAINT "FK_5105bc2fad4cd43c4f66a5a151f" FOREIGN KEY ("userId") REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: products FK_51a281693ebef6fa8729de39381; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT "FK_51a281693ebef6fa8729de39381" FOREIGN KEY ("shopId") REFERENCES public.shops(id) ON DELETE RESTRICT;


--
-- Name: chat_conversations FK_67a234b48fd2ad125480a1ce343; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chat_conversations
    ADD CONSTRAINT "FK_67a234b48fd2ad125480a1ce343" FOREIGN KEY ("buyerId") REFERENCES public.users(id) ON DELETE RESTRICT;


--
-- Name: shops FK_693f57a0dce94971e21adf643dc; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shops
    ADD CONSTRAINT "FK_693f57a0dce94971e21adf643dc" FOREIGN KEY ("logoMediaId") REFERENCES public.media(id) ON DELETE RESTRICT;


--
-- Name: wallet_transactions FK_69454773f1e666a14c6a9539353; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT "FK_69454773f1e666a14c6a9539353" FOREIGN KEY ("userId") REFERENCES public.users(id) ON DELETE RESTRICT;


--
-- Name: shop_settlements FK_6a18a963cb1f1775606bbb67751; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_settlements
    ADD CONSTRAINT "FK_6a18a963cb1f1775606bbb67751" FOREIGN KEY ("creditId") REFERENCES public.shop_ledger_entries(id) ON DELETE RESTRICT;


--
-- Name: shop_members FK_6ab7bb73973776c4fd0ab675228; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_members
    ADD CONSTRAINT "FK_6ab7bb73973776c4fd0ab675228" FOREIGN KEY ("shopId") REFERENCES public.shops(id) ON DELETE CASCADE;


--
-- Name: shop_settlements FK_6d130f50e2ee093d9fd0f0b0bf2; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_settlements
    ADD CONSTRAINT "FK_6d130f50e2ee093d9fd0f0b0bf2" FOREIGN KEY ("orderId") REFERENCES public.orders(id) ON DELETE RESTRICT;


--
-- Name: dispute_issues FK_70d1306ee0461558de6ffc73466; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dispute_issues
    ADD CONSTRAINT "FK_70d1306ee0461558de6ffc73466" FOREIGN KEY ("caseId") REFERENCES public.dispute_cases(id) ON DELETE RESTRICT;


--
-- Name: cart_items FK_72679d98b31c737937b8932ebe6; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cart_items
    ADD CONSTRAINT "FK_72679d98b31c737937b8932ebe6" FOREIGN KEY ("productId") REFERENCES public.products(id) ON DELETE CASCADE;


--
-- Name: order_events FK_74f8a596c01980f8e99f503c27b; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_events
    ADD CONSTRAINT "FK_74f8a596c01980f8e99f503c27b" FOREIGN KEY ("orderId") REFERENCES public.orders(id) ON DELETE RESTRICT;


--
-- Name: user_addresses FK_781afdedafe920f331f6229cb62; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_addresses
    ADD CONSTRAINT "FK_781afdedafe920f331f6229cb62" FOREIGN KEY ("userId") REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: product_media FK_7ea222c9c8d181257ff60b5cb53; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product_media
    ADD CONSTRAINT "FK_7ea222c9c8d181257ff60b5cb53" FOREIGN KEY ("mediaId") REFERENCES public.media(id) ON DELETE RESTRICT;


--
-- Name: shop_kyc FK_83f7d490bd0e2e077133c7797a6; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_kyc
    ADD CONSTRAINT "FK_83f7d490bd0e2e077133c7797a6" FOREIGN KEY ("backMediaId") REFERENCES public.media(id) ON DELETE RESTRICT;


--
-- Name: cart_items FK_84e765378a5f03ad9900df3a9ba; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cart_items
    ADD CONSTRAINT "FK_84e765378a5f03ad9900df3a9ba" FOREIGN KEY ("userId") REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: moderations FK_8945a11e68591177ac534331b53; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.moderations
    ADD CONSTRAINT "FK_8945a11e68591177ac534331b53" FOREIGN KEY ("productId") REFERENCES public.products(id) ON DELETE CASCADE;


--
-- Name: shop_ledger_entries FK_8a20e5f53a0b83e1efbd62adaa2; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_ledger_entries
    ADD CONSTRAINT "FK_8a20e5f53a0b83e1efbd62adaa2" FOREIGN KEY ("orderId") REFERENCES public.orders(id) ON DELETE RESTRICT;


--
-- Name: shop_ratings FK_949d4af177d6463801c3647d11f; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_ratings
    ADD CONSTRAINT "FK_949d4af177d6463801c3647d11f" FOREIGN KEY ("shopId") REFERENCES public.shops(id) ON DELETE RESTRICT;


--
-- Name: dispute_messages FK_9510d35b74a20e7236e7fe64f4f; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dispute_messages
    ADD CONSTRAINT "FK_9510d35b74a20e7236e7fe64f4f" FOREIGN KEY ("issueId") REFERENCES public.dispute_issues(id) ON DELETE RESTRICT;


--
-- Name: shop_members FK_95987536a8f2c4710d16bded9d0; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_members
    ADD CONSTRAINT "FK_95987536a8f2c4710d16bded9d0" FOREIGN KEY ("userId") REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: shop_member_roles FK_969b29c4d2f396ba6b6ce136567; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_member_roles
    ADD CONSTRAINT "FK_969b29c4d2f396ba6b6ce136567" FOREIGN KEY ("roleId") REFERENCES public.shop_roles(id) ON DELETE CASCADE;


--
-- Name: chat_conversations FK_973ec1d7c2f403c958601add4a0; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chat_conversations
    ADD CONSTRAINT "FK_973ec1d7c2f403c958601add4a0" FOREIGN KEY ("shopId") REFERENCES public.shops(id) ON DELETE RESTRICT;


--
-- Name: shop_kyc FK_9bc5fb294a404f3ea7c45da814b; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_kyc
    ADD CONSTRAINT "FK_9bc5fb294a404f3ea7c45da814b" FOREIGN KEY ("applicantId") REFERENCES public.users(id) ON DELETE RESTRICT;


--
-- Name: wallet_transactions FK_a1f48073615059b64ef5e443a0d; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT "FK_a1f48073615059b64ef5e443a0d" FOREIGN KEY ("orderId") REFERENCES public.orders(id) ON DELETE RESTRICT;


--
-- Name: shop_kyc FK_a2dc7325becf656845133a7900e; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_kyc
    ADD CONSTRAINT "FK_a2dc7325becf656845133a7900e" FOREIGN KEY ("frontMediaId") REFERENCES public.media(id) ON DELETE RESTRICT;


--
-- Name: checkouts FK_a66ffa24db32d4fece13258e16c; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.checkouts
    ADD CONSTRAINT "FK_a66ffa24db32d4fece13258e16c" FOREIGN KEY ("buyerId") REFERENCES public.users(id) ON DELETE RESTRICT;


--
-- Name: shop_follows FK_a6a3c8810008bc20a86181aec5a; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_follows
    ADD CONSTRAINT "FK_a6a3c8810008bc20a86181aec5a" FOREIGN KEY ("userId") REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: shop_member_roles FK_b2ae375c31f5da99da3c173f7cc; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_member_roles
    ADD CONSTRAINT "FK_b2ae375c31f5da99da3c173f7cc" FOREIGN KEY ("memberId") REFERENCES public.shop_members(id) ON DELETE CASCADE;


--
-- Name: dispute_appeals FK_b37a6c5a0f0a3bd2b0c3e491783; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dispute_appeals
    ADD CONSTRAINT "FK_b37a6c5a0f0a3bd2b0c3e491783" FOREIGN KEY ("decisionId") REFERENCES public.dispute_decisions(id) ON DELETE RESTRICT;


--
-- Name: checkout_orders FK_b3f487ec5dc48917c4a76f3fe98; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.checkout_orders
    ADD CONSTRAINT "FK_b3f487ec5dc48917c4a76f3fe98" FOREIGN KEY ("checkoutId") REFERENCES public.checkouts(id) ON DELETE RESTRICT;


--
-- Name: shop_payouts FK_b5db15c9fdee820afa6bf2df856; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_payouts
    ADD CONSTRAINT "FK_b5db15c9fdee820afa6bf2df856" FOREIGN KEY ("transferEvidenceMediaId") REFERENCES public.media(id) ON DELETE RESTRICT;


--
-- Name: auth_tokens FK_c25fb956ebada4b256501585cca; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auth_tokens
    ADD CONSTRAINT "FK_c25fb956ebada4b256501585cca" FOREIGN KEY ("userId") REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: wallet_transactions FK_ca55b0a1bc9d45efad878c9d317; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT "FK_ca55b0a1bc9d45efad878c9d317" FOREIGN KEY ("checkoutId") REFERENCES public.checkouts(id) ON DELETE RESTRICT;


--
-- Name: cod_receipts FK_cod_receipts_evidence_media; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cod_receipts
    ADD CONSTRAINT "FK_cod_receipts_evidence_media" FOREIGN KEY ("evidenceMediaId") REFERENCES public.media(id) ON DELETE RESTRICT;


--
-- Name: cod_receipts FK_d1bdf5b5e90d545d596553e0a5f; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cod_receipts
    ADD CONSTRAINT "FK_d1bdf5b5e90d545d596553e0a5f" FOREIGN KEY ("orderId") REFERENCES public.orders(id) ON DELETE RESTRICT;


--
-- Name: orders FK_e5270ac00cdab0dbe06b77a44ce; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT "FK_e5270ac00cdab0dbe06b77a44ce" FOREIGN KEY ("walletDebitId") REFERENCES public.wallet_transactions(id) ON DELETE RESTRICT;


--
-- Name: dispute_returns FK_e574a4c42acbc4a21e3ecb86d21; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dispute_returns
    ADD CONSTRAINT "FK_e574a4c42acbc4a21e3ecb86d21" FOREIGN KEY ("decisionId") REFERENCES public.dispute_decisions(id) ON DELETE RESTRICT;


--
-- Name: shop_ledger_entries FK_ea91e340a2bd22f6908a3c29fb9; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_ledger_entries
    ADD CONSTRAINT "FK_ea91e340a2bd22f6908a3c29fb9" FOREIGN KEY ("shopId") REFERENCES public.shops(id) ON DELETE RESTRICT;


--
-- Name: checkout_orders FK_eb7de0a70e988950d2362081247; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.checkout_orders
    ADD CONSTRAINT "FK_eb7de0a70e988950d2362081247" FOREIGN KEY ("shopId") REFERENCES public.shops(id) ON DELETE RESTRICT;


--
-- Name: shop_kyc FK_ec66667fb0d1819b168f8598b97; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_kyc
    ADD CONSTRAINT "FK_ec66667fb0d1819b168f8598b97" FOREIGN KEY ("shopId") REFERENCES public.shops(id) ON DELETE RESTRICT;


--
-- Name: dispute_cases FK_f3f2d6a1c2418b22d0dca023601; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dispute_cases
    ADD CONSTRAINT "FK_f3f2d6a1c2418b22d0dca023601" FOREIGN KEY ("orderId") REFERENCES public.orders(id) ON DELETE RESTRICT;


--
-- Name: shop_role_permissions FK_f486dd5797ba9e263afc2892597; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_role_permissions
    ADD CONSTRAINT "FK_f486dd5797ba9e263afc2892597" FOREIGN KEY ("roleId") REFERENCES public.shop_roles(id) ON DELETE CASCADE;


--
-- Name: coin_transactions FK_f90112477ee68a32d3fdf04e073; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coin_transactions
    ADD CONSTRAINT "FK_f90112477ee68a32d3fdf04e073" FOREIGN KEY ("orderId") REFERENCES public.orders(id) ON DELETE RESTRICT;


--
-- Name: payment_attempts FK_fbfc5a83a91442345ba9928f91f; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_attempts
    ADD CONSTRAINT "FK_fbfc5a83a91442345ba9928f91f" FOREIGN KEY ("checkoutId") REFERENCES public.checkouts(id) ON DELETE RESTRICT;


--
-- Name: chat_messages FK_fc6b58e41e9a871dacbe9077def; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chat_messages
    ADD CONSTRAINT "FK_fc6b58e41e9a871dacbe9077def" FOREIGN KEY ("senderId") REFERENCES public.users(id) ON DELETE RESTRICT;


--
-- Name: products FK_ff56834e735fa78a15d0cf21926; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT "FK_ff56834e735fa78a15d0cf21926" FOREIGN KEY ("categoryId") REFERENCES public.categories(id) ON DELETE RESTRICT;


--
-- PostgreSQL database dump complete
--

\unrestrict WIpkcckryPZTA4tpBQLqZf981yDzcNMjYtOSCZ2NRPYbQzjWt5BpuvXe30gQo9J

