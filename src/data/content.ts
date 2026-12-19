export type StageId = 0 | 1 | 2 | 3;
export type InteractionMode = 'guided' | 'free';
export type DatabaseTab = 'tables' | 'dependencies' | 'diagram' | 'anomalies';
export type AnomalyType = 'update' | 'insert' | 'delete';
export type DependencyStatus = 'ok' | 'partial' | 'transitive' | 'multivalued';

export interface AttributeDef {
  id: string;
  name: string;
  sqlType: string;
  definition: string;
  dependsOnLabel: string;
  samplePreview: string;
  isMultiValued?: boolean;
}

export const ATTRIBUTE_DEFS: Record<string, AttributeDef> = {
  OrderID: {
    id: 'OrderID',
    name: 'OrderID',
    sqlType: 'VARCHAR(10)',
    definition: 'Unique code for one customer order (e.g. O1, O2).',
    dependsOnLabel: 'Primary identifier for an order',
    samplePreview: 'O1, O2, O3, O4, O5',
  },
  OrderDate: {
    id: 'OrderDate',
    name: 'OrderDate',
    sqlType: 'DATE',
    definition: 'Calendar date when the order was placed in the Kampala shop.',
    dependsOnLabel: 'Depends only on OrderID',
    samplePreview: '2026-03-01 .. 2026-03-07',
  },
  CustomerID: {
    id: 'CustomerID',
    name: 'CustomerID',
    sqlType: 'VARCHAR(10)',
    definition: 'Stable unique code for each customer (C1 Aisha, C2 Brian, C3 Carol).',
    dependsOnLabel: 'Primary identifier for a customer (Orders reference it via OrderID)',
    samplePreview: 'C1, C2, C3',
  },
  CustomerName: {
    id: 'CustomerName',
    name: 'CustomerName',
    sqlType: 'VARCHAR(60)',
    definition: 'Name of the buyer (Aisha, Brian, Carol).',
    dependsOnLabel: 'Depends on CustomerID (or OrderID -> Customer in 2NF)',
    samplePreview: 'Aisha, Brian, Carol',
  },
  CustomerCity: {
    id: 'CustomerCity',
    name: 'CustomerCity',
    sqlType: 'VARCHAR(60)',
    definition: 'City where the customer lives (Kampala or Jinja).',
    dependsOnLabel: 'Depends on Customer (transitive from OrderID via Customer)',
    samplePreview: 'Kampala, Jinja',
  },
  CustomerPhones: {
    id: 'CustomerPhones',
    name: 'CustomerPhones',
    sqlType: 'TEXT',
    definition: 'Crammed list of phone numbers in a single cell — violates 1NF!',
    dependsOnLabel: 'Multi-valued repeating group (belongs in CustomerPhone rows)',
    samplePreview: '0771000111, 0752000222',
    isMultiValued: true,
  },
  Phone: {
    id: 'Phone',
    name: 'Phone',
    sqlType: 'VARCHAR(20)',
    definition: 'One single atomic mobile phone number per slot.',
    dependsOnLabel: 'Part of composite key (Customer + Phone) in CustomerPhone',
    samplePreview: '0771000111, 0752000222',
  },
  Items: {
    id: 'Items',
    name: 'Items',
    sqlType: 'TEXT',
    definition: 'Crammed bag of multiple products, prices, and quantities in one cell!',
    dependsOnLabel: 'Repeating group — must be unpacked into OrderLines rows',
    samplePreview: 'Pen x10 @1500; Notebook x2 @3500',
    isMultiValued: true,
  },
  ProductID: {
    id: 'ProductID',
    name: 'ProductID',
    sqlType: 'VARCHAR(10)',
    definition: 'Unique code for each school supply item (P1..P4).',
    dependsOnLabel: 'Primary identifier for a product',
    samplePreview: 'P1, P2, P3, P4',
  },
  ProductName: {
    id: 'ProductName',
    name: 'ProductName',
    sqlType: 'VARCHAR(60)',
    definition: 'Item label (Pen, Ruler, Notebook, Calculator).',
    dependsOnLabel: 'Depends ONLY on ProductID',
    samplePreview: 'Pen, Ruler, Notebook, Calculator',
  },
  UnitPrice: {
    id: 'UnitPrice',
    name: 'UnitPrice',
    sqlType: 'INT',
    definition: 'Price of one unit in Ugandan Shillings (UGX).',
    dependsOnLabel: 'Depends ONLY on ProductID',
    samplePreview: '1500, 2000, 3500, 25000 UGX',
  },
  Qty: {
    id: 'Qty',
    name: 'Qty',
    sqlType: 'INT',
    definition: 'Quantity of a specific product bought on a specific order.',
    dependsOnLabel: 'Depends on the WHOLE composite key (OrderID, ProductID)',
    samplePreview: '10, 2, 5, 1, 4, 20',
  },
};

