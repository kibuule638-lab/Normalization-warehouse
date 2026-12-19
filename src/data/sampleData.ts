export interface CustomerRecord {
  CustomerID: string;
  CustomerName: string;
  CustomerCity: string;
  phones: string[];
}

export interface ProductRecord {
  ProductID: string;
  ProductName: string;
  UnitPrice: number;
}

export interface OrderLineSeed {
  ProductID: string;
  Qty: number;
}

export interface OrderRecord {
  OrderID: string;
  OrderDate: string;
  CustomerID: string;
  lines: OrderLineSeed[];
}

export const CUSTOMERS: CustomerRecord[] = [
  { CustomerID: 'C1', CustomerName: 'Aisha', CustomerCity: 'Kampala', phones: ['0771000111', '0752000222'] },
  { CustomerID: 'C2', CustomerName: 'Brian', CustomerCity: 'Jinja', phones: ['0700333444'] },
  { CustomerID: 'C3', CustomerName: 'Carol', CustomerCity: 'Kampala', phones: ['0782555666'] },
];

export const PRODUCTS: ProductRecord[] = [
  { ProductID: 'P1', ProductName: 'Pen', UnitPrice: 1500 },
  { ProductID: 'P2', ProductName: 'Ruler', UnitPrice: 2000 },
  { ProductID: 'P3', ProductName: 'Notebook', UnitPrice: 3500 },
  { ProductID: 'P4', ProductName: 'Calculator', UnitPrice: 25000 },
];

export const ORDERS: OrderRecord[] = [
  {
    OrderID: 'O1',
    OrderDate: '2026-03-01',
    CustomerID: 'C1',
    lines: [
      { ProductID: 'P1', Qty: 10 },
      { ProductID: 'P3', Qty: 2 },
    ],
  },
  {
    OrderID: 'O2',
    OrderDate: '2026-03-02',
    CustomerID: 'C2',
    lines: [{ ProductID: 'P2', Qty: 5 }],
  },
  {
    OrderID: 'O3',
    OrderDate: '2026-03-04',
    CustomerID: 'C1',
    lines: [
      { ProductID: 'P4', Qty: 1 },
      { ProductID: 'P1', Qty: 5 },
    ],
  },
  {
    OrderID: 'O4',
    OrderDate: '2026-03-05',
    CustomerID: 'C3',
    lines: [
      { ProductID: 'P3', Qty: 4 },
      { ProductID: 'P2', Qty: 2 },
    ],
  },
  {
    OrderID: 'O5',
    OrderDate: '2026-03-07',
    CustomerID: 'C2',
    lines: [{ ProductID: 'P1', Qty: 20 }],
  },
];
