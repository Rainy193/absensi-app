--
-- PostgreSQL database dump
--

\restrict ejm5x1w6C5EGrI4hPpxdtpgbmUmA1b2ohEwhuGhlD0SKpgUx7gPeTbGf5flmT7S

-- Dumped from database version 18.1
-- Dumped by pg_dump version 18.1

-- Started on 2026-01-20 09:12:16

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

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 252 (class 1259 OID 24945)
-- Name: asset_requests; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.asset_requests (
    id integer NOT NULL,
    user_id integer,
    asset_id integer,
    request_date date NOT NULL,
    request_time time without time zone,
    return_date date,
    reason text,
    admin_note text,
    status character varying(50) DEFAULT 'PENDING'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.asset_requests OWNER TO postgres;

--
-- TOC entry 251 (class 1259 OID 24944)
-- Name: asset_requests_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.asset_requests_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.asset_requests_id_seq OWNER TO postgres;

--
-- TOC entry 5280 (class 0 OID 0)
-- Dependencies: 251
-- Name: asset_requests_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.asset_requests_id_seq OWNED BY public.asset_requests.id;


--
-- TOC entry 250 (class 1259 OID 24931)
-- Name: assets; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.assets (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    type character varying(50) NOT NULL,
    plate_number character varying(20),
    color character varying(50),
    brand character varying(100),
    serial_number character varying(100),
    status character varying(50) DEFAULT 'AVAILABLE'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    category character varying(50),
    is_borrowable boolean DEFAULT true
);


ALTER TABLE public.assets OWNER TO postgres;

--
-- TOC entry 249 (class 1259 OID 24930)
-- Name: assets_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.assets_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.assets_id_seq OWNER TO postgres;

--
-- TOC entry 5281 (class 0 OID 0)
-- Dependencies: 249
-- Name: assets_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.assets_id_seq OWNED BY public.assets.id;


--
-- TOC entry 228 (class 1259 OID 24624)
-- Name: attendance_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.attendance_logs (
    id integer NOT NULL,
    user_id integer,
    date date DEFAULT CURRENT_DATE NOT NULL,
    clock_in_time time without time zone,
    clock_out_time time without time zone,
    status character varying(50),
    latitude character varying(50),
    longitude character varying(50),
    photo_url text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    notes character varying(255)
);


ALTER TABLE public.attendance_logs OWNER TO postgres;

--
-- TOC entry 227 (class 1259 OID 24623)
-- Name: attendance_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.attendance_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.attendance_logs_id_seq OWNER TO postgres;

--
-- TOC entry 5282 (class 0 OID 0)
-- Dependencies: 227
-- Name: attendance_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.attendance_logs_id_seq OWNED BY public.attendance_logs.id;


--
-- TOC entry 238 (class 1259 OID 24732)
-- Name: bookings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.bookings (
    id integer NOT NULL,
    user_id integer,
    room_id integer,
    title character varying(150) NOT NULL,
    date date NOT NULL,
    start_time time without time zone NOT NULL,
    end_time time without time zone NOT NULL,
    status character varying(20) DEFAULT 'Confirmed'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.bookings OWNER TO postgres;

--
-- TOC entry 237 (class 1259 OID 24731)
-- Name: bookings_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.bookings_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.bookings_id_seq OWNER TO postgres;

--
-- TOC entry 5283 (class 0 OID 0)
-- Dependencies: 237
-- Name: bookings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.bookings_id_seq OWNED BY public.bookings.id;


--
-- TOC entry 220 (class 1259 OID 17037)
-- Name: departments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.departments (
    id integer NOT NULL,
    name character varying(50) NOT NULL
);


ALTER TABLE public.departments OWNER TO postgres;

--
-- TOC entry 219 (class 1259 OID 17036)
-- Name: departments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.departments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.departments_id_seq OWNER TO postgres;

--
-- TOC entry 5284 (class 0 OID 0)
-- Dependencies: 219
-- Name: departments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.departments_id_seq OWNED BY public.departments.id;


--
-- TOC entry 242 (class 1259 OID 24771)
-- Name: event_attendance; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.event_attendance (
    id integer NOT NULL,
    user_id integer,
    event_id integer,
    joined_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.event_attendance OWNER TO postgres;

--
-- TOC entry 241 (class 1259 OID 24770)
-- Name: event_attendance_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.event_attendance_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.event_attendance_id_seq OWNER TO postgres;

--
-- TOC entry 5285 (class 0 OID 0)
-- Dependencies: 241
-- Name: event_attendance_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.event_attendance_id_seq OWNED BY public.event_attendance.id;


--
-- TOC entry 240 (class 1259 OID 24756)
-- Name: events; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.events (
    id integer NOT NULL,
    title character varying(200) NOT NULL,
    description text,
    date date NOT NULL,
    "time" time without time zone NOT NULL,
    location character varying(100),
    type character varying(50) DEFAULT 'Wajib'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.events OWNER TO postgres;

--
-- TOC entry 239 (class 1259 OID 24755)
-- Name: events_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.events_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.events_id_seq OWNER TO postgres;

--
-- TOC entry 5286 (class 0 OID 0)
-- Dependencies: 239
-- Name: events_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.events_id_seq OWNED BY public.events.id;


--
-- TOC entry 226 (class 1259 OID 17107)
-- Name: leave_balances; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.leave_balances (
    id integer NOT NULL,
    user_id integer,
    leave_type_id integer,
    year integer NOT NULL,
    remaining_balance integer DEFAULT 0
);


ALTER TABLE public.leave_balances OWNER TO postgres;

--
-- TOC entry 225 (class 1259 OID 17106)
-- Name: leave_balances_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.leave_balances_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.leave_balances_id_seq OWNER TO postgres;

--
-- TOC entry 5287 (class 0 OID 0)
-- Dependencies: 225
-- Name: leave_balances_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.leave_balances_id_seq OWNED BY public.leave_balances.id;


--
-- TOC entry 232 (class 1259 OID 24662)
-- Name: leave_requests; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.leave_requests (
    id integer NOT NULL,
    user_id integer,
    type character varying(50) NOT NULL,
    start_date date NOT NULL,
    end_date date NOT NULL,
    duration integer,
    reason text,
    attachment_url text,
    status character varying(20) DEFAULT 'Pending'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    department character varying(100),
    hr_note text
);


ALTER TABLE public.leave_requests OWNER TO postgres;

--
-- TOC entry 231 (class 1259 OID 24661)
-- Name: leave_requests_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.leave_requests_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.leave_requests_id_seq OWNER TO postgres;

--
-- TOC entry 5288 (class 0 OID 0)
-- Dependencies: 231
-- Name: leave_requests_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.leave_requests_id_seq OWNED BY public.leave_requests.id;


--
-- TOC entry 224 (class 1259 OID 17097)
-- Name: leave_types; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.leave_types (
    id integer NOT NULL,
    name character varying(50) NOT NULL,
    default_quota integer DEFAULT 12
);


ALTER TABLE public.leave_types OWNER TO postgres;

--
-- TOC entry 223 (class 1259 OID 17096)
-- Name: leave_types_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.leave_types_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.leave_types_id_seq OWNER TO postgres;

--
-- TOC entry 5289 (class 0 OID 0)
-- Dependencies: 223
-- Name: leave_types_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.leave_types_id_seq OWNED BY public.leave_types.id;


--
-- TOC entry 244 (class 1259 OID 24800)
-- Name: leaves; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.leaves (
    id integer NOT NULL,
    user_id integer,
    type character varying(50) NOT NULL,
    start_date date NOT NULL,
    end_date date NOT NULL,
    reason text,
    document_url character varying(255),
    status character varying(20) DEFAULT 'Pending'::character varying,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.leaves OWNER TO postgres;

--
-- TOC entry 243 (class 1259 OID 24799)
-- Name: leaves_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.leaves_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.leaves_id_seq OWNER TO postgres;

--
-- TOC entry 5290 (class 0 OID 0)
-- Dependencies: 243
-- Name: leaves_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.leaves_id_seq OWNED BY public.leaves.id;


--
-- TOC entry 236 (class 1259 OID 24720)
-- Name: meeting_rooms; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.meeting_rooms (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    capacity integer,
    facilities text,
    color_code character varying(20) DEFAULT '#3B82F6'::character varying
);


ALTER TABLE public.meeting_rooms OWNER TO postgres;

--
-- TOC entry 235 (class 1259 OID 24719)
-- Name: meeting_rooms_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.meeting_rooms_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.meeting_rooms_id_seq OWNER TO postgres;

--
-- TOC entry 5291 (class 0 OID 0)
-- Dependencies: 235
-- Name: meeting_rooms_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.meeting_rooms_id_seq OWNED BY public.meeting_rooms.id;


--
-- TOC entry 246 (class 1259 OID 24820)
-- Name: overtime; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.overtime (
    id integer NOT NULL,
    user_id integer,
    date date NOT NULL,
    start_time time without time zone NOT NULL,
    end_time time without time zone NOT NULL,
    duration character varying(20),
    reason text,
    status character varying(20) DEFAULT 'Pending'::character varying,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.overtime OWNER TO postgres;

--
-- TOC entry 245 (class 1259 OID 24819)
-- Name: overtime_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.overtime_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.overtime_id_seq OWNER TO postgres;

--
-- TOC entry 5292 (class 0 OID 0)
-- Dependencies: 245
-- Name: overtime_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.overtime_id_seq OWNED BY public.overtime.id;


--
-- TOC entry 230 (class 1259 OID 24642)
-- Name: overtime_requests; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.overtime_requests (
    id integer NOT NULL,
    user_id integer,
    date date NOT NULL,
    start_time time without time zone NOT NULL,
    end_time time without time zone NOT NULL,
    duration integer,
    reason text,
    attachment_url text,
    status character varying(20) DEFAULT 'Pending'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    department character varying(100),
    hr_note text
);


ALTER TABLE public.overtime_requests OWNER TO postgres;

--
-- TOC entry 229 (class 1259 OID 24641)
-- Name: overtime_requests_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.overtime_requests_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.overtime_requests_id_seq OWNER TO postgres;

--
-- TOC entry 5293 (class 0 OID 0)
-- Dependencies: 229
-- Name: overtime_requests_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.overtime_requests_id_seq OWNED BY public.overtime_requests.id;


--
-- TOC entry 248 (class 1259 OID 24903)
-- Name: payrolls; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.payrolls (
    id integer NOT NULL,
    user_id integer,
    month character varying(20) NOT NULL,
    year integer NOT NULL,
    basic_salary numeric(15,2) DEFAULT 0,
    allowance_transport numeric(15,2) DEFAULT 0,
    allowance_meal numeric(15,2) DEFAULT 0,
    allowance_other numeric(15,2) DEFAULT 0,
    deduction_tax numeric(15,2) DEFAULT 0,
    deduction_insurance numeric(15,2) DEFAULT 0,
    deduction_other numeric(15,2) DEFAULT 0,
    net_salary numeric(15,2) NOT NULL,
    payment_date date DEFAULT CURRENT_DATE,
    status character varying(20) DEFAULT 'Paid'::character varying,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.payrolls OWNER TO postgres;

--
-- TOC entry 247 (class 1259 OID 24902)
-- Name: payrolls_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.payrolls_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.payrolls_id_seq OWNER TO postgres;

--
-- TOC entry 5294 (class 0 OID 0)
-- Dependencies: 247
-- Name: payrolls_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.payrolls_id_seq OWNED BY public.payrolls.id;


--
-- TOC entry 258 (class 1259 OID 25008)
-- Name: projects; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.projects (
    id integer NOT NULL,
    project_code character varying(50) NOT NULL,
    project_name character varying(255) NOT NULL,
    description text,
    status character varying(20) DEFAULT 'ACTIVE'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.projects OWNER TO postgres;

--
-- TOC entry 257 (class 1259 OID 25007)
-- Name: projects_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.projects_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.projects_id_seq OWNER TO postgres;

--
-- TOC entry 5295 (class 0 OID 0)
-- Dependencies: 257
-- Name: projects_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.projects_id_seq OWNED BY public.projects.id;


--
-- TOC entry 234 (class 1259 OID 24682)
-- Name: reimbursements; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.reimbursements (
    id integer NOT NULL,
    user_id integer,
    date date NOT NULL,
    item character varying(255) NOT NULL,
    amount numeric(15,2) NOT NULL,
    category character varying(50),
    description text,
    attachment_url text,
    status character varying(20) DEFAULT 'Pending'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    department character varying(100),
    hr_note text
);


ALTER TABLE public.reimbursements OWNER TO postgres;

--
-- TOC entry 233 (class 1259 OID 24681)
-- Name: reimbursements_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.reimbursements_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.reimbursements_id_seq OWNER TO postgres;

--
-- TOC entry 5296 (class 0 OID 0)
-- Dependencies: 233
-- Name: reimbursements_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.reimbursements_id_seq OWNED BY public.reimbursements.id;


--
-- TOC entry 256 (class 1259 OID 24996)
-- Name: ticket_categories; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.ticket_categories (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    type character varying(20) NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.ticket_categories OWNER TO postgres;

--
-- TOC entry 255 (class 1259 OID 24995)
-- Name: ticket_categories_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.ticket_categories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.ticket_categories_id_seq OWNER TO postgres;

--
-- TOC entry 5297 (class 0 OID 0)
-- Dependencies: 255
-- Name: ticket_categories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.ticket_categories_id_seq OWNED BY public.ticket_categories.id;


--
-- TOC entry 254 (class 1259 OID 24968)
-- Name: tickets; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tickets (
    id integer NOT NULL,
    user_id integer,
    category character varying(50) NOT NULL,
    priority character varying(20) DEFAULT 'MEDIUM'::character varying,
    subject character varying(255) NOT NULL,
    description text NOT NULL,
    status character varying(50) DEFAULT 'OPEN'::character varying,
    admin_response text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    asset_id integer,
    type character varying(20) DEFAULT 'ISSUE'::character varying,
    project_id integer
);


ALTER TABLE public.tickets OWNER TO postgres;

--
-- TOC entry 253 (class 1259 OID 24967)
-- Name: tickets_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.tickets_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.tickets_id_seq OWNER TO postgres;

--
-- TOC entry 5298 (class 0 OID 0)
-- Dependencies: 253
-- Name: tickets_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.tickets_id_seq OWNED BY public.tickets.id;


--
-- TOC entry 222 (class 1259 OID 17046)
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id integer NOT NULL,
    employee_id character varying(50) NOT NULL,
    full_name character varying(100) NOT NULL,
    email character varying(100) NOT NULL,
    password text NOT NULL,
    role character varying(20) DEFAULT 'Employee'::character varying,
    manager_id integer,
    device_id character varying(100),
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    foto_url character varying(255),
    no_hp character varying(20),
    alamat text,
    nik character varying(50),
    department character varying(100),
    access_rights text[] DEFAULT '{}'::text[],
    fingerprint_id character varying(50),
    CONSTRAINT users_role_check CHECK (((role)::text = ANY ((ARRAY['Staff'::character varying, 'HR'::character varying, 'Super Admin'::character varying])::text[])))
);


ALTER TABLE public.users OWNER TO postgres;

--
-- TOC entry 221 (class 1259 OID 17045)
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO postgres;

--
-- TOC entry 5299 (class 0 OID 0)
-- Dependencies: 221
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- TOC entry 5004 (class 2604 OID 24948)
-- Name: asset_requests id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asset_requests ALTER COLUMN id SET DEFAULT nextval('public.asset_requests_id_seq'::regclass);


--
-- TOC entry 5000 (class 2604 OID 24934)
-- Name: assets id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assets ALTER COLUMN id SET DEFAULT nextval('public.assets_id_seq'::regclass);


--
-- TOC entry 4961 (class 2604 OID 24627)
-- Name: attendance_logs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendance_logs ALTER COLUMN id SET DEFAULT nextval('public.attendance_logs_id_seq'::regclass);


--
-- TOC entry 4975 (class 2604 OID 24735)
-- Name: bookings id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bookings ALTER COLUMN id SET DEFAULT nextval('public.bookings_id_seq'::regclass);


--
-- TOC entry 4951 (class 2604 OID 17040)
-- Name: departments id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departments ALTER COLUMN id SET DEFAULT nextval('public.departments_id_seq'::regclass);


--
-- TOC entry 4981 (class 2604 OID 24774)
-- Name: event_attendance id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_attendance ALTER COLUMN id SET DEFAULT nextval('public.event_attendance_id_seq'::regclass);


--
-- TOC entry 4978 (class 2604 OID 24759)
-- Name: events id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.events ALTER COLUMN id SET DEFAULT nextval('public.events_id_seq'::regclass);


--
-- TOC entry 4959 (class 2604 OID 17110)
-- Name: leave_balances id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leave_balances ALTER COLUMN id SET DEFAULT nextval('public.leave_balances_id_seq'::regclass);


--
-- TOC entry 4967 (class 2604 OID 24665)
-- Name: leave_requests id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leave_requests ALTER COLUMN id SET DEFAULT nextval('public.leave_requests_id_seq'::regclass);


--
-- TOC entry 4957 (class 2604 OID 17100)
-- Name: leave_types id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leave_types ALTER COLUMN id SET DEFAULT nextval('public.leave_types_id_seq'::regclass);


--
-- TOC entry 4983 (class 2604 OID 24803)
-- Name: leaves id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leaves ALTER COLUMN id SET DEFAULT nextval('public.leaves_id_seq'::regclass);


--
-- TOC entry 4973 (class 2604 OID 24723)
-- Name: meeting_rooms id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.meeting_rooms ALTER COLUMN id SET DEFAULT nextval('public.meeting_rooms_id_seq'::regclass);


--
-- TOC entry 4986 (class 2604 OID 24823)
-- Name: overtime id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.overtime ALTER COLUMN id SET DEFAULT nextval('public.overtime_id_seq'::regclass);


--
-- TOC entry 4964 (class 2604 OID 24645)
-- Name: overtime_requests id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.overtime_requests ALTER COLUMN id SET DEFAULT nextval('public.overtime_requests_id_seq'::regclass);


--
-- TOC entry 4989 (class 2604 OID 24906)
-- Name: payrolls id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payrolls ALTER COLUMN id SET DEFAULT nextval('public.payrolls_id_seq'::regclass);


--
-- TOC entry 5015 (class 2604 OID 25011)
-- Name: projects id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.projects ALTER COLUMN id SET DEFAULT nextval('public.projects_id_seq'::regclass);


--
-- TOC entry 4970 (class 2604 OID 24685)
-- Name: reimbursements id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reimbursements ALTER COLUMN id SET DEFAULT nextval('public.reimbursements_id_seq'::regclass);


--
-- TOC entry 5013 (class 2604 OID 24999)
-- Name: ticket_categories id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ticket_categories ALTER COLUMN id SET DEFAULT nextval('public.ticket_categories_id_seq'::regclass);


--
-- TOC entry 5007 (class 2604 OID 24971)
-- Name: tickets id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tickets ALTER COLUMN id SET DEFAULT nextval('public.tickets_id_seq'::regclass);


--
-- TOC entry 4952 (class 2604 OID 17049)
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- TOC entry 5268 (class 0 OID 24945)
-- Dependencies: 252
-- Data for Name: asset_requests; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.asset_requests (id, user_id, asset_id, request_date, request_time, return_date, reason, admin_note, status, created_at) FROM stdin;
1	12	1	2025-12-30	\N	\N	Meeting		RETURNED	2025-12-29 15:08:23.373781
2	12	2	2025-12-30	\N	\N	Untuk Kerja	Barang Telah Di Kembalikan Dengan tepat Waktu dan aman 	RETURNED	2025-12-30 11:00:51.068855
3	12	1	2025-12-31	\N	\N	Mau Keluar Kota Selama 2 Hari	Sedang Ada Yang Memakai mobil	REJECTED	2025-12-30 11:02:58.707626
4	9	1	2025-12-30	\N	\N	Keluar Kota		RETURNED	2025-12-30 11:03:40.987133
6	9	1	2026-01-08	\N	\N	ke samarinda....	mobil akan di pakai untuk jemput tamu	REJECTED	2026-01-08 13:32:15.503018
5	9	2	2026-01-08	\N	\N	buat kerja	oke	RETURNED	2026-01-08 13:30:39.416291
\.


--
-- TOC entry 5266 (class 0 OID 24931)
-- Dependencies: 250
-- Data for Name: assets; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.assets (id, name, type, plate_number, color, brand, serial_number, status, created_at, category, is_borrowable) FROM stdin;
2	Laptop Asus	BARANG				SN8982991	AVAILABLE	2025-12-30 11:00:15.791181	IT	t
1	Avanza	KENDARAAN	KT 1453 YQ	Putih			AVAILABLE	2025-12-29 15:07:24.067159	KENDARAAN	t
3	it	BARANG				SN17238	AVAILABLE	2026-01-12 14:20:03.013368	IT	f
\.


--
-- TOC entry 5244 (class 0 OID 24624)
-- Dependencies: 228
-- Data for Name: attendance_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.attendance_logs (id, user_id, date, clock_in_time, clock_out_time, status, latitude, longitude, photo_url, created_at, notes) FROM stdin;
14	9	2025-12-23	17:00:21	16:00:24.786018	Late	-1.272452	116.832462	\N	2025-12-23 16:00:21.988538	Terlambat 525 menit
13	5	2025-12-23	15:25:55	16:01:23.485398	Late	-1.272452	116.832462	\N	2025-12-23 14:25:55.572609	Terlambat 430 menit
15	12	2025-12-23	17:04:04	17:04:07	Late	-1.272452	116.832462	\N	2025-12-23 16:04:04.995847	Terlambat 529 menit
16	9	2025-12-29	08:51:33	17:00:00	Late	-1.272452	116.832462	\N	2025-12-29 07:51:33.935758	Lupa Absen Pulang (Auto-closed)
17	12	2025-12-29	09:36:06	17:00:00	Late	-1.272452	116.832462	\N	2025-12-29 08:36:06.009165	Lupa Absen Pulang (Auto-closed)
19	12	2025-12-30	08:07:26	17:00:00	On Time	-1.272452	116.832462	\N	2025-12-30 07:07:26.50099	Lupa Absen Pulang (Auto-closed)
20	12	2026-01-05	10:04:52	\N	Late	-1.272452	116.832462	\N	2026-01-05 09:04:52.530383	Terlambat 109 menit
18	9	2025-12-30	08:06:52	17:00:00	On Time	-1.272452	116.832462	\N	2025-12-30 07:06:52.902421	Lupa Absen Pulang (Auto-closed)
21	9	2026-01-07	10:02:09	17:00:00	Late	-1.272452	116.832462	\N	2026-01-07 09:02:09.509947	Auto-closed by System
22	9	2026-01-12	09:20:14	17:00:00	Late	-1.2725155437454023	116.83247879330192	\N	2026-01-12 08:20:14.901495	Auto-closed by System
23	9	2026-01-13	08:52:47	\N	Late	-1.2726740357981128	116.83252013709682	\N	2026-01-13 07:52:47.641075	Terlambat 37 menit
\.


--
-- TOC entry 5254 (class 0 OID 24732)
-- Dependencies: 238
-- Data for Name: bookings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.bookings (id, user_id, room_id, title, date, start_time, end_time, status, created_at) FROM stdin;
\.


--
-- TOC entry 5236 (class 0 OID 17037)
-- Dependencies: 220
-- Data for Name: departments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.departments (id, name) FROM stdin;
1	IT & Engineering
2	HR & GA
3	Finance
4	Marketing
5	Operasional
7	Sales
9	Baru
\.


--
-- TOC entry 5258 (class 0 OID 24771)
-- Dependencies: 242
-- Data for Name: event_attendance; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.event_attendance (id, user_id, event_id, joined_at) FROM stdin;
3	12	4	2026-01-08 13:19:34.631977
4	5	4	2026-01-08 13:19:46.401257
5	9	4	2026-01-08 13:24:21.600004
\.


--
-- TOC entry 5256 (class 0 OID 24756)
-- Dependencies: 240
-- Data for Name: events; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.events (id, title, description, date, "time", location, type, created_at) FROM stdin;
2	Buka Puasa Bersama	Acara gathering dan makan malam bersama.	2025-12-22	17:30:00	Ballroom Hotel	Opsional	2025-12-19 15:11:01.486986
3	Training Cyber Security	Pelatihan dasar keamanan data untuk karyawan.	2025-12-25	13:00:00	Zoom Meeting	Wajib	2025-12-19 15:11:01.486986
4	mindfull	\N	2026-01-08	10:00:00	Grand Senyiur	Wajib	2026-01-08 13:19:07.635087
5	baru	\N	2026-01-13	10:00:00	sini	Wajib	2026-01-12 07:34:15.200954
\.


--
-- TOC entry 5242 (class 0 OID 17107)
-- Dependencies: 226
-- Data for Name: leave_balances; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.leave_balances (id, user_id, leave_type_id, year, remaining_balance) FROM stdin;
\.


--
-- TOC entry 5248 (class 0 OID 24662)
-- Dependencies: 232
-- Data for Name: leave_requests; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.leave_requests (id, user_id, type, start_date, end_date, duration, reason, attachment_url, status, created_at, department, hr_note) FROM stdin;
7	12	Cuti Tahunan	2025-12-27	2025-12-30	4	Keluar Kota	\N	Pending	2025-12-29 09:08:24.072188	IT & Engineering	\N
8	12	Cuti Tahunan	2026-01-05	2026-01-07	3	keluar	\N	Pending	2026-01-02 19:31:27.819531	IT & Engineering	\N
\.


--
-- TOC entry 5240 (class 0 OID 17097)
-- Dependencies: 224
-- Data for Name: leave_types; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.leave_types (id, name, default_quota) FROM stdin;
1	Cuti Tahunan	12
2	Sakit	15
3	Izin Khusus	3
\.


--
-- TOC entry 5260 (class 0 OID 24800)
-- Dependencies: 244
-- Data for Name: leaves; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.leaves (id, user_id, type, start_date, end_date, reason, document_url, status, created_at) FROM stdin;
\.


--
-- TOC entry 5252 (class 0 OID 24720)
-- Dependencies: 236
-- Data for Name: meeting_rooms; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.meeting_rooms (id, name, capacity, facilities, color_code) FROM stdin;
1	Ruang Meeting Utama	20	Smart TV, Video Conference, AC	#4F46E5
2	Ruang Diskusi A	6	Whiteboard, AC	#10B981
3	Ruang Diskusi B	6	Whiteboard, AC	#F59E0B
\.


--
-- TOC entry 5262 (class 0 OID 24820)
-- Dependencies: 246
-- Data for Name: overtime; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.overtime (id, user_id, date, start_time, end_time, duration, reason, status, created_at) FROM stdin;
\.


--
-- TOC entry 5246 (class 0 OID 24642)
-- Dependencies: 230
-- Data for Name: overtime_requests; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.overtime_requests (id, user_id, date, start_time, end_time, duration, reason, attachment_url, status, created_at, department, hr_note) FROM stdin;
2	12	2025-12-20	17:00:00	20:00:00	180	Menyelesaikan Tambahan	/uploads/file-1766974031216-306655279.pdf	Pending	2025-12-29 09:06:58.030514	IT & Engineering	\N
\.


--
-- TOC entry 5264 (class 0 OID 24903)
-- Dependencies: 248
-- Data for Name: payrolls; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.payrolls (id, user_id, month, year, basic_salary, allowance_transport, allowance_meal, allowance_other, deduction_tax, deduction_insurance, deduction_other, net_salary, payment_date, status, created_at) FROM stdin;
1	12	Desember	2025	25000000.00	500000.00	4500000.00	50000.00	5000000.00	1200000.00	350000.00	23500000.00	2025-12-29	Paid	2025-12-29 12:38:36.440263
\.


--
-- TOC entry 5274 (class 0 OID 25008)
-- Dependencies: 258
-- Data for Name: projects; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.projects (id, project_code, project_name, description, status, created_at) FROM stdin;
\.


--
-- TOC entry 5250 (class 0 OID 24682)
-- Dependencies: 234
-- Data for Name: reimbursements; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.reimbursements (id, user_id, date, item, amount, category, description, attachment_url, status, created_at, department, hr_note) FROM stdin;
2	12	2025-12-20	Bensin	500000.00	Transport	Ke Berau	/uploads/file-1766974132464-93023802.png	Pending	2025-12-29 09:08:52.544692	IT & Engineering	\N
\.


--
-- TOC entry 5272 (class 0 OID 24996)
-- Dependencies: 256
-- Data for Name: ticket_categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.ticket_categories (id, name, type, created_at) FROM stdin;
1	Hardware & Laptop	ISSUE	2026-01-06 07:30:44.754048
2	Fasilitas Gedung (AC/Air)	ISSUE	2026-01-06 07:30:44.754048
3	Jaringan Internet	ISSUE	2026-01-06 07:30:44.754048
4	Perjalanan Dinas	REQUEST	2026-01-06 07:30:44.754048
6	Permintaan Barang Baru	REQUEST	2026-01-06 07:30:44.754048
\.


--
-- TOC entry 5270 (class 0 OID 24968)
-- Dependencies: 254
-- Data for Name: tickets; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tickets (id, user_id, category, priority, subject, description, status, admin_response, created_at, updated_at, asset_id, type, project_id) FROM stdin;
1	9	IT	HIGH	Wifi Lantai 2 Mati	Butuh untuk kerjaan karna wifi mati	IN_PROGRESS	OTW	2026-01-06 07:15:20.255762	2026-01-06 07:37:28.12107	\N	ISSUE	\N
2	9	Permintaan Barang Baru	LOW	PC kantor	membutuhkan upgrade pc agar pekerjaan lebih efektif dikarenkaan ngelag	OPEN	\N	2026-01-06 07:42:51.755951	2026-01-06 07:42:51.755951	\N	REQUEST	\N
3	9	Perjalanan Dinas	CRITICAL	Dinas ke Surabaya	**Detail Perjalanan:**\n📅 Tanggal: 2026-01-07 s/d 2026-01-12\n✈️ Transportasi: Pesawat\n💰 Estimasi Biaya: Rp 10.000.000\n\n**Keperluan:**\nKe surabaya untuk melakukan perjalan dinas	RESOLVED	udah di transfer	2026-01-06 08:29:41.03024	2026-01-06 08:30:43.943575	\N	REQUEST	\N
\.


--
-- TOC entry 5238 (class 0 OID 17046)
-- Dependencies: 222
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, employee_id, full_name, email, password, role, manager_id, device_id, is_active, created_at, foto_url, no_hp, alamat, nik, department, access_rights, fingerprint_id) FROM stdin;
9	SUPER-001	Super Administrator	superadmin@kantor.com	123456	Super Admin	\N	\N	t	2025-12-23 14:54:13.690444	\N	\N	\N	0000000000	IT & Engineering	{view_dashboard,view_attendance,manage_employees,manage_departments,create_payroll,approve_requests,manage_access,create_attendance,create_overtime,create_reimbursement,view_own_payslip,create_meeting,manage_events,create_leave,view_all_payrolls,view_assets,manage_assets,create_asset_request,approve_asset_request}	\N
12	SIBPP-010	kevin	kevin@sibpp.co.id	$2b$10$lSulItuQynd2jZ8125Hv0OFBZwJO1oTdI2qGEzbS5VxNm7ON9FGk2	Staff	\N	\N	t	2025-12-23 15:33:36.744107	\N	0812839	yes	647572833	IT & Engineering	{view_dashboard,create_leave,create_overtime,create_reimbursement,view_own_payslip,view_overtime,view_leaves,create_attendance,view_assets,create_asset_request,create_ticket,view_all_tickets}	\N
5	SIBPP-001	Super Admin HR	hr@perusahaan.com	$2b$10$BsV9vQ7vqt12hQUFuhS3h.l/VtpXrcwm8C.ix2wjr3hIsIwOq9gUe	HR	\N	\N	t	2025-12-23 13:31:50.987018	\N	\N	\N	9999999999	HRGA	{view_dashboard,view_leaves,view_overtime,manage_employees,manage_payrolls,approve_requests,manage_events,view_own_payslip,create_meeting,create_reimbursement,create_attendance,create_leave,create_overtime,view_attendance,manage_departments,create_payroll,view_all_payrolls}	\N
13	SIBPP-011	Vinci	vinci@sibpp.co.id	$2b$10$8EXlocf60txJFHiB6s2HNuqAeqc9IP.WmTJ/5UmtM.7lrEZLczSWG	Staff	\N	\N	t	2025-12-29 14:45:40.23808	\N	\N	\N	6457283123	Finance	{view_dashboard,create_attendance,create_leave,view_own_payslip,create_reimbursement,create_overtime}	\N
\.


--
-- TOC entry 5300 (class 0 OID 0)
-- Dependencies: 251
-- Name: asset_requests_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.asset_requests_id_seq', 6, true);


--
-- TOC entry 5301 (class 0 OID 0)
-- Dependencies: 249
-- Name: assets_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.assets_id_seq', 3, true);


--
-- TOC entry 5302 (class 0 OID 0)
-- Dependencies: 227
-- Name: attendance_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.attendance_logs_id_seq', 23, true);


--
-- TOC entry 5303 (class 0 OID 0)
-- Dependencies: 237
-- Name: bookings_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.bookings_id_seq', 1, true);


--
-- TOC entry 5304 (class 0 OID 0)
-- Dependencies: 219
-- Name: departments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.departments_id_seq', 9, true);


--
-- TOC entry 5305 (class 0 OID 0)
-- Dependencies: 241
-- Name: event_attendance_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.event_attendance_id_seq', 5, true);


--
-- TOC entry 5306 (class 0 OID 0)
-- Dependencies: 239
-- Name: events_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.events_id_seq', 5, true);


--
-- TOC entry 5307 (class 0 OID 0)
-- Dependencies: 225
-- Name: leave_balances_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.leave_balances_id_seq', 1, false);


--
-- TOC entry 5308 (class 0 OID 0)
-- Dependencies: 231
-- Name: leave_requests_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.leave_requests_id_seq', 8, true);


--
-- TOC entry 5309 (class 0 OID 0)
-- Dependencies: 223
-- Name: leave_types_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.leave_types_id_seq', 3, true);


--
-- TOC entry 5310 (class 0 OID 0)
-- Dependencies: 243
-- Name: leaves_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.leaves_id_seq', 1, true);


--
-- TOC entry 5311 (class 0 OID 0)
-- Dependencies: 235
-- Name: meeting_rooms_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.meeting_rooms_id_seq', 3, true);


--
-- TOC entry 5312 (class 0 OID 0)
-- Dependencies: 245
-- Name: overtime_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.overtime_id_seq', 1, true);


--
-- TOC entry 5313 (class 0 OID 0)
-- Dependencies: 229
-- Name: overtime_requests_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.overtime_requests_id_seq', 2, true);


--
-- TOC entry 5314 (class 0 OID 0)
-- Dependencies: 247
-- Name: payrolls_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.payrolls_id_seq', 1, true);


--
-- TOC entry 5315 (class 0 OID 0)
-- Dependencies: 257
-- Name: projects_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.projects_id_seq', 1, false);


--
-- TOC entry 5316 (class 0 OID 0)
-- Dependencies: 233
-- Name: reimbursements_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.reimbursements_id_seq', 2, true);


--
-- TOC entry 5317 (class 0 OID 0)
-- Dependencies: 255
-- Name: ticket_categories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.ticket_categories_id_seq', 6, true);


--
-- TOC entry 5318 (class 0 OID 0)
-- Dependencies: 253
-- Name: tickets_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.tickets_id_seq', 3, true);


--
-- TOC entry 5319 (class 0 OID 0)
-- Dependencies: 221
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 13, true);


--
-- TOC entry 5060 (class 2606 OID 24956)
-- Name: asset_requests asset_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asset_requests
    ADD CONSTRAINT asset_requests_pkey PRIMARY KEY (id);


--
-- TOC entry 5058 (class 2606 OID 24943)
-- Name: assets assets_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assets
    ADD CONSTRAINT assets_pkey PRIMARY KEY (id);


--
-- TOC entry 5034 (class 2606 OID 24635)
-- Name: attendance_logs attendance_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendance_logs
    ADD CONSTRAINT attendance_logs_pkey PRIMARY KEY (id);


--
-- TOC entry 5044 (class 2606 OID 24744)
-- Name: bookings bookings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bookings
    ADD CONSTRAINT bookings_pkey PRIMARY KEY (id);


--
-- TOC entry 5020 (class 2606 OID 17044)
-- Name: departments departments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT departments_pkey PRIMARY KEY (id);


--
-- TOC entry 5048 (class 2606 OID 24778)
-- Name: event_attendance event_attendance_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_attendance
    ADD CONSTRAINT event_attendance_pkey PRIMARY KEY (id);


--
-- TOC entry 5050 (class 2606 OID 24780)
-- Name: event_attendance event_attendance_user_id_event_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_attendance
    ADD CONSTRAINT event_attendance_user_id_event_id_key UNIQUE (user_id, event_id);


--
-- TOC entry 5046 (class 2606 OID 24769)
-- Name: events events_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.events
    ADD CONSTRAINT events_pkey PRIMARY KEY (id);


--
-- TOC entry 5032 (class 2606 OID 17115)
-- Name: leave_balances leave_balances_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leave_balances
    ADD CONSTRAINT leave_balances_pkey PRIMARY KEY (id);


--
-- TOC entry 5038 (class 2606 OID 24675)
-- Name: leave_requests leave_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leave_requests
    ADD CONSTRAINT leave_requests_pkey PRIMARY KEY (id);


--
-- TOC entry 5030 (class 2606 OID 17105)
-- Name: leave_types leave_types_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leave_types
    ADD CONSTRAINT leave_types_pkey PRIMARY KEY (id);


--
-- TOC entry 5052 (class 2606 OID 24813)
-- Name: leaves leaves_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leaves
    ADD CONSTRAINT leaves_pkey PRIMARY KEY (id);


--
-- TOC entry 5042 (class 2606 OID 24730)
-- Name: meeting_rooms meeting_rooms_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.meeting_rooms
    ADD CONSTRAINT meeting_rooms_pkey PRIMARY KEY (id);


--
-- TOC entry 5054 (class 2606 OID 24833)
-- Name: overtime overtime_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.overtime
    ADD CONSTRAINT overtime_pkey PRIMARY KEY (id);


--
-- TOC entry 5036 (class 2606 OID 24655)
-- Name: overtime_requests overtime_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.overtime_requests
    ADD CONSTRAINT overtime_requests_pkey PRIMARY KEY (id);


--
-- TOC entry 5056 (class 2606 OID 24922)
-- Name: payrolls payrolls_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payrolls
    ADD CONSTRAINT payrolls_pkey PRIMARY KEY (id);


--
-- TOC entry 5066 (class 2606 OID 25020)
-- Name: projects projects_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.projects
    ADD CONSTRAINT projects_pkey PRIMARY KEY (id);


--
-- TOC entry 5068 (class 2606 OID 25022)
-- Name: projects projects_project_code_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.projects
    ADD CONSTRAINT projects_project_code_key UNIQUE (project_code);


--
-- TOC entry 5040 (class 2606 OID 24695)
-- Name: reimbursements reimbursements_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reimbursements
    ADD CONSTRAINT reimbursements_pkey PRIMARY KEY (id);


--
-- TOC entry 5064 (class 2606 OID 25005)
-- Name: ticket_categories ticket_categories_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ticket_categories
    ADD CONSTRAINT ticket_categories_pkey PRIMARY KEY (id);


--
-- TOC entry 5062 (class 2606 OID 24983)
-- Name: tickets tickets_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_pkey PRIMARY KEY (id);


--
-- TOC entry 5022 (class 2606 OID 17066)
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- TOC entry 5024 (class 2606 OID 24895)
-- Name: users users_employee_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_employee_id_key UNIQUE (employee_id);


--
-- TOC entry 5026 (class 2606 OID 24846)
-- Name: users users_nik_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_nik_key UNIQUE (nik);


--
-- TOC entry 5028 (class 2606 OID 17062)
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- TOC entry 5083 (class 2606 OID 24962)
-- Name: asset_requests asset_requests_asset_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asset_requests
    ADD CONSTRAINT asset_requests_asset_id_fkey FOREIGN KEY (asset_id) REFERENCES public.assets(id) ON DELETE CASCADE;


--
-- TOC entry 5084 (class 2606 OID 24957)
-- Name: asset_requests asset_requests_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.asset_requests
    ADD CONSTRAINT asset_requests_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- TOC entry 5072 (class 2606 OID 24636)
-- Name: attendance_logs attendance_logs_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendance_logs
    ADD CONSTRAINT attendance_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- TOC entry 5076 (class 2606 OID 24750)
-- Name: bookings bookings_room_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bookings
    ADD CONSTRAINT bookings_room_id_fkey FOREIGN KEY (room_id) REFERENCES public.meeting_rooms(id);


--
-- TOC entry 5077 (class 2606 OID 24745)
-- Name: bookings bookings_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bookings
    ADD CONSTRAINT bookings_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- TOC entry 5078 (class 2606 OID 24840)
-- Name: event_attendance event_attendance_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_attendance
    ADD CONSTRAINT event_attendance_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.events(id) ON DELETE CASCADE;


--
-- TOC entry 5079 (class 2606 OID 24781)
-- Name: event_attendance event_attendance_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_attendance
    ADD CONSTRAINT event_attendance_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- TOC entry 5070 (class 2606 OID 17121)
-- Name: leave_balances leave_balances_leave_type_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leave_balances
    ADD CONSTRAINT leave_balances_leave_type_id_fkey FOREIGN KEY (leave_type_id) REFERENCES public.leave_types(id);


--
-- TOC entry 5071 (class 2606 OID 17116)
-- Name: leave_balances leave_balances_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leave_balances
    ADD CONSTRAINT leave_balances_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- TOC entry 5074 (class 2606 OID 24676)
-- Name: leave_requests leave_requests_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leave_requests
    ADD CONSTRAINT leave_requests_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- TOC entry 5080 (class 2606 OID 24814)
-- Name: leaves leaves_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leaves
    ADD CONSTRAINT leaves_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- TOC entry 5073 (class 2606 OID 24656)
-- Name: overtime_requests overtime_requests_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.overtime_requests
    ADD CONSTRAINT overtime_requests_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- TOC entry 5081 (class 2606 OID 24834)
-- Name: overtime overtime_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.overtime
    ADD CONSTRAINT overtime_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- TOC entry 5082 (class 2606 OID 24923)
-- Name: payrolls payrolls_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payrolls
    ADD CONSTRAINT payrolls_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- TOC entry 5075 (class 2606 OID 24696)
-- Name: reimbursements reimbursements_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reimbursements
    ADD CONSTRAINT reimbursements_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- TOC entry 5085 (class 2606 OID 24989)
-- Name: tickets tickets_asset_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_asset_id_fkey FOREIGN KEY (asset_id) REFERENCES public.assets(id) ON DELETE SET NULL;


--
-- TOC entry 5086 (class 2606 OID 25023)
-- Name: tickets tickets_project_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_project_id_fkey FOREIGN KEY (project_id) REFERENCES public.projects(id) ON DELETE SET NULL;


--
-- TOC entry 5087 (class 2606 OID 24984)
-- Name: tickets tickets_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- TOC entry 5069 (class 2606 OID 17072)
-- Name: users users_manager_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_manager_id_fkey FOREIGN KEY (manager_id) REFERENCES public.users(id);


-- Completed on 2026-01-20 09:12:17

--
-- PostgreSQL database dump complete
--

\unrestrict ejm5x1w6C5EGrI4hPpxdtpgbmUmA1b2ohEwhuGhlD0SKpgUx7gPeTbGf5flmT7S