export interface StageGuide {
  id: StageId;
  shortLabel: string;
  title: string;
  plainRule: string;
  formalRule: string;
  whyItMatters: string;
  actionPrompt: string;
  hint: string;
}

export const STAGES: StageGuide[] = [
  {
    id: 0,
    shortLabel: 'Unnormalized',
    title: 'Stage 0: Unnormalized (0NF)',
    plainRule: 'Everything is stuffed onto one giant shelf — bags inside slots, lists inside single boxes.',
    formalRule: 'Unnormalized Form (UNF): contains repeating groups and multi-valued attributes in single cells.',
    whyItMatters:
      'When multiple items and phone numbers are jammed into one text cell, the database cannot reliably sum quantities, enforce a price change in one place, or look up a single product without text parsing.',
    actionPrompt: 'Find the 3 problems hiding in this messy shelf. Tap each one.',
    hint: 'Tap Aisha’s two-number CustomerPhones cell, the crammed Items list, and a repeated city like Kampala (in the table or on the 3D crates).',
  },
  {
    id: 1,
    shortLabel: '1NF',
    title: 'Stage 1: First Normal Form (1NF)',
    plainRule: 'One value per slot. Never cram a list into one cell.',
    formalRule: 'First Normal Form (1NF): every cell holds an atomic value, with no repeating lists and a primary key.',
    whyItMatters:
      'Splitting crammed lists into separate rows lets you count Pens, sort dates, and sum UGX totals cleanly.',
    actionPrompt: 'Drag the crammed "Items" crate onto the OrderLines Unpack Bay and drag "CustomerPhones" onto the CustomerPhone shelf.',
    hint: 'Drag the orange Items crate to the green Unpack Bay. Drag CustomerPhones onto the CustomerPhone shelf.',
  },
  {
    id: 2,
    shortLabel: '2NF',
    title: 'Stage 2: Second Normal Form (2NF)',
    plainRule: 'Every column on a shelf must depend on the WHOLE key, not just half.',
    formalRule: 'Second Normal Form (2NF): table is in 1NF and has no partial dependency on a composite key.',
    whyItMatters:
      'If Pen’s price sits on OrderLines, changing Pen from 1,500 to 1,800 UGX means editing many rows — miss one and receipts disagree.',
    actionPrompt: 'Move ProductName and UnitPrice to Products (ProductID), and move OrderDate, CustomerName, CustomerCity to Orders (OrderID). Keep Qty on OrderLines.',
    hint: 'Amber arrows point to only half the key. Move ProductName and UnitPrice to Products. Move OrderDate, CustomerName, and CustomerCity to Orders.',
  },
  {
    id: 3,
    shortLabel: '3NF',
    title: 'Stage 3: Third Normal Form (3NF)',
    plainRule: 'Every column must depend only on the key, never by piggybacking on another detail.',
    formalRule: 'Third Normal Form (3NF): table is in 2NF and has no transitive dependency between non-key columns.',
    whyItMatters:
      'Aisha’s city (Kampala) describes Aisha, not Order O1! Storing CustomerCity on every Order repeats Kampala and loses it if an order is deleted.',
    actionPrompt: 'Drag CustomerName and CustomerCity off Orders onto Customers so OrderID -> CustomerID -> CustomerCity is cleanly split.',
    hint: 'Red chain arrows show a piggyback link from Orders. Drag CustomerName and CustomerCity onto Customers.',
  },
];

export interface TermDef {
  key: string;
  label: string;
  definition: string;
  glossaryId: string;
}

