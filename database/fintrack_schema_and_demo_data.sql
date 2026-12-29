--
-- PostgreSQL database dump
--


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

ALTER TABLE IF EXISTS ONLY public.transactions DROP CONSTRAINT IF EXISTS transactions_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.transactions DROP CONSTRAINT IF EXISTS transactions_recurring_id_fkey;
ALTER TABLE IF EXISTS ONLY public.transactions DROP CONSTRAINT IF EXISTS transactions_category_id_fkey;
ALTER TABLE IF EXISTS ONLY public.savings_goals DROP CONSTRAINT IF EXISTS savings_goals_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.savings_contributions DROP CONSTRAINT IF EXISTS savings_contributions_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.savings_contributions DROP CONSTRAINT IF EXISTS savings_contributions_goal_id_fkey;
ALTER TABLE IF EXISTS ONLY public.recurring_transactions DROP CONSTRAINT IF EXISTS recurring_transactions_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.recurring_transactions DROP CONSTRAINT IF EXISTS recurring_transactions_category_id_fkey;
ALTER TABLE IF EXISTS ONLY public.categories DROP CONSTRAINT IF EXISTS categories_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.budgets DROP CONSTRAINT IF EXISTS budgets_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.budgets DROP CONSTRAINT IF EXISTS budgets_category_id_fkey;
ALTER TABLE IF EXISTS ONLY fintrack.transactions DROP CONSTRAINT IF EXISTS transactions_user_id_fkey;
ALTER TABLE IF EXISTS ONLY fintrack.transactions DROP CONSTRAINT IF EXISTS transactions_recurring_id_fkey;
ALTER TABLE IF EXISTS ONLY fintrack.transactions DROP CONSTRAINT IF EXISTS transactions_category_id_fkey;
ALTER TABLE IF EXISTS ONLY fintrack.savings_goals DROP CONSTRAINT IF EXISTS savings_goals_user_id_fkey;
ALTER TABLE IF EXISTS ONLY fintrack.savings_contributions DROP CONSTRAINT IF EXISTS savings_contributions_user_id_fkey;
ALTER TABLE IF EXISTS ONLY fintrack.savings_contributions DROP CONSTRAINT IF EXISTS savings_contributions_goal_id_fkey;
ALTER TABLE IF EXISTS ONLY fintrack.recurring_transactions DROP CONSTRAINT IF EXISTS recurring_transactions_user_id_fkey;
ALTER TABLE IF EXISTS ONLY fintrack.recurring_transactions DROP CONSTRAINT IF EXISTS recurring_transactions_category_id_fkey;
ALTER TABLE IF EXISTS ONLY fintrack.categories DROP CONSTRAINT IF EXISTS categories_user_id_fkey;
ALTER TABLE IF EXISTS ONLY fintrack.budgets DROP CONSTRAINT IF EXISTS budgets_user_id_fkey;
ALTER TABLE IF EXISTS ONLY fintrack.budgets DROP CONSTRAINT IF EXISTS budgets_category_id_fkey;
DROP INDEX IF EXISTS public.idx_transactions_user_type_date;
DROP INDEX IF EXISTS public.idx_transactions_user_date;
DROP INDEX IF EXISTS public.idx_transactions_category;
DROP INDEX IF EXISTS public.idx_savings_goals_user;
DROP INDEX IF EXISTS public.idx_savings_contrib_user;
DROP INDEX IF EXISTS public.idx_savings_contrib_goal;
DROP INDEX IF EXISTS public.idx_recurring_user;
DROP INDEX IF EXISTS public.idx_recurring_due;
DROP INDEX IF EXISTS public.idx_categories_user_type;
DROP INDEX IF EXISTS public.idx_budgets_user_period;
DROP INDEX IF EXISTS fintrack.idx_transactions_user_type_date;
DROP INDEX IF EXISTS fintrack.idx_transactions_user_date;
DROP INDEX IF EXISTS fintrack.idx_transactions_category;
DROP INDEX IF EXISTS fintrack.idx_savings_goals_user;
DROP INDEX IF EXISTS fintrack.idx_savings_contrib_user;
DROP INDEX IF EXISTS fintrack.idx_savings_contrib_goal;
DROP INDEX IF EXISTS fintrack.idx_recurring_user;
DROP INDEX IF EXISTS fintrack.idx_recurring_due;
DROP INDEX IF EXISTS fintrack.idx_categories_user_type;
DROP INDEX IF EXISTS fintrack.idx_budgets_user_period;
DROP INDEX IF EXISTS fintrack.flyway_schema_history_s_idx;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_pkey;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS uq_users_email;
ALTER TABLE IF EXISTS ONLY public.transactions DROP CONSTRAINT IF EXISTS uq_transactions_recurring_occurrence;
ALTER TABLE IF EXISTS ONLY public.categories DROP CONSTRAINT IF EXISTS uq_categories_user_name_type;
ALTER TABLE IF EXISTS ONLY public.budgets DROP CONSTRAINT IF EXISTS uq_budgets_user_cat_period;
ALTER TABLE IF EXISTS ONLY public.transactions DROP CONSTRAINT IF EXISTS transactions_pkey;
ALTER TABLE IF EXISTS ONLY public.savings_goals DROP CONSTRAINT IF EXISTS savings_goals_pkey;
ALTER TABLE IF EXISTS ONLY public.savings_contributions DROP CONSTRAINT IF EXISTS savings_contributions_pkey;
ALTER TABLE IF EXISTS ONLY public.recurring_transactions DROP CONSTRAINT IF EXISTS recurring_transactions_pkey;
ALTER TABLE IF EXISTS ONLY public.categories DROP CONSTRAINT IF EXISTS categories_pkey;
ALTER TABLE IF EXISTS ONLY public.budgets DROP CONSTRAINT IF EXISTS budgets_pkey;
ALTER TABLE IF EXISTS ONLY fintrack.users DROP CONSTRAINT IF EXISTS users_pkey;
ALTER TABLE IF EXISTS ONLY fintrack.users DROP CONSTRAINT IF EXISTS uq_users_email;
ALTER TABLE IF EXISTS ONLY fintrack.transactions DROP CONSTRAINT IF EXISTS uq_transactions_recurring_occurrence;
ALTER TABLE IF EXISTS ONLY fintrack.categories DROP CONSTRAINT IF EXISTS uq_categories_user_name_type;
ALTER TABLE IF EXISTS ONLY fintrack.budgets DROP CONSTRAINT IF EXISTS uq_budgets_user_cat_period;
ALTER TABLE IF EXISTS ONLY fintrack.transactions DROP CONSTRAINT IF EXISTS transactions_pkey;
ALTER TABLE IF EXISTS ONLY fintrack.savings_goals DROP CONSTRAINT IF EXISTS savings_goals_pkey;
ALTER TABLE IF EXISTS ONLY fintrack.savings_contributions DROP CONSTRAINT IF EXISTS savings_contributions_pkey;
ALTER TABLE IF EXISTS ONLY fintrack.recurring_transactions DROP CONSTRAINT IF EXISTS recurring_transactions_pkey;
ALTER TABLE IF EXISTS ONLY fintrack.flyway_schema_history DROP CONSTRAINT IF EXISTS flyway_schema_history_pk;
ALTER TABLE IF EXISTS ONLY fintrack.categories DROP CONSTRAINT IF EXISTS categories_pkey;
ALTER TABLE IF EXISTS ONLY fintrack.budgets DROP CONSTRAINT IF EXISTS budgets_pkey;
DROP TABLE IF EXISTS public.users;
DROP TABLE IF EXISTS public.transactions;
DROP TABLE IF EXISTS public.savings_goals;
DROP TABLE IF EXISTS public.savings_contributions;
DROP TABLE IF EXISTS public.recurring_transactions;
DROP TABLE IF EXISTS public.categories;
DROP TABLE IF EXISTS public.budgets;
DROP TABLE IF EXISTS fintrack.users;
DROP TABLE IF EXISTS fintrack.transactions;
DROP TABLE IF EXISTS fintrack.savings_goals;
DROP TABLE IF EXISTS fintrack.savings_contributions;
DROP TABLE IF EXISTS fintrack.recurring_transactions;
DROP TABLE IF EXISTS fintrack.flyway_schema_history;
DROP TABLE IF EXISTS fintrack.categories;
DROP TABLE IF EXISTS fintrack.budgets;
DROP EXTENSION IF EXISTS pgcrypto;
DROP SCHEMA IF EXISTS fintrack;
--
-- Name: fintrack; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA fintrack;


--
-- Name: pgcrypto; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA public;


--
-- Name: EXTENSION pgcrypto; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION pgcrypto IS 'cryptographic functions';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: budgets; Type: TABLE; Schema: fintrack; Owner: -
--

CREATE TABLE fintrack.budgets (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    category_id uuid NOT NULL,
    budget_month integer NOT NULL,
    budget_year integer NOT NULL,
    limit_amount numeric(14,2) NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT budgets_budget_month_check CHECK (((budget_month >= 1) AND (budget_month <= 12))),
    CONSTRAINT budgets_budget_year_check CHECK (((budget_year >= 2000) AND (budget_year <= 2100))),
    CONSTRAINT budgets_limit_amount_check CHECK ((limit_amount > (0)::numeric))
);


--
-- Name: categories; Type: TABLE; Schema: fintrack; Owner: -
--

CREATE TABLE fintrack.categories (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    name character varying(80) NOT NULL,
    type character varying(16) NOT NULL,
    icon character varying(40) DEFAULT 'tag'::character varying NOT NULL,
    color character varying(20) DEFAULT '#10B981'::character varying NOT NULL,
    is_default boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT categories_type_check CHECK (((type)::text = ANY ((ARRAY['INCOME'::character varying, 'EXPENSE'::character varying])::text[])))
);


--
-- Name: flyway_schema_history; Type: TABLE; Schema: fintrack; Owner: -
--

CREATE TABLE fintrack.flyway_schema_history (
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


--
-- Name: recurring_transactions; Type: TABLE; Schema: fintrack; Owner: -
--

CREATE TABLE fintrack.recurring_transactions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    category_id uuid NOT NULL,
    title character varying(150) NOT NULL,
    type character varying(16) NOT NULL,
    amount numeric(14,2) NOT NULL,
    payment_method character varying(24) DEFAULT 'BANK_TRANSFER'::character varying NOT NULL,
    frequency character varying(16) NOT NULL,
    start_date date NOT NULL,
    next_run_date date NOT NULL,
    end_date date,
    last_generated_date date,
    notes text,
    active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_recurring_end_date CHECK (((end_date IS NULL) OR (end_date >= start_date))),
    CONSTRAINT recurring_transactions_amount_check CHECK ((amount > (0)::numeric)),
    CONSTRAINT recurring_transactions_frequency_check CHECK (((frequency)::text = ANY ((ARRAY['DAILY'::character varying, 'WEEKLY'::character varying, 'MONTHLY'::character varying, 'YEARLY'::character varying])::text[]))),
    CONSTRAINT recurring_transactions_payment_method_check CHECK (((payment_method)::text = ANY ((ARRAY['CASH'::character varying, 'CARD'::character varying, 'BANK_TRANSFER'::character varying, 'UPI'::character varying, 'WALLET'::character varying, 'OTHER'::character varying])::text[]))),
    CONSTRAINT recurring_transactions_type_check CHECK (((type)::text = ANY ((ARRAY['INCOME'::character varying, 'EXPENSE'::character varying])::text[])))
);


--
-- Name: savings_contributions; Type: TABLE; Schema: fintrack; Owner: -
--

CREATE TABLE fintrack.savings_contributions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    goal_id uuid NOT NULL,
    user_id uuid NOT NULL,
    amount numeric(14,2) NOT NULL,
    contribution_date date NOT NULL,
    note character varying(240),
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT savings_contributions_amount_check CHECK ((amount > (0)::numeric))
);


--
-- Name: savings_goals; Type: TABLE; Schema: fintrack; Owner: -
--

CREATE TABLE fintrack.savings_goals (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    title character varying(120) NOT NULL,
    description text,
    target_amount numeric(14,2) NOT NULL,
    current_amount numeric(14,2) DEFAULT 0.00 NOT NULL,
    deadline date,
    icon character varying(40) DEFAULT 'target'::character varying NOT NULL,
    color character varying(20) DEFAULT '#10B981'::character varying NOT NULL,
    allow_over_contribution boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT savings_goals_current_amount_check CHECK ((current_amount >= (0)::numeric)),
    CONSTRAINT savings_goals_target_amount_check CHECK ((target_amount > (0)::numeric))
);


--
-- Name: transactions; Type: TABLE; Schema: fintrack; Owner: -
--

CREATE TABLE fintrack.transactions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    category_id uuid NOT NULL,
    recurring_id uuid,
    recurring_occurrence_date date,
    type character varying(16) NOT NULL,
    amount numeric(14,2) NOT NULL,
    transaction_date date NOT NULL,
    payment_method character varying(24) DEFAULT 'CARD'::character varying NOT NULL,
    description character varying(200) NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT transactions_amount_check CHECK ((amount > (0)::numeric)),
    CONSTRAINT transactions_payment_method_check CHECK (((payment_method)::text = ANY ((ARRAY['CASH'::character varying, 'CARD'::character varying, 'BANK_TRANSFER'::character varying, 'UPI'::character varying, 'WALLET'::character varying, 'OTHER'::character varying])::text[]))),
    CONSTRAINT transactions_type_check CHECK (((type)::text = ANY ((ARRAY['INCOME'::character varying, 'EXPENSE'::character varying])::text[])))
);


--
-- Name: users; Type: TABLE; Schema: fintrack; Owner: -
--

CREATE TABLE fintrack.users (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    full_name character varying(120) NOT NULL,
    email character varying(180) NOT NULL,
    password_hash character varying(255) NOT NULL,
    role character varying(20) DEFAULT 'USER'::character varying NOT NULL,
    currency character varying(10) DEFAULT 'USD'::character varying NOT NULL,
    monthly_income_target numeric(14,2) DEFAULT 0.00 NOT NULL,
    theme_preference character varying(16) DEFAULT 'system'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_users_role CHECK (((role)::text = ANY ((ARRAY['USER'::character varying, 'ADMIN'::character varying])::text[]))),
    CONSTRAINT users_monthly_income_target_check CHECK ((monthly_income_target >= (0)::numeric)),
    CONSTRAINT users_theme_preference_check CHECK (((theme_preference)::text = ANY ((ARRAY['system'::character varying, 'light'::character varying, 'dark'::character varying])::text[])))
);


--
-- Name: budgets; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.budgets (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    category_id uuid NOT NULL,
    budget_month integer NOT NULL,
    budget_year integer NOT NULL,
    limit_amount numeric(14,2) NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT budgets_budget_month_check CHECK (((budget_month >= 1) AND (budget_month <= 12))),
    CONSTRAINT budgets_budget_year_check CHECK (((budget_year >= 2000) AND (budget_year <= 2100))),
    CONSTRAINT budgets_limit_amount_check CHECK ((limit_amount > (0)::numeric))
);


--
-- Name: categories; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.categories (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    name character varying(80) NOT NULL,
    type character varying(16) NOT NULL,
    icon character varying(40) DEFAULT 'tag'::character varying NOT NULL,
    color character varying(20) DEFAULT '#10B981'::character varying NOT NULL,
    is_default boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT categories_type_check CHECK (((type)::text = ANY ((ARRAY['INCOME'::character varying, 'EXPENSE'::character varying])::text[])))
);