export const TERM_DEFS: Record<string, TermDef> = {
  'primary key': {
    key: 'primary key',
    label: 'primary key',
    definition: 'a column (or pair) that is unique for every row, like a receipt number',
    glossaryId: 'pk',
  },
  'composite key': {
    key: 'composite key',
    label: 'composite key',
    definition: 'a key made of two columns together, like order number plus product, because one alone repeats',
    glossaryId: 'composite',
  },
  'foreign key': {
    key: 'foreign key',
    label: 'foreign key',
    definition: 'a column that points to the primary key on another shelf to link matching rows',
    glossaryId: 'fk',
  },
  'atomic value': {
    key: 'atomic value',
    label: 'atomic value',
    definition: 'one single value in one slot, never a list or bundle',
    glossaryId: 'atomic',
  },
  'partial dependency': {
    key: 'partial dependency',
    label: 'partial dependency',
    definition: 'a detail that depends on only half of a two-part key instead of the whole key',
    glossaryId: 'partial',
  },
  'transitive dependency': {
    key: 'transitive dependency',
    label: 'transitive dependency',
    definition: 'a detail that piggybacks on another detail instead of pointing straight to the key',
    glossaryId: 'transitive',
  },
  redundancy: {
    key: 'redundancy',
    label: 'redundancy',
    definition: 'storing the exact same fact repeatedly across multiple rows',
    glossaryId: 'redundancy',
  },
  anomaly: {
    key: 'anomaly',
    label: 'anomaly',
    definition: 'a bug where editing, adding, or deleting one row breaks or loses another fact',
    glossaryId: 'anomaly',
  },
  'unpack bay': {
    key: 'unpack bay',
    label: 'Unpack Bay',
    definition: 'the green spot where one crammed crate is split into one-value-per-slot boxes',
    glossaryId: 'atomic',
  },
};

export type Stage0ProblemId = 'p1' | 'p2' | 'p3';

export const STAGE0_PROBLEMS: Record<
  Stage0ProblemId,
  { id: Stage0ProblemId; shortLabel: string; explanation: string; targetAttr: string }
> = {
  p1: {
    id: 'p1',
    shortLabel: 'Two phones in one cell',
    explanation: "One slot, two facts. You can't search or count them cleanly.",
    targetAttr: 'CustomerPhones',
  },
  p2: {
    id: 'p2',
    shortLabel: 'Items list in one slot',
    explanation: "A list jammed in one slot. You can't total quantities.",
    targetAttr: 'Items',
  },
  p3: {
    id: 'p3',
    shortLabel: 'Repeated city & name',
    explanation: 'Same fact stored again and again. Change it once and the other copies go stale.',
    targetAttr: 'CustomerCity',
  },
};

export interface GlossaryItem {
  id: string;
  term: string;
  plainDefinition: string;
  warehouseAnalogy: string;
  highlightTarget: { type: 'shelf' | 'crate' | 'fk' | 'problem'; name: string };
}

export const GLOSSARY_ITEMS: GlossaryItem[] = [
  {
    id: 'pk',
    term: 'Primary Key (PK)',
    plainDefinition: 'A column (or group of columns) that uniquely identifies every row in a table and can never be empty.',
    warehouseAnalogy: 'The glowing Gold Key Plate bolted to the front of a shelf.',
    highlightTarget: { type: 'crate', name: 'OrderID' },
  },
  {
    id: 'fk',
    term: 'Foreign Key (FK)',
    plainDefinition: 'A column in one table that points to the Primary Key of another table to link related records.',
    warehouseAnalogy: 'The animated blue rope tying an attribute crate to a Gold Key Plate on another shelf.',
    highlightTarget: { type: 'fk', name: 'ProductID' },
  },
  {
    id: 'composite',
    term: 'Composite Key',
    plainDefinition: 'A Primary Key made of two or more columns combined because one column alone is not unique.',
    warehouseAnalogy: 'A TWO-part interlocking Gold Key Plate like (OrderID, ProductID) on OrderLines.',
    highlightTarget: { type: 'shelf', name: 'OrderLines' },
  },
  {
    id: 'atomic',
    term: 'Atomic Value',
    plainDefinition: 'A single, indivisible piece of data in one table cell — never a comma-separated list or bundle.',
    warehouseAnalogy: 'One neat small box per shelf slot instead of a crammed bag.',
    highlightTarget: { type: 'crate', name: 'Items' },
  },
  {
    id: 'fd',
    term: 'Functional Dependency',
    plainDefinition: 'Written A -> B: knowing the value of A uniquely tells you the value of B.',
    warehouseAnalogy: 'Glowing Dependency Lens arrows showing which key crate controls a detail crate.',
    highlightTarget: { type: 'crate', name: 'UnitPrice' },
  },
  {
    id: 'partial',
    term: 'Partial Dependency',
    plainDefinition: 'In a table with a composite key, a column depends on only PART of the key instead of the whole key (violates 2NF).',
    warehouseAnalogy: 'An amber arrow pointing to only half of a two-part Gold Key Plate (e.g., ProductName -> ProductID only).',
    highlightTarget: { type: 'crate', name: 'ProductName' },
  },
  {
    id: 'transitive',
    term: 'Transitive Dependency',
    plainDefinition: 'A non-key column depends on another non-key column instead of directly on the Primary Key (violates 3NF).',
    warehouseAnalogy: 'A red chain of arrows: OrderID -> CustomerName -> CustomerCity.',
    highlightTarget: { type: 'crate', name: 'CustomerCity' },
  },
  {
    id: 'redundancy',
    term: 'Redundancy',
    plainDefinition: 'Storing the exact same descriptive fact repeatedly across multiple rows, wasting space and risking mismatches.',
    warehouseAnalogy: 'Red-tinted repeated boxes stacked across slots that merge into one clean shelf when normalized.',
    highlightTarget: { type: 'problem', name: 'CustomerCity' },
  },
  {
    id: 'anomaly',
    term: 'Anomaly (Update / Insert / Delete)',
    plainDefinition: 'A bug caused by unnormalized tables where editing, adding, or deleting one fact breaks or loses other facts.',
    warehouseAnalogy: 'Test all three in the Anomaly Lab to watch boxes clash, block, or vanish before 3NF.',
    highlightTarget: { type: 'shelf', name: 'Products' },
  },
];