--
-- Name: recurring_transactions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.recurring_transactions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    category_id uuid NOT NULL,
    title character varying(150) NOT NULL,
    type character varying(16) NOT NULL,
    amount numeric(14,2) NOT NULL,
    payment_method character varying(24) DEFAULT 'BANK_TRANSFER'::character varying NOT NULL,
    frequency character varying(16) NOT NULL,
    start_date date NOT NULL,
    next_run_date date NOT NULL,
    end_date date,
    last_generated_date date,
    notes text,
    active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_recurring_end_date CHECK (((end_date IS NULL) OR (end_date >= start_date))),
    CONSTRAINT recurring_transactions_amount_check CHECK ((amount > (0)::numeric)),
    CONSTRAINT recurring_transactions_frequency_check CHECK (((frequency)::text = ANY ((ARRAY['DAILY'::character varying, 'WEEKLY'::character varying, 'MONTHLY'::character varying, 'YEARLY'::character varying])::text[]))),
    CONSTRAINT recurring_transactions_payment_method_check CHECK (((payment_method)::text = ANY ((ARRAY['CASH'::character varying, 'CARD'::character varying, 'BANK_TRANSFER'::character varying, 'UPI'::character varying, 'WALLET'::character varying, 'OTHER'::character varying])::text[]))),
    CONSTRAINT recurring_transactions_type_check CHECK (((type)::text = ANY ((ARRAY['INCOME'::character varying, 'EXPENSE'::character varying])::text[])))
);


--
-- Name: savings_contributions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.savings_contributions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    goal_id uuid NOT NULL,
    user_id uuid NOT NULL,
    amount numeric(14,2) NOT NULL,
    contribution_date date NOT NULL,
    note character varying(240),
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT savings_contributions_amount_check CHECK ((amount > (0)::numeric))
);


--
-- Name: savings_goals; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.savings_goals (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    title character varying(120) NOT NULL,
    description text,
    target_amount numeric(14,2) NOT NULL,
    current_amount numeric(14,2) DEFAULT 0.00 NOT NULL,
    deadline date,
    icon character varying(40) DEFAULT 'target'::character varying NOT NULL,
    color character varying(20) DEFAULT '#10B981'::character varying NOT NULL,
    allow_over_contribution boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT savings_goals_current_amount_check CHECK ((current_amount >= (0)::numeric)),
    CONSTRAINT savings_goals_target_amount_check CHECK ((target_amount > (0)::numeric))
);


--
-- Name: transactions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.transactions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    category_id uuid NOT NULL,
    recurring_id uuid,
    recurring_occurrence_date date,
    type character varying(16) NOT NULL,
    amount numeric(14,2) NOT NULL,
    transaction_date date NOT NULL,
    payment_method character varying(24) DEFAULT 'CARD'::character varying NOT NULL,
    description character varying(200) NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT transactions_amount_check CHECK ((amount > (0)::numeric)),
    CONSTRAINT transactions_payment_method_check CHECK (((payment_method)::text = ANY ((ARRAY['CASH'::character varying, 'CARD'::character varying, 'BANK_TRANSFER'::character varying, 'UPI'::character varying, 'WALLET'::character varying, 'OTHER'::character varying])::text[]))),
    CONSTRAINT transactions_type_check CHECK (((type)::text = ANY ((ARRAY['INCOME'::character varying, 'EXPENSE'::character varying])::text[])))
);


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    full_name character varying(120) NOT NULL,
    email character varying(180) NOT NULL,
    password_hash character varying(255) NOT NULL,
    role character varying(20) DEFAULT 'USER'::character varying NOT NULL,
    currency character varying(10) DEFAULT 'USD'::character varying NOT NULL,
    monthly_income_target numeric(14,2) DEFAULT 0.00 NOT NULL,
    theme_preference character varying(16) DEFAULT 'system'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_users_role CHECK (((role)::text = ANY ((ARRAY['USER'::character varying, 'ADMIN'::character varying])::text[]))),
    CONSTRAINT users_monthly_income_target_check CHECK ((monthly_income_target >= (0)::numeric)),
    CONSTRAINT users_theme_preference_check CHECK (((theme_preference)::text = ANY ((ARRAY['system'::character varying, 'light'::character varying, 'dark'::character varying])::text[])))
);


--
-- Data for Name: budgets; Type: TABLE DATA; Schema: fintrack; Owner: -
--

COPY fintrack.budgets (id, user_id, category_id, budget_month, budget_year, limit_amount, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: categories; Type: TABLE DATA; Schema: fintrack; Owner: -
--

COPY fintrack.categories (id, user_id, name, type, icon, color, is_default, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: flyway_schema_history; Type: TABLE DATA; Schema: fintrack; Owner: -
--

COPY fintrack.flyway_schema_history (installed_rank, version, description, type, script, checksum, installed_by, installed_on, execution_time, success) FROM stdin;
0	\N	<< Flyway Schema Creation >>	SCHEMA	"fintrack"	\N	fintrack_user	2026-12-29 11:00:13.488543	0	t
1	1	init schema	SQL	V1__init_schema.sql	935828489	fintrack_user	2026-12-29 11:00:13.525465	291	t
\.


--
-- Data for Name: recurring_transactions; Type: TABLE DATA; Schema: fintrack; Owner: -
--

COPY fintrack.recurring_transactions (id, user_id, category_id, title, type, amount, payment_method, frequency, start_date, next_run_date, end_date, last_generated_date, notes, active, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: savings_contributions; Type: TABLE DATA; Schema: fintrack; Owner: -
--

COPY fintrack.savings_contributions (id, goal_id, user_id, amount, contribution_date, note, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: savings_goals; Type: TABLE DATA; Schema: fintrack; Owner: -
--

COPY fintrack.savings_goals (id, user_id, title, description, target_amount, current_amount, deadline, icon, color, allow_over_contribution, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: transactions; Type: TABLE DATA; Schema: fintrack; Owner: -
--

COPY fintrack.transactions (id, user_id, category_id, recurring_id, recurring_occurrence_date, type, amount, transaction_date, payment_method, description, notes, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: fintrack; Owner: -
--

COPY fintrack.users (id, full_name, email, password_hash, role, currency, monthly_income_target, theme_preference, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: budgets; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.budgets (id, user_id, category_id, budget_month, budget_year, limit_amount, created_at, updated_at) FROM stdin;
d936a520-d258-4003-b813-19af7b99fdac	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	3ba0b070-df68-4802-8b26-2d2eae56e0f6	12	2026	24000.00	2026-12-29 10:38:17.378537+00	2026-12-29 10:38:17.378537+00
5a3251ef-aa1a-43e1-aad1-f0b8e05dcce7	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	8a464bcb-4c26-4254-a148-26b1bc372580	12	2026	8500.00	2026-12-29 10:38:17.470137+00	2026-12-29 10:38:17.470137+00
9d7ec65c-3dce-4304-bd6d-60f3d040a68b	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	27572cf5-0b62-4bde-bcb6-c42a8400fc90	12	2026	6500.00	2026-12-29 10:38:17.483734+00	2026-12-29 10:38:17.483734+00
72ccb215-3060-48b0-bd10-bc88c154646d	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	68cb7278-9a78-4988-8856-7a07151b7bc1	12	2026	4000.00	2026-12-29 10:38:17.500747+00	2026-12-29 10:38:17.500747+00
6b80eaf0-0519-43ab-b7f5-a0cb0732cf00	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	1b9f7a06-ef32-4216-bd3e-08751326781b	12	2026	4500.00	2026-12-29 10:38:17.511791+00	2026-12-29 10:38:17.511791+00
b09a3746-9922-46be-ae60-85ce4edaf976	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	345337f0-6d9f-43fa-9e8d-1fd1bf6fbbaa	12	2026	6000.00	2026-12-29 10:38:17.520896+00	2026-12-29 10:38:17.520896+00
\.


--
-- Data for Name: categories; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.categories (id, user_id, name, type, icon, color, is_default, created_at, updated_at) FROM stdin;
7ea42530-8822-4207-84d1-f84c17a33ac8	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	Salary	INCOME	briefcase	#10B981	t	2026-12-29 10:38:16.568192+00	2026-12-29 10:38:16.568192+00
f9ce799a-382a-4e80-8a3c-732ba1ea6042	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	Freelance	INCOME	laptop	#22D3EE	t	2026-12-29 10:38:16.579804+00	2026-12-29 10:38:16.579804+00
24496c2d-9684-4a4a-baaf-a250fbf626f9	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	Investments	INCOME	trending-up	#34D399	t	2026-12-29 10:38:16.587226+00	2026-12-29 10:38:16.587226+00
a5d54aa8-42e0-44b4-a54e-7ff65d6cf117	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	Bonus & Gifts	INCOME	gift	#A78BFA	t	2026-12-29 10:38:16.592959+00	2026-12-29 10:38:16.592959+00
077ebd29-e0cc-4527-9187-a0fe85a557dd	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	Other Income	INCOME	wallet	#6EE7B7	t	2026-12-29 10:38:16.598804+00	2026-12-29 10:38:16.598804+00
3ba0b070-df68-4802-8b26-2d2eae56e0f6	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	Housing & Rent	EXPENSE	home	#3B82F6	t	2026-12-29 10:38:16.604983+00	2026-12-29 10:38:16.604983+00
27572cf5-0b62-4bde-bcb6-c42a8400fc90	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	Food & Dining	EXPENSE	utensils	#F59E0B	t	2026-12-29 10:38:16.613805+00	2026-12-29 10:38:16.613805+00
8a464bcb-4c26-4254-a148-26b1bc372580	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	Groceries	EXPENSE	shopping-basket	#84CC16	t	2026-12-29 10:38:16.619575+00	2026-12-29 10:38:16.619575+00
68cb7278-9a78-4988-8856-7a07151b7bc1	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	Transportation	EXPENSE	car	#06B6D4	t	2026-12-29 10:38:16.62499+00	2026-12-29 10:38:16.62499+00
1b9f7a06-ef32-4216-bd3e-08751326781b	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	Utilities & Bills	EXPENSE	zap	#EAB308	t	2026-12-29 10:38:16.630873+00	2026-12-29 10:38:16.630873+00
345337f0-6d9f-43fa-9e8d-1fd1bf6fbbaa	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	Shopping	EXPENSE	shopping-bag	#EC4899	t	2026-12-29 10:38:16.638411+00	2026-12-29 10:38:16.638411+00
c94838c1-7480-471c-9667-d41fbfeec75d	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	Healthcare	EXPENSE	heart-pulse	#EF4444	t	2026-12-29 10:38:16.645331+00	2026-12-29 10:38:16.645331+00
15095335-02d8-4340-ae21-6116acb2d7fa	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	Entertainment	EXPENSE	film	#8B5CF6	t	2026-12-29 10:38:16.653824+00	2026-12-29 10:38:16.653824+00
65301a98-9797-47fc-b4e6-5fb4fd81bde3	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	Subscriptions	EXPENSE	repeat	#14B8A6	t	2026-12-29 10:38:16.6598+00	2026-12-29 10:38:16.6598+00
95013e90-7f4b-4d37-80bb-6e80c257b7b7	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	Education	EXPENSE	graduation-cap	#6366F1	t	2026-12-29 10:38:16.666975+00	2026-12-29 10:38:16.666975+00
877a7fbb-db00-47ce-8dc3-fa1d4a31cec7	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	Travel	EXPENSE	plane	#0EA5E9	t	2026-12-29 10:38:16.6734+00	2026-12-29 10:38:16.6734+00
dc58472a-4956-4adc-9bca-bfdfe8a8bb6c	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	Other Expense	EXPENSE	tag	#64748B	t	2026-12-29 10:38:16.680024+00	2026-12-29 10:38:16.680024+00
\.


--
-- Data for Name: recurring_transactions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.recurring_transactions (id, user_id, category_id, title, type, amount, payment_method, frequency, start_date, next_run_date, end_date, last_generated_date, notes, active, created_at, updated_at) FROM stdin;
ad7c888e-f5ff-4f04-b105-7c78b9a483ba	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	3ba0b070-df68-4802-8b26-2d2eae56e0f6	Apartment Rent	EXPENSE	22000.00	BANK_TRANSFER	MONTHLY	2027-01-03	2027-01-03	\N	\N	\N	t	2026-12-29 10:38:17.55003+00	2026-12-29 10:38:17.55003+00
48eaff6d-4455-431a-9bc3-96c8dcb52b13	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	7ea42530-8822-4207-84d1-f84c17a33ac8	Monthly Salary	INCOME	85000.00	BANK_TRANSFER	MONTHLY	2027-01-01	2027-01-01	\N	\N	\N	t	2026-12-29 10:38:17.563211+00	2026-12-29 10:38:17.563211+00
17139766-7246-4f9e-95fd-31aa3529ad53	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	65301a98-9797-47fc-b4e6-5fb4fd81bde3	Streaming & Cloud Suite	EXPENSE	1499.00	CARD	MONTHLY	2027-01-18	2027-01-18	\N	\N	\N	t	2026-12-29 10:38:17.568403+00	2026-12-29 10:38:17.568403+00
\.


--
-- Data for Name: savings_contributions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.savings_contributions (id, goal_id, user_id, amount, contribution_date, note, created_at, updated_at) FROM stdin;
12464f51-f1be-4d3d-9dcd-0b142f39a887	24e26dfd-7c1a-4424-a30d-0c53f38df49d	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	185000.00	2026-12-22	Opening balance deposit	2026-12-29 10:38:17.531343+00	2026-12-29 10:38:17.531343+00
02ba4259-5856-4917-b047-5a9442681282	62b453d6-2e5d-4596-9559-ae5b5cf303ae	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	112000.00	2026-12-22	Opening balance deposit	2026-12-29 10:38:17.537314+00	2026-12-29 10:38:17.537314+00
e8a63581-28da-40ca-a46c-c3824135f59a	505cde18-51c4-47f3-bbf3-cacbb94b7cfb	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	64000.00	2026-12-22	Opening balance deposit	2026-12-29 10:38:17.538722+00	2026-12-29 10:38:17.538722+00
\.


--
-- Data for Name: savings_goals; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.savings_goals (id, user_id, title, description, target_amount, current_amount, deadline, icon, color, allow_over_contribution, created_at, updated_at) FROM stdin;
24e26dfd-7c1a-4424-a30d-0c53f38df49d	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	Emergency Fund Vault	6 months of essential living expenses	300000.00	185000.00	2027-08-31	shield-check	#10B981	f	2026-12-29 10:38:17.523801+00	2026-12-29 10:38:17.523801+00
62b453d6-2e5d-4596-9559-ae5b5cf303ae	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	MacBook Pro Upgrade	Workstation laptop for development	180000.00	112000.00	2027-05-31	laptop	#22D3EE	f	2026-12-29 10:38:17.536021+00	2026-12-29 10:38:17.536021+00
505cde18-51c4-47f3-bbf3-cacbb94b7cfb	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	Japan Autumn Trip	Flights, rail pass and hotels	220000.00	64000.00	2027-11-30	plane	#8B5CF6	f	2026-12-29 10:38:17.538027+00	2026-12-29 10:38:17.538027+00
\.


--
-- Data for Name: transactions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.transactions (id, user_id, category_id, recurring_id, recurring_occurrence_date, type, amount, transaction_date, payment_method, description, notes, created_at, updated_at) FROM stdin;
88d6fe38-fe57-4247-9d2f-699cb88d775e	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	7ea42530-8822-4207-84d1-f84c17a33ac8	\N	\N	INCOME	85000.00	2026-07-01	BANK_TRANSFER	Monthly Salary	\N	2026-12-29 10:38:17.039078+00	2026-12-29 10:38:17.039078+00
e14f7382-3d60-46f2-b70e-15021b114980	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	3ba0b070-df68-4802-8b26-2d2eae56e0f6	\N	\N	EXPENSE	22000.00	2026-07-03	BANK_TRANSFER	Apartment Monthly Rent	\N	2026-12-29 10:38:17.048781+00	2026-12-29 10:38:17.048781+00
70284e80-6bd4-484e-9b27-298570eb0088	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	8a464bcb-4c26-4254-a148-26b1bc372580	\N	\N	EXPENSE	7550.00	2026-07-07	UPI	Fresh Market & Pantry	\N	2026-12-29 10:38:17.058208+00	2026-12-29 10:38:17.058208+00
ab2bd0a1-858e-4d6a-b097-2b8a84afbaf9	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	1b9f7a06-ef32-4216-bd3e-08751326781b	\N	\N	EXPENSE	4300.00	2026-07-09	UPI	Electricity & Fiber Internet	\N	2026-12-29 10:38:17.066772+00	2026-12-29 10:38:17.066772+00
93e0b32b-b20e-46cc-a187-10c383fd9c6b	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	27572cf5-0b62-4bde-bcb6-c42a8400fc90	\N	\N	EXPENSE	4200.00	2026-07-12	CARD	Weekend Restaurants & Cafe	\N	2026-12-29 10:38:17.072571+00	2026-12-29 10:38:17.072571+00
47d2365a-3780-41cb-b7b1-32a580efbcd7	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	68cb7278-9a78-4988-8856-7a07151b7bc1	\N	\N	EXPENSE	3350.00	2026-07-15	UPI	Metro Pass & Fuel	\N	2026-12-29 10:38:17.078664+00	2026-12-29 10:38:17.078664+00
a313cf15-4b12-42da-ad05-b80949fc5b36	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	65301a98-9797-47fc-b4e6-5fb4fd81bde3	\N	\N	EXPENSE	1499.00	2026-07-18	CARD	Cloud, Music & Streaming	\N	2026-12-29 10:38:17.084177+00	2026-12-29 10:38:17.084177+00
ef7d9e44-b283-405b-b8ef-2aedba140b4a	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	7ea42530-8822-4207-84d1-f84c17a33ac8	\N	\N	INCOME	85000.00	2026-08-01	BANK_TRANSFER	Monthly Salary	\N	2026-12-29 10:38:17.091778+00	2026-12-29 10:38:17.091778+00
d7bd6ea8-e4ae-4819-9672-3854b4a3e5dc	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	f9ce799a-382a-4e80-8a3c-732ba1ea6042	\N	\N	INCOME	18500.00	2026-08-14	BANK_TRANSFER	UI/UX Consulting Project	\N	2026-12-29 10:38:17.100806+00	2026-12-29 10:38:17.100806+00
ac9a8aff-25be-41ec-be6e-3b457969a768	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	24496c2d-9684-4a4a-baaf-a250fbf626f9	\N	\N	INCOME	6200.00	2026-08-20	BANK_TRANSFER	Mutual Fund Dividend	\N	2026-12-29 10:38:17.109869+00	2026-12-29 10:38:17.109869+00
a39f23b1-8d01-4e56-936d-4797c83c48d9	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	3ba0b070-df68-4802-8b26-2d2eae56e0f6	\N	\N	EXPENSE	22000.00	2026-08-03	BANK_TRANSFER	Apartment Monthly Rent	\N	2026-12-29 10:38:17.114403+00	2026-12-29 10:38:17.114403+00
38653f22-fb02-440e-b635-8ead4c058ca2	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	8a464bcb-4c26-4254-a148-26b1bc372580	\N	\N	EXPENSE	7200.00	2026-08-07	UPI	Fresh Market & Pantry	\N	2026-12-29 10:38:17.120531+00	2026-12-29 10:38:17.120531+00
5fb9d167-fdd7-45a5-a7b4-44a64f011a73	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	1b9f7a06-ef32-4216-bd3e-08751326781b	\N	\N	EXPENSE	4120.00	2026-08-09	UPI	Electricity & Fiber Internet	\N	2026-12-29 10:38:17.125476+00	2026-12-29 10:38:17.125476+00
fcafa9c7-b3c6-42ae-9b1c-ef274414ac1b	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	27572cf5-0b62-4bde-bcb6-c42a8400fc90	\N	\N	EXPENSE	4490.00	2026-08-12	CARD	Weekend Restaurants & Cafe	\N	2026-12-29 10:38:17.131027+00	2026-12-29 10:38:17.131027+00
792aa9a5-6d69-410a-9a54-a555295b408e	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	68cb7278-9a78-4988-8856-7a07151b7bc1	\N	\N	EXPENSE	3200.00	2026-08-15	UPI	Metro Pass & Fuel	\N	2026-12-29 10:38:17.136561+00	2026-12-29 10:38:17.136561+00
213c90b3-80e0-43b1-9ca3-03a5ab2e5778	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	65301a98-9797-47fc-b4e6-5fb4fd81bde3	\N	\N	EXPENSE	1499.00	2026-08-18	CARD	Cloud, Music & Streaming	\N	2026-12-29 10:38:17.144972+00	2026-12-29 10:38:17.144972+00
4b414d61-b833-46ee-aa88-3cda36e8db67	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	345337f0-6d9f-43fa-9e8d-1fd1bf6fbbaa	\N	\N	EXPENSE	8400.00	2026-08-22	CARD	Apparel & Desk Gear	\N	2026-12-29 10:38:17.151652+00	2026-12-29 10:38:17.151652+00
17be74f0-b036-45f1-a372-6ec3fa51cefe	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	7ea42530-8822-4207-84d1-f84c17a33ac8	\N	\N	INCOME	85000.00	2026-09-01	BANK_TRANSFER	Monthly Salary	\N	2026-12-29 10:38:17.156367+00	2026-12-29 10:38:17.156367+00
0d640655-49c5-422f-b1d3-fc77d8250da9	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	3ba0b070-df68-4802-8b26-2d2eae56e0f6	\N	\N	EXPENSE	22000.00	2026-09-03	BANK_TRANSFER	Apartment Monthly Rent	\N	2026-12-29 10:38:17.162088+00	2026-12-29 10:38:17.162088+00
47a2c826-9fd6-4196-8b47-448242c86f65	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	8a464bcb-4c26-4254-a148-26b1bc372580	\N	\N	EXPENSE	6850.00	2026-09-07	UPI	Fresh Market & Pantry	\N	2026-12-29 10:38:17.170369+00	2026-12-29 10:38:17.170369+00
ca561a35-8448-4c9c-836f-3eb17d5bc5cd	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	1b9f7a06-ef32-4216-bd3e-08751326781b	\N	\N	EXPENSE	3940.00	2026-09-09	UPI	Electricity & Fiber Internet	\N	2026-12-29 10:38:17.175884+00	2026-12-29 10:38:17.175884+00
0fe7a5c9-ad24-4c47-ad90-358676ab4d80	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	27572cf5-0b62-4bde-bcb6-c42a8400fc90	\N	\N	EXPENSE	4780.00	2026-09-12	CARD	Weekend Restaurants & Cafe	\N	2026-12-29 10:38:17.181536+00	2026-12-29 10:38:17.181536+00
a0fe29e0-93e1-4e7b-ace5-126347dbfec9	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	68cb7278-9a78-4988-8856-7a07151b7bc1	\N	\N	EXPENSE	3050.00	2026-09-15	UPI	Metro Pass & Fuel	\N	2026-12-29 10:38:17.185798+00	2026-12-29 10:38:17.185798+00
c496bbde-463f-43d1-b443-89736b4c3dc2	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	65301a98-9797-47fc-b4e6-5fb4fd81bde3	\N	\N	EXPENSE	1499.00	2026-09-18	CARD	Cloud, Music & Streaming	\N	2026-12-29 10:38:17.189703+00	2026-12-29 10:38:17.189703+00
913145d3-8b51-4e2f-87b3-b63e34e98c58	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	c94838c1-7480-471c-9667-d41fbfeec75d	\N	\N	EXPENSE	2450.00	2026-09-24	CARD	Pharmacy & Wellness Check	\N	2026-12-29 10:38:17.199711+00	2026-12-29 10:38:17.199711+00
8325be38-e228-4950-86f3-a8650efbb8a9	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	7ea42530-8822-4207-84d1-f84c17a33ac8	\N	\N	INCOME	85000.00	2026-10-01	BANK_TRANSFER	Monthly Salary	\N	2026-12-29 10:38:17.205366+00	2026-12-29 10:38:17.205366+00
4908dcda-826f-464c-a2bc-4eaf06e1e55f	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	f9ce799a-382a-4e80-8a3c-732ba1ea6042	\N	\N	INCOME	18500.00	2026-10-14	BANK_TRANSFER	UI/UX Consulting Project	\N	2026-12-29 10:38:17.213507+00	2026-12-29 10:38:17.213507+00
334817e4-be57-426c-a490-6cb83ebcaba7	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	3ba0b070-df68-4802-8b26-2d2eae56e0f6	\N	\N	EXPENSE	22000.00	2026-10-03	BANK_TRANSFER	Apartment Monthly Rent	\N	2026-12-29 10:38:17.219634+00	2026-12-29 10:38:17.219634+00
db2e514c-d2a1-4655-8043-3cf7c1623f34	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	8a464bcb-4c26-4254-a148-26b1bc372580	\N	\N	EXPENSE	6500.00	2026-10-07	UPI	Fresh Market & Pantry	\N	2026-12-29 10:38:17.228171+00	2026-12-29 10:38:17.228171+00
df235046-8966-4567-b4d0-67f066bafc18	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	1b9f7a06-ef32-4216-bd3e-08751326781b	\N	\N	EXPENSE	3760.00	2026-10-09	UPI	Electricity & Fiber Internet	\N	2026-12-29 10:38:17.237712+00	2026-12-29 10:38:17.237712+00
881044ba-62f5-4796-8192-ac0fd67c5bc2	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	27572cf5-0b62-4bde-bcb6-c42a8400fc90	\N	\N	EXPENSE	5070.00	2026-10-12	CARD	Weekend Restaurants & Cafe	\N	2026-12-29 10:38:17.249343+00	2026-12-29 10:38:17.249343+00
7b59d618-e416-4b6e-99b6-9a7474e8e3ad	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	68cb7278-9a78-4988-8856-7a07151b7bc1	\N	\N	EXPENSE	2900.00	2026-10-15	UPI	Metro Pass & Fuel	\N	2026-12-29 10:38:17.254484+00	2026-12-29 10:38:17.254484+00
268428ff-155b-4943-a391-d11e893b4e47	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	65301a98-9797-47fc-b4e6-5fb4fd81bde3	\N	\N	EXPENSE	1499.00	2026-10-18	CARD	Cloud, Music & Streaming	\N	2026-12-29 10:38:17.258567+00	2026-12-29 10:38:17.258567+00
f031ec27-01fd-4b63-908c-b26ef9dd9af2	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	345337f0-6d9f-43fa-9e8d-1fd1bf6fbbaa	\N	\N	EXPENSE	7400.00	2026-10-22	CARD	Apparel & Desk Gear	\N	2026-12-29 10:38:17.262819+00	2026-12-29 10:38:17.262819+00
831e1d14-5563-4471-9141-428ab37c2ea9	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	7ea42530-8822-4207-84d1-f84c17a33ac8	\N	\N	INCOME	85000.00	2026-11-01	BANK_TRANSFER	Monthly Salary	\N	2026-12-29 10:38:17.268744+00	2026-12-29 10:38:17.268744+00
ea06bad5-7f8b-4a7d-b29b-f58969c1914a	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	24496c2d-9684-4a4a-baaf-a250fbf626f9	\N	\N	INCOME	6200.00	2026-11-20	BANK_TRANSFER	Mutual Fund Dividend	\N	2026-12-29 10:38:17.277074+00	2026-12-29 10:38:17.277074+00
c6f115f1-feac-4b01-bb62-a738e7389cb3	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	3ba0b070-df68-4802-8b26-2d2eae56e0f6	\N	\N	EXPENSE	22000.00	2026-11-03	BANK_TRANSFER	Apartment Monthly Rent	\N	2026-12-29 10:38:17.28149+00	2026-12-29 10:38:17.28149+00
f656026f-6852-41b9-a36d-95b72538d1d3	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	8a464bcb-4c26-4254-a148-26b1bc372580	\N	\N	EXPENSE	6150.00	2026-11-07	UPI	Fresh Market & Pantry	\N	2026-12-29 10:38:17.288998+00	2026-12-29 10:38:17.288998+00
c2819422-87ed-4ca4-a8f7-306f2f9333ea	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	1b9f7a06-ef32-4216-bd3e-08751326781b	\N	\N	EXPENSE	3580.00	2026-11-09	UPI	Electricity & Fiber Internet	\N	2026-12-29 10:38:17.295903+00	2026-12-29 10:38:17.295903+00
8475a671-7626-4b2a-80d5-824a3eca7f4a	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	27572cf5-0b62-4bde-bcb6-c42a8400fc90	\N	\N	EXPENSE	5360.00	2026-11-12	CARD	Weekend Restaurants & Cafe	\N	2026-12-29 10:38:17.300742+00	2026-12-29 10:38:17.300742+00
cedb503b-6e46-43e2-9250-0cca5d1882ea	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	68cb7278-9a78-4988-8856-7a07151b7bc1	\N	\N	EXPENSE	2750.00	2026-11-15	UPI	Metro Pass & Fuel	\N	2026-12-29 10:38:17.306537+00	2026-12-29 10:38:17.306537+00
1d026b84-98c2-4471-a341-e26535e4b509	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	65301a98-9797-47fc-b4e6-5fb4fd81bde3	\N	\N	EXPENSE	1499.00	2026-11-18	CARD	Cloud, Music & Streaming	\N	2026-12-29 10:38:17.314618+00	2026-12-29 10:38:17.314618+00
974e6eab-092b-4924-aa7a-0b8cf74c22db	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	877a7fbb-db00-47ce-8dc3-fa1d4a31cec7	\N	\N	EXPENSE	14500.00	2026-11-21	CARD	Weekend Hill Station Trip	\N	2026-12-29 10:38:17.321321+00	2026-12-29 10:38:17.321321+00
70bec004-aa96-488f-a6f9-1cdbd92df838	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	7ea42530-8822-4207-84d1-f84c17a33ac8	\N	\N	INCOME	85000.00	2026-12-01	BANK_TRANSFER	Monthly Salary	\N	2026-12-29 10:38:17.325866+00	2026-12-29 10:38:17.325866+00
771c4eb8-8c37-4b01-98dc-04eb832a51d1	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	f9ce799a-382a-4e80-8a3c-732ba1ea6042	\N	\N	INCOME	18500.00	2026-12-14	BANK_TRANSFER	UI/UX Consulting Project	\N	2026-12-29 10:38:17.331601+00	2026-12-29 10:38:17.331601+00
e9dd30b5-fb33-49d5-89c6-25bc987cde04	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	3ba0b070-df68-4802-8b26-2d2eae56e0f6	\N	\N	EXPENSE	22000.00	2026-12-03	BANK_TRANSFER	Apartment Monthly Rent	\N	2026-12-29 10:38:17.336283+00	2026-12-29 10:38:17.336283+00
f98b96b2-c77e-4e20-a3be-fc00211fc21c	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	8a464bcb-4c26-4254-a148-26b1bc372580	\N	\N	EXPENSE	5800.00	2026-12-07	UPI	Fresh Market & Pantry	\N	2026-12-29 10:38:17.340397+00	2026-12-29 10:38:17.340397+00
38a00a91-2c94-4978-9921-599ed85954cf	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	1b9f7a06-ef32-4216-bd3e-08751326781b	\N	\N	EXPENSE	3400.00	2026-12-09	UPI	Electricity & Fiber Internet	\N	2026-12-29 10:38:17.344744+00	2026-12-29 10:38:17.344744+00
79a59897-8dac-40a9-be1a-808561146f61	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	27572cf5-0b62-4bde-bcb6-c42a8400fc90	\N	\N	EXPENSE	5650.00	2026-12-12	CARD	Weekend Restaurants & Cafe	\N	2026-12-29 10:38:17.350629+00	2026-12-29 10:38:17.350629+00
a1feae07-3bda-4ba1-92b4-fbe46bb2e5ec	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	68cb7278-9a78-4988-8856-7a07151b7bc1	\N	\N	EXPENSE	2600.00	2026-12-15	UPI	Metro Pass & Fuel	\N	2026-12-29 10:38:17.354913+00	2026-12-29 10:38:17.354913+00
21a3fe44-10c3-496d-9116-6fada12521c2	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	65301a98-9797-47fc-b4e6-5fb4fd81bde3	\N	\N	EXPENSE	1499.00	2026-12-18	CARD	Cloud, Music & Streaming	\N	2026-12-29 10:38:17.358961+00	2026-12-29 10:38:17.358961+00
dd5a73b1-d1f7-43aa-b8f9-dd2c49b0dfe9	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	345337f0-6d9f-43fa-9e8d-1fd1bf6fbbaa	\N	\N	EXPENSE	6400.00	2026-12-22	CARD	Apparel & Desk Gear	\N	2026-12-29 10:38:17.363183+00	2026-12-29 10:38:17.363183+00
881c9e05-3f97-4992-9c6d-f992f58d0b27	0888d4a8-a1eb-4e03-8063-69fceca1bcd2	c94838c1-7480-471c-9667-d41fbfeec75d	\N	\N	EXPENSE	2450.00	2026-12-24	CARD	Pharmacy & Wellness Check	\N	2026-12-29 10:38:17.367545+00	2026-12-29 10:38:17.367545+00
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, full_name, email, password_hash, role, currency, monthly_income_target, theme_preference, created_at, updated_at) FROM stdin;
0888d4a8-a1eb-4e03-8063-69fceca1bcd2	Hariharan P	demo@fintrack.app	$2a$10$T.LfvE/bOFKWoVfwi9vrberSLZevPw3uUsb67zqPaQEqw0OwR5N86	USER	INR	0.00	dark	2026-12-29 10:38:16.506328+00	2026-12-29 10:38:16.506328+00
\.


--
-- Name: budgets budgets_pkey; Type: CONSTRAINT; Schema: fintrack; Owner: -
--

ALTER TABLE ONLY fintrack.budgets
    ADD CONSTRAINT budgets_pkey PRIMARY KEY (id);


--
-- Name: categories categories_pkey; Type: CONSTRAINT; Schema: fintrack; Owner: -
--

ALTER TABLE ONLY fintrack.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (id);


--
-- Name: flyway_schema_history flyway_schema_history_pk; Type: CONSTRAINT; Schema: fintrack; Owner: -
--

ALTER TABLE ONLY fintrack.flyway_schema_history
    ADD CONSTRAINT flyway_schema_history_pk PRIMARY KEY (installed_rank);


--
-- Name: recurring_transactions recurring_transactions_pkey; Type: CONSTRAINT; Schema: fintrack; Owner: -
--

ALTER TABLE ONLY fintrack.recurring_transactions
    ADD CONSTRAINT recurring_transactions_pkey PRIMARY KEY (id);


--
-- Name: savings_contributions savings_contributions_pkey; Type: CONSTRAINT; Schema: fintrack; Owner: -
--

ALTER TABLE ONLY fintrack.savings_contributions
    ADD CONSTRAINT savings_contributions_pkey PRIMARY KEY (id);


--
-- Name: savings_goals savings_goals_pkey; Type: CONSTRAINT; Schema: fintrack; Owner: -
--

ALTER TABLE ONLY fintrack.savings_goals
    ADD CONSTRAINT savings_goals_pkey PRIMARY KEY (id);


--
-- Name: transactions transactions_pkey; Type: CONSTRAINT; Schema: fintrack; Owner: -
--

ALTER TABLE ONLY fintrack.transactions
    ADD CONSTRAINT transactions_pkey PRIMARY KEY (id);


--
-- Name: budgets uq_budgets_user_cat_period; Type: CONSTRAINT; Schema: fintrack; Owner: -
--

ALTER TABLE ONLY fintrack.budgets
    ADD CONSTRAINT uq_budgets_user_cat_period UNIQUE (user_id, category_id, budget_month, budget_year);


--
-- Name: categories uq_categories_user_name_type; Type: CONSTRAINT; Schema: fintrack; Owner: -
--

ALTER TABLE ONLY fintrack.categories
    ADD CONSTRAINT uq_categories_user_name_type UNIQUE (user_id, name, type);


--
-- Name: transactions uq_transactions_recurring_occurrence; Type: CONSTRAINT; Schema: fintrack; Owner: -
--

ALTER TABLE ONLY fintrack.transactions
    ADD CONSTRAINT uq_transactions_recurring_occurrence UNIQUE (recurring_id, recurring_occurrence_date);


--
-- Name: users uq_users_email; Type: CONSTRAINT; Schema: fintrack; Owner: -
--

ALTER TABLE ONLY fintrack.users
    ADD CONSTRAINT uq_users_email UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: fintrack; Owner: -
--

ALTER TABLE ONLY fintrack.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: budgets budgets_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.budgets
    ADD CONSTRAINT budgets_pkey PRIMARY KEY (id);


--
-- Name: categories categories_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (id);


--
-- Name: recurring_transactions recurring_transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.recurring_transactions
    ADD CONSTRAINT recurring_transactions_pkey PRIMARY KEY (id);


--
-- Name: savings_contributions savings_contributions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.savings_contributions
    ADD CONSTRAINT savings_contributions_pkey PRIMARY KEY (id);


--
-- Name: savings_goals savings_goals_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.savings_goals
    ADD CONSTRAINT savings_goals_pkey PRIMARY KEY (id);


--
-- Name: transactions transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.transactions
    ADD CONSTRAINT transactions_pkey PRIMARY KEY (id);


--
-- Name: budgets uq_budgets_user_cat_period; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.budgets
    ADD CONSTRAINT uq_budgets_user_cat_period UNIQUE (user_id, category_id, budget_month, budget_year);


--
-- Name: categories uq_categories_user_name_type; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT uq_categories_user_name_type UNIQUE (user_id, name, type);


--
-- Name: transactions uq_transactions_recurring_occurrence; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.transactions
    ADD CONSTRAINT uq_transactions_recurring_occurrence UNIQUE (recurring_id, recurring_occurrence_date);


--
-- Name: users uq_users_email; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT uq_users_email UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: flyway_schema_history_s_idx; Type: INDEX; Schema: fintrack; Owner: -
--

CREATE INDEX flyway_schema_history_s_idx ON fintrack.flyway_schema_history USING btree (success);


--
-- Name: idx_budgets_user_period; Type: INDEX; Schema: fintrack; Owner: -
--

CREATE INDEX idx_budgets_user_period ON fintrack.budgets USING btree (user_id, budget_year, budget_month);


--
-- Name: idx_categories_user_type; Type: INDEX; Schema: fintrack; Owner: -
--

CREATE INDEX idx_categories_user_type ON fintrack.categories USING btree (user_id, type);


--
-- Name: idx_recurring_due; Type: INDEX; Schema: fintrack; Owner: -
--

CREATE INDEX idx_recurring_due ON fintrack.recurring_transactions USING btree (active, next_run_date);


--
-- Name: idx_recurring_user; Type: INDEX; Schema: fintrack; Owner: -
--

CREATE INDEX idx_recurring_user ON fintrack.recurring_transactions USING btree (user_id);


--
-- Name: idx_savings_contrib_goal; Type: INDEX; Schema: fintrack; Owner: -
--

CREATE INDEX idx_savings_contrib_goal ON fintrack.savings_contributions USING btree (goal_id, contribution_date DESC);


--
-- Name: idx_savings_contrib_user; Type: INDEX; Schema: fintrack; Owner: -
--

CREATE INDEX idx_savings_contrib_user ON fintrack.savings_contributions USING btree (user_id);


--
-- Name: idx_savings_goals_user; Type: INDEX; Schema: fintrack; Owner: -
--

CREATE INDEX idx_savings_goals_user ON fintrack.savings_goals USING btree (user_id);


--
-- Name: idx_transactions_category; Type: INDEX; Schema: fintrack; Owner: -
--

CREATE INDEX idx_transactions_category ON fintrack.transactions USING btree (category_id);


--
-- Name: idx_transactions_user_date; Type: INDEX; Schema: fintrack; Owner: -
--

CREATE INDEX idx_transactions_user_date ON fintrack.transactions USING btree (user_id, transaction_date DESC);


--
-- Name: idx_transactions_user_type_date; Type: INDEX; Schema: fintrack; Owner: -
--

CREATE INDEX idx_transactions_user_type_date ON fintrack.transactions USING btree (user_id, type, transaction_date DESC);


--
-- Name: idx_budgets_user_period; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_budgets_user_period ON public.budgets USING btree (user_id, budget_year, budget_month);


--
-- Name: idx_categories_user_type; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_categories_user_type ON public.categories USING btree (user_id, type);


--
-- Name: idx_recurring_due; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_recurring_due ON public.recurring_transactions USING btree (active, next_run_date);


--
-- Name: idx_recurring_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_recurring_user ON public.recurring_transactions USING btree (user_id);


--
-- Name: idx_savings_contrib_goal; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_savings_contrib_goal ON public.savings_contributions USING btree (goal_id, contribution_date DESC);


--
-- Name: idx_savings_contrib_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_savings_contrib_user ON public.savings_contributions USING btree (user_id);


--
-- Name: idx_savings_goals_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_savings_goals_user ON public.savings_goals USING btree (user_id);


--
-- Name: idx_transactions_category; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_transactions_category ON public.transactions USING btree (category_id);


--
-- Name: idx_transactions_user_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_transactions_user_date ON public.transactions USING btree (user_id, transaction_date DESC);


--
-- Name: idx_transactions_user_type_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_transactions_user_type_date ON public.transactions USING btree (user_id, type, transaction_date DESC);


--
-- Name: budgets budgets_category_id_fkey; Type: FK CONSTRAINT; Schema: fintrack; Owner: -
--

ALTER TABLE ONLY fintrack.budgets
    ADD CONSTRAINT budgets_category_id_fkey FOREIGN KEY (category_id) REFERENCES fintrack.categories(id) ON DELETE CASCADE;


--
-- Name: budgets budgets_user_id_fkey; Type: FK CONSTRAINT; Schema: fintrack; Owner: -
--

ALTER TABLE ONLY fintrack.budgets
    ADD CONSTRAINT budgets_user_id_fkey FOREIGN KEY (user_id) REFERENCES fintrack.users(id) ON DELETE CASCADE;


--
-- Name: categories categories_user_id_fkey; Type: FK CONSTRAINT; Schema: fintrack; Owner: -
--

ALTER TABLE ONLY fintrack.categories
    ADD CONSTRAINT categories_user_id_fkey FOREIGN KEY (user_id) REFERENCES fintrack.users(id) ON DELETE CASCADE;


--
-- Name: recurring_transactions recurring_transactions_category_id_fkey; Type: FK CONSTRAINT; Schema: fintrack; Owner: -
--

ALTER TABLE ONLY fintrack.recurring_transactions
    ADD CONSTRAINT recurring_transactions_category_id_fkey FOREIGN KEY (category_id) REFERENCES fintrack.categories(id) ON DELETE RESTRICT;


--
-- Name: recurring_transactions recurring_transactions_user_id_fkey; Type: FK CONSTRAINT; Schema: fintrack; Owner: -
--

ALTER TABLE ONLY fintrack.recurring_transactions
    ADD CONSTRAINT recurring_transactions_user_id_fkey FOREIGN KEY (user_id) REFERENCES fintrack.users(id) ON DELETE CASCADE;


--
-- Name: savings_contributions savings_contributions_goal_id_fkey; Type: FK CONSTRAINT; Schema: fintrack; Owner: -
--

ALTER TABLE ONLY fintrack.savings_contributions
    ADD CONSTRAINT savings_contributions_goal_id_fkey FOREIGN KEY (goal_id) REFERENCES fintrack.savings_goals(id) ON DELETE CASCADE;


--
-- Name: savings_contributions savings_contributions_user_id_fkey; Type: FK CONSTRAINT; Schema: fintrack; Owner: -
--

ALTER TABLE ONLY fintrack.savings_contributions
    ADD CONSTRAINT savings_contributions_user_id_fkey FOREIGN KEY (user_id) REFERENCES fintrack.users(id) ON DELETE CASCADE;


--
-- Name: savings_goals savings_goals_user_id_fkey; Type: FK CONSTRAINT; Schema: fintrack; Owner: -
--

ALTER TABLE ONLY fintrack.savings_goals
    ADD CONSTRAINT savings_goals_user_id_fkey FOREIGN KEY (user_id) REFERENCES fintrack.users(id) ON DELETE CASCADE;


--
-- Name: transactions transactions_category_id_fkey; Type: FK CONSTRAINT; Schema: fintrack; Owner: -
--

ALTER TABLE ONLY fintrack.transactions
    ADD CONSTRAINT transactions_category_id_fkey FOREIGN KEY (category_id) REFERENCES fintrack.categories(id) ON DELETE RESTRICT;


--
-- Name: transactions transactions_recurring_id_fkey; Type: FK CONSTRAINT; Schema: fintrack; Owner: -
--

ALTER TABLE ONLY fintrack.transactions
    ADD CONSTRAINT transactions_recurring_id_fkey FOREIGN KEY (recurring_id) REFERENCES fintrack.recurring_transactions(id) ON DELETE SET NULL;


--
-- Name: transactions transactions_user_id_fkey; Type: FK CONSTRAINT; Schema: fintrack; Owner: -
--

ALTER TABLE ONLY fintrack.transactions
    ADD CONSTRAINT transactions_user_id_fkey FOREIGN KEY (user_id) REFERENCES fintrack.users(id) ON DELETE CASCADE;


--
-- Name: budgets budgets_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.budgets
    ADD CONSTRAINT budgets_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE CASCADE;


--
-- Name: budgets budgets_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.budgets
    ADD CONSTRAINT budgets_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: categories categories_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: recurring_transactions recurring_transactions_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.recurring_transactions
    ADD CONSTRAINT recurring_transactions_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE RESTRICT;


--
-- Name: recurring_transactions recurring_transactions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.recurring_transactions
    ADD CONSTRAINT recurring_transactions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: savings_contributions savings_contributions_goal_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.savings_contributions
    ADD CONSTRAINT savings_contributions_goal_id_fkey FOREIGN KEY (goal_id) REFERENCES public.savings_goals(id) ON DELETE CASCADE;


--
-- Name: savings_contributions savings_contributions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.savings_contributions
    ADD CONSTRAINT savings_contributions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: savings_goals savings_goals_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.savings_goals
    ADD CONSTRAINT savings_goals_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: transactions transactions_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.transactions
    ADD CONSTRAINT transactions_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE RESTRICT;


--
-- Name: transactions transactions_recurring_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.transactions
    ADD CONSTRAINT transactions_recurring_id_fkey FOREIGN KEY (recurring_id) REFERENCES public.recurring_transactions(id) ON DELETE SET NULL;


--
-- Name: transactions transactions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.transactions
    ADD CONSTRAINT transactions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--