export interface MasteryQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  conceptLabel: string;
  reviewTarget: {
    stage: StageId;
    glossaryId?: string;
  };
}

export const MASTERY_QUESTIONS: MasteryQuestion[] = [
  {
    id: 'q1',
    prompt: 'In Stage 0 (ShopData), Aisha’s row has "0771000111, 0752000222" inside one CustomerPhones cell. Which normal form fixes this?',
    options: [
      'First Normal Form (1NF) — one atomic value per slot',
      'Second Normal Form (2NF) — remove partial dependencies',
      'Third Normal Form (3NF) — remove transitive dependencies',
      'None — lists inside cells are valid in 3NF',
    ],
    correctIndex: 0,
    explanation: '1NF requires every cell to hold a single atomic value with no repeating groups or multi-valued lists.',
    conceptLabel: '1NF: One value per slot',
    reviewTarget: { stage: 1, glossaryId: 'atomic' },
  },
  {
    id: 'q2',
    prompt: 'On the 1NF OrderLines shelf with composite key (OrderID, ProductID), why does UnitPrice violate 2NF?',
    options: [
      'UnitPrice is a number in UGX',
      'UnitPrice depends only on ProductID (part of the key), not on OrderID',
      'UnitPrice depends on Qty',
      'OrderID is a foreign key',
    ],
    correctIndex: 1,
    explanation: 'A Pen costs 1,500 UGX regardless of which OrderID bought it — that is a partial dependency on ProductID.',
    conceptLabel: '2NF: Partial dependency',
    reviewTarget: { stage: 2, glossaryId: 'partial' },
  },
  {
    id: 'q3',
    prompt: 'Which attribute legitimately stays on OrderLines in 2NF and 3NF because it depends on BOTH OrderID and ProductID together?',
    options: ['OrderDate', 'ProductName', 'Qty', 'CustomerCity'],
    correctIndex: 2,
    explanation: 'Qty (how many Pens or Notebooks were bought in a specific order) needs both OrderID and ProductID to be determined.',
    conceptLabel: 'Whole composite key dependency',
    reviewTarget: { stage: 2, glossaryId: 'composite' },
  },
  {
    id: 'q4',
    prompt: 'In 2NF, Orders(OrderID, OrderDate, CustomerName, CustomerCity) still has a problem. What is the transitive chain?',
    options: [
      'OrderID -> OrderDate -> ProductID',
      'OrderID -> CustomerID/CustomerName -> CustomerCity',
      'ProductID -> Qty -> OrderDate',
      'Phone -> CustomerCity -> OrderID',
    ],
    correctIndex: 1,
    explanation: 'CustomerCity depends on the Customer, who is linked to the Order. Moving customer fields to Customers fixes 3NF.',
    conceptLabel: '3NF: Transitive dependency chain',
    reviewTarget: { stage: 3, glossaryId: 'transitive' },
  },
  {
    id: 'q5',
    prompt: 'Suppose you want to add a brand-new product (Stapler, 5,000 UGX) before anyone orders it. Which stage prevents the Insert Anomaly?',
    options: [
      'Stage 0 (ShopData) only',
      'Stage 1 (1NF) OrderLines',
      'Stage 2 (2NF) or Stage 3 (3NF) with a separate Products shelf',
      'None of the stages allow adding unsold products',
    ],
    correctIndex: 2,
    explanation: 'Once Products has its own shelf keyed by ProductID (from 2NF onward), you can insert Stapler without needing an OrderID.',
    conceptLabel: 'Insert Anomaly prevention',
    reviewTarget: { stage: 2, glossaryId: 'anomaly' },
  },
  {
    id: 'q6',
    prompt: 'If Order O3 (the only order with a Calculator) is deleted in Stage 3 (3NF), what happens to Calculator (P4, 25,000 UGX)?',
    options: [
      'Calculator is deleted from the entire database',
      'Calculator remains safely stored on the Products shelf',
      'Brian’s order O2 changes into a Calculator',
      'CustomerPhone loses Aisha’s phone numbers',
    ],
    correctIndex: 1,
    explanation: 'Because Products is separated from OrderLines and Orders, deleting Order O3 never deletes the product catalog record.',
    conceptLabel: 'Delete Anomaly protection',
    reviewTarget: { stage: 2, glossaryId: 'anomaly' },
  },
  {
    id: 'q7',
    prompt: 'A library tracks Loans(BookID, MemberID, Title, DueDate). Which column breaks 2NF and why?',
    options: [
      'Title — it depends only on BookID, not the whole key (BookID, MemberID)',
      'DueDate — dates cannot stay in a Loans table',
      'MemberID — members can only borrow one book ever',
      'BookID — keys cannot repeat in a Loans table',
    ],
    correctIndex: 0,
    explanation: 'The book Title stays the same no matter which member borrows it. It depends on half the key (BookID), breaking 2NF.',
    conceptLabel: '2NF transfer: Library Loans',
    reviewTarget: { stage: 2, glossaryId: 'partial' },
  },
  {
    id: 'q8',
    prompt: 'A school table Students(StudentID, Name, CourseCode, CourseTitle) puts a list of courses in one cell. Which normal form is broken?',
    options: [
      'First Normal Form (1NF) — lists in one cell break single-value slots',
      'Second Normal Form (2NF) — only applies to single-value cells',
      'Third Normal Form (3NF) — lists are fine until 3NF',
      'None — lists inside one cell are standard design',
    ],
    correctIndex: 0,
    explanation: '1NF forbids lists inside a single cell. Each course needs its own row instead of cramming multiple courses together.',
    conceptLabel: '1NF transfer: Course lists',
    reviewTarget: { stage: 1, glossaryId: 'atomic' },
  },
  {
    id: 'q9',
    prompt: 'In Employees(EmpID, DeptID, DeptName), which chain is the transitive dependency?',
    options: [
      'EmpID -> DeptID -> DeptName',
      'DeptName -> EmpID -> DeptID',
      'DeptID -> EmpID -> DeptName',
      'EmpID -> EmpID -> DeptName',
    ],
    correctIndex: 0,
    explanation: 'DeptName depends on DeptID, not directly on EmpID. Move DeptName onto a Departments shelf to reach 3NF.',
    conceptLabel: '3NF transfer: Employees & Departments',
    reviewTarget: { stage: 3, glossaryId: 'transitive' },
  },
  {
    id: 'q10',
    prompt: 'What is the right primary key for Enrolment(StudentID, CourseCode, Grade) when students take many courses?',
    options: [
      '(StudentID, CourseCode)',
      'StudentID alone',
      'Grade alone',
      '(CourseCode, Grade)',
    ],
    correctIndex: 0,
    explanation: 'One student appears in many rows, and one course has many students. Together (StudentID, CourseCode) picks one unique grade.',
    conceptLabel: 'Composite key transfer: Enrolment',
    reviewTarget: { stage: 1, glossaryId: 'composite' },
  },
  {
    id: 'q11',
    prompt: 'True or false: "3NF removes ALL repeated values."',
    options: [
      'False — foreign key codes still repeat across rows to link shelves',
      'True — no value may ever appear twice in any column',
      'True — 3NF deletes all IDs so nothing repeats',
      'False — 3NF keeps full names and cities copied on every order',
    ],
    correctIndex: 0,
    explanation: '3NF removes repeated descriptive facts like cities and prices. Foreign keys like C1 or P1 still repeat on purpose to link rows.',
    conceptLabel: '3NF myth: Foreign keys still repeat',
    reviewTarget: { stage: 3, glossaryId: 'fk' },
  },
  {
    id: 'q12',
    prompt: 'A school stores ClassRooms(ClassID, Subject, TeacherID, TeacherName). Deleting the only Music class wipes out Mr. Kato’s teacher record. What bug is this?',
    options: [
      'Delete anomaly — erasing one row loses another unrelated fact',
      'Update anomaly — changing a subject breaks the key',
      'Insert anomaly — no new music class can be added',
      'Composite key error — Subject must be part of the key',
    ],
    correctIndex: 0,
    explanation: 'Because Mr. Kato only existed inside that class row, deleting the class erased him. Separate Teachers onto its own shelf.',
    conceptLabel: 'Delete anomaly transfer: Teachers',
    reviewTarget: { stage: 2, glossaryId: 'anomaly' },
  },
];
