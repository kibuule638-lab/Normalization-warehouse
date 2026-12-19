import {
  CUSTOMERS,
  CustomerRecord,
  ORDERS,
  PRODUCTS,
  ProductRecord,
} from './sampleData';
import {
  ATTRIBUTE_DEFS,
  AnomalyType,
  DependencyStatus,
  StageId,
} from './content';

export * from './sampleData';
export * from './content';

export interface ShelfState {
  id: string;
  name: string;
  position: [number, number, number];
  pkCrateIds: string[];
  /** Used in guided mode to show a dedicated unpack slot for Items on OrderLines */
  acceptsUnpackItems?: boolean;
  isCustom?: boolean;
}

export interface CrateState {
  id: string;
  name: string;
  shelfId: string;
  /** True while Items or CustomerPhones are still crammed in 0NF/early 1NF */
  crammed?: boolean;
}

export interface ForeignKeyEdge {
  fromShelfId: string;
  fromCrateId: string;
  toShelfId: string;
  toCrateIds: string[];
  label: string;
}

export interface TableRowData {
  rowKey: string;
  cells: Record<string, string>;
  duplicateCols: string[];
  problemCols: string[];
  problemLabel?: string;
  flashGreen?: boolean;
}

export interface ComputedTable {
  shelfId: string;
  tableName: string;
  columns: {
    crateId: string;
    name: string;
    isPk: boolean;
    isFk: boolean;
    fkTargetShelf?: string;
    isProblem?: boolean;
    problemTag?: string;
  }[];
  rows: TableRowData[];
  pkNames: string[];
}

export interface FunctionalDepInfo {
  id: string;
  shelfName: string;
  determinant: string;
  dependents: string[];
  status: DependencyStatus;
  explanation: string;
}

export interface WarehouseSnapshot {
  tables: ComputedTable[];
  foreignKeys: ForeignKeyEdge[];
  dependencies: FunctionalDepInfo[];
  totalCells: number;
  duplicatedCells: number;
  redundancyPercent: number;
  sqlStatements: string[];
  transitiveChainActive: boolean;
}

export interface InitialStageSetup {
  shelves: ShelfState[];
  crates: CrateState[];
  itemsUnpacked: boolean;
  phonesUnpacked: boolean;
}

export function getInitialSetupForStage(stage: StageId): InitialStageSetup {
  if (stage === 0) {
    return {
      shelves: [
        {
          id: 'ShopData',
          name: 'ShopData',
          position: [0, 0, 0],
          pkCrateIds: ['OrderID'],
        },
      ],
      crates: [
        { id: 'OrderID', name: 'OrderID', shelfId: 'ShopData' },
        { id: 'OrderDate', name: 'OrderDate', shelfId: 'ShopData' },
        { id: 'CustomerName', name: 'CustomerName', shelfId: 'ShopData' },
        { id: 'CustomerPhones', name: 'CustomerPhones', shelfId: 'ShopData', crammed: true },
        { id: 'CustomerCity', name: 'CustomerCity', shelfId: 'ShopData' },
        { id: 'Items', name: 'Items', shelfId: 'ShopData', crammed: true },
      ],
      itemsUnpacked: false,
      phonesUnpacked: false,
    };
  }

  if (stage === 1) {
    return {
      shelves: [
        {
          id: 'OrderLines',
          name: 'ShopData (unpack to OrderLines)',
          position: [-2.4, 0, 0.2],
          pkCrateIds: ['OrderID'],
          acceptsUnpackItems: true,
        },
        {
          id: 'CustomerPhone',
          name: 'CustomerPhone',
          position: [3.2, 0, 0.2],
          pkCrateIds: ['CustomerName', 'Phone'],
        },
      ],
      crates: [
        { id: 'OrderID', name: 'OrderID', shelfId: 'OrderLines' },
        { id: 'OrderDate', name: 'OrderDate', shelfId: 'OrderLines' },
        { id: 'CustomerName', name: 'CustomerName', shelfId: 'OrderLines' },
        { id: 'CustomerCity', name: 'CustomerCity', shelfId: 'OrderLines' },
        { id: 'CustomerPhones', name: 'CustomerPhones', shelfId: 'OrderLines', crammed: true },
        { id: 'Items', name: 'Items', shelfId: 'OrderLines', crammed: true },
      ],
      itemsUnpacked: false,
      phonesUnpacked: false,
    };
  }

  if (stage === 2) {
    return {
      shelves: [
        {
          id: 'OrderLines',
          name: 'OrderLines',
          position: [0, 0, -2.0],
          pkCrateIds: ['OrderID', 'ProductID'],
        },
        {
          id: 'Products',
          name: 'Products',
          position: [-3.8, 0, 1.8],
          pkCrateIds: ['ProductID'],
        },
        {
          id: 'Orders',
          name: 'Orders',
          position: [0.4, 0, 1.8],
          pkCrateIds: ['OrderID'],
        },
        {
          id: 'CustomerPhone',
          name: 'CustomerPhone',
          position: [4.2, 0, 1.8],
          pkCrateIds: ['CustomerName', 'Phone'],
        },
      ],
      crates: [
        { id: 'OrderID', name: 'OrderID', shelfId: 'OrderLines' },
        { id: 'ProductID', name: 'ProductID', shelfId: 'OrderLines' },
        { id: 'ProductName', name: 'ProductName', shelfId: 'OrderLines' },
        { id: 'UnitPrice', name: 'UnitPrice', shelfId: 'OrderLines' },
        { id: 'Qty', name: 'Qty', shelfId: 'OrderLines' },
        { id: 'OrderDate', name: 'OrderDate', shelfId: 'OrderLines' },
        { id: 'CustomerName', name: 'CustomerName', shelfId: 'OrderLines' },
        { id: 'CustomerCity', name: 'CustomerCity', shelfId: 'OrderLines' },
        { id: 'CP_CustomerName', name: 'CustomerName', shelfId: 'CustomerPhone' },
        { id: 'Phone', name: 'Phone', shelfId: 'CustomerPhone' },
      ],
      itemsUnpacked: true,
      phonesUnpacked: true,
    };
  }

  // Stage 3 start: 2NF complete + empty Customers shelf
  return {
    shelves: [
      {
        id: 'Customers',
        name: 'Customers',
        position: [-4.0, 0, 2.0],
        pkCrateIds: ['CustomerID'],
      },
      {
        id: 'Orders',
        name: 'Orders',
        position: [-0.2, 0, 2.0],
        pkCrateIds: ['OrderID'],
      },
      {
        id: 'CustomerPhone',
        name: 'CustomerPhone',
        position: [3.8, 0, 2.0],
        pkCrateIds: ['CustomerName', 'Phone'],
      },
      {
        id: 'OrderLines',
        name: 'OrderLines',
        position: [-1.8, 0, -2.0],
        pkCrateIds: ['OrderID', 'ProductID'],
      },
      {
        id: 'Products',
        name: 'Products',
        position: [2.6, 0, -2.0],
        pkCrateIds: ['ProductID'],
      },
    ],
    crates: [
      // Orders (waiting for CustomerName & CustomerCity to be dragged to Customers)
      { id: 'O_OrderID', name: 'OrderID', shelfId: 'Orders' },
      { id: 'OrderDate', name: 'OrderDate', shelfId: 'Orders' },
      { id: 'CustomerName', name: 'CustomerName', shelfId: 'Orders' },
      { id: 'CustomerCity', name: 'CustomerCity', shelfId: 'Orders' },
      // OrderLines
      { id: 'OrderID', name: 'OrderID', shelfId: 'OrderLines' },
      { id: 'OL_ProductID', name: 'ProductID', shelfId: 'OrderLines' },
      { id: 'Qty', name: 'Qty', shelfId: 'OrderLines' },
      // Products
      { id: 'ProductID', name: 'ProductID', shelfId: 'Products' },
      { id: 'ProductName', name: 'ProductName', shelfId: 'Products' },
      { id: 'UnitPrice', name: 'UnitPrice', shelfId: 'Products' },
      // CustomerPhone
      { id: 'CP_CustomerName', name: 'CustomerName', shelfId: 'CustomerPhone' },
      { id: 'Phone', name: 'Phone', shelfId: 'CustomerPhone' },
    ],
    itemsUnpacked: true,
    phonesUnpacked: true,
  };
}

export function getCompletedSetupForStage(stage: StageId): InitialStageSetup {
  if (stage === 0) {
    return getInitialSetupForStage(0);
  }
  if (stage === 1) {
    return {
      shelves: [
        {
          id: 'OrderLines',
          name: 'OrderLines',
          position: [-2.4, 0, 0.2],
          pkCrateIds: ['OrderID', 'ProductID'],
        },
        {
          id: 'CustomerPhone',
          name: 'CustomerPhone',
          position: [3.2, 0, 0.2],
          pkCrateIds: ['CustomerName', 'Phone'],
        },
      ],
      crates: [
        { id: 'OrderID', name: 'OrderID', shelfId: 'OrderLines' },
        { id: 'OrderDate', name: 'OrderDate', shelfId: 'OrderLines' },
        { id: 'CustomerName', name: 'CustomerName', shelfId: 'OrderLines' },
        { id: 'CustomerCity', name: 'CustomerCity', shelfId: 'OrderLines' },
        { id: 'ProductID', name: 'ProductID', shelfId: 'OrderLines' },
        { id: 'ProductName', name: 'ProductName', shelfId: 'OrderLines' },
        { id: 'UnitPrice', name: 'UnitPrice', shelfId: 'OrderLines' },
        { id: 'Qty', name: 'Qty', shelfId: 'OrderLines' },
        { id: 'CP_CustomerName', name: 'CustomerName', shelfId: 'CustomerPhone' },
        { id: 'Phone', name: 'Phone', shelfId: 'CustomerPhone' },
      ],
      itemsUnpacked: true,
      phonesUnpacked: true,
    };
  }
  if (stage === 2) {
    return getInitialSetupForStage(3);
  }

  // Completed 3NF
  return {
    shelves: [
      { id: 'Customers', name: 'Customers', position: [-4.0, 0, 2.0], pkCrateIds: ['CustomerID'] },
      { id: 'Orders', name: 'Orders', position: [-0.2, 0, 2.0], pkCrateIds: ['OrderID'] },
      { id: 'CustomerPhone', name: 'CustomerPhone', position: [3.8, 0, 2.0], pkCrateIds: ['CustomerID', 'Phone'] },
      { id: 'OrderLines', name: 'OrderLines', position: [-1.8, 0, -2.0], pkCrateIds: ['OrderID', 'ProductID'] },
      { id: 'Products', name: 'Products', position: [2.6, 0, -2.0], pkCrateIds: ['ProductID'] },
    ],
    crates: [
      { id: 'CustomerID', name: 'CustomerID', shelfId: 'Customers' },
      { id: 'CustomerName', name: 'CustomerName', shelfId: 'Customers' },
      { id: 'CustomerCity', name: 'CustomerCity', shelfId: 'Customers' },
      { id: 'O_OrderID', name: 'OrderID', shelfId: 'Orders' },
      { id: 'OrderDate', name: 'OrderDate', shelfId: 'Orders' },
      { id: 'O_CustomerID', name: 'CustomerID', shelfId: 'Orders' },
      { id: 'OrderID', name: 'OrderID', shelfId: 'OrderLines' },
      { id: 'OL_ProductID', name: 'ProductID', shelfId: 'OrderLines' },
      { id: 'Qty', name: 'Qty', shelfId: 'OrderLines' },
      { id: 'ProductID', name: 'ProductID', shelfId: 'Products' },
      { id: 'ProductName', name: 'ProductName', shelfId: 'Products' },
      { id: 'UnitPrice', name: 'UnitPrice', shelfId: 'Products' },
      { id: 'CP_CustomerID', name: 'CustomerID', shelfId: 'CustomerPhone' },
      { id: 'Phone', name: 'Phone', shelfId: 'CustomerPhone' },
    ],
    itemsUnpacked: true,
    phonesUnpacked: true,
  };
}

function getCustomerById(id: string): CustomerRecord {
  return CUSTOMERS.find((c) => c.CustomerID === id) ?? CUSTOMERS[0];
}

function getProductById(id: string): ProductRecord {
  return PRODUCTS.find((p) => p.ProductID === id) ?? PRODUCTS[0];
}

function formatPrice(ugx: number): string {
  return `${ugx.toLocaleString('en-US')} UGX`;
}

/**
 * Generates realistic Kampala shop sample rows for ANY shelf configuration,
 * plus detects duplicate values across rows (redundancy) and problem cells.
 */
export function computeWarehouseSnapshot(
  stage: StageId,
  shelves: ShelfState[],
  crates: CrateState[],
  itemsUnpacked: boolean,
  phonesUnpacked: boolean,
  overrides?: {
    penPriceInProducts?: number;
    penPriceInconsistentRows?: boolean;
    extraProduct?: ProductRecord | null;
    deletedOrderId?: string | null;
  },
): WarehouseSnapshot {
  const penPrice = overrides?.penPriceInProducts ?? 1500;
  const activeProducts = overrides?.extraProduct ? [...PRODUCTS, overrides.extraProduct] : PRODUCTS;
  const activeOrders = overrides?.deletedOrderId
    ? ORDERS.filter((o) => o.OrderID !== overrides.deletedOrderId)
    : ORDERS;

  const customerMovedCount = crates.filter(
    (c) => c.shelfId === 'Customers' && (c.name === 'CustomerName' || c.name === 'CustomerCity'),
  ).length;
  const is3NFComplete = stage === 3 && customerMovedCount >= 2;

  const tables: ComputedTable[] = [];
  const foreignKeys: ForeignKeyEdge[] = [];
  const dependencies: FunctionalDepInfo[] = [];
  const sqlStatements: string[] = [];

  // Map attribute name -> which shelf owns it as a non-FK primary key (for FK detection)
  const pkOwnerByAttr = new Map<string, string>();
  for (const shelf of shelves) {
    const shelfCrates = crates.filter((c) => c.shelfId === shelf.id);
    if (shelfCrates.length === 0) continue;
    // Heuristic: single-column PK or natural entity shelf owns that key
    if (shelf.pkCrateIds.length === 1) {
      const pkCrate = shelfCrates.find((c) => c.id === shelf.pkCrateIds[0] || c.name === shelf.pkCrateIds[0]);
      if (pkCrate) {
        pkOwnerByAttr.set(pkCrate.name, shelf.id);
      }
    }
  }
  // Ensure canonical entity shelves own their keys when present with attributes
  if (shelves.some((s) => s.id === 'Orders' && crates.some((c) => c.shelfId === 'Orders'))) {
    pkOwnerByAttr.set('OrderID', 'Orders');
  }
  if (shelves.some((s) => s.id === 'Products' && crates.some((c) => c.shelfId === 'Products'))) {
    pkOwnerByAttr.set('ProductID', 'Products');
  }
  if (shelves.some((s) => s.id === 'Customers' && crates.some((c) => c.shelfId === 'Customers'))) {
    pkOwnerByAttr.set('CustomerID', 'Customers');
  }

  let totalCells = 0;
  let duplicatedCells = 0;

  for (const shelf of shelves) {
    const shelfCrates = crates.filter((c) => c.shelfId === shelf.id);
    if (shelfCrates.length === 0) {
      // Empty shelf waiting in Guided/Free mode
      tables.push({
        shelfId: shelf.id,
        tableName: shelf.name,
        columns: shelf.pkCrateIds.map((pk) => ({
          crateId: pk,
          name: pk,
          isPk: true,
          isFk: false,
        })),
        rows: [],
        pkNames: [...shelf.pkCrateIds],
      });
      continue;
    }

    const colNames = shelfCrates.map((c) => c.name);
    const hasItems = colNames.includes('Items');
    const hasProductCols = colNames.some((n) => n === 'ProductID' || n === 'ProductName' || n === 'UnitPrice' || n === 'Qty');
    const hasOrderCols = colNames.some((n) => n === 'OrderID' || n === 'OrderDate');
    const hasCustomerCols = colNames.some((n) => n === 'CustomerID' || n === 'CustomerName' || n === 'CustomerCity');
    const hasPhoneCol = colNames.includes('Phone');

    const columns = shelfCrates.map((c) => {
      const isPk =
        shelf.pkCrateIds.includes(c.id) ||
        shelf.pkCrateIds.includes(c.name) ||
        (c.name === 'CustomerID' && shelf.id === 'Customers');
      const targetShelf = pkOwnerByAttr.get(c.name);
      const isFk = Boolean(targetShelf && targetShelf !== shelf.id);
      const isProblem =
        c.name === 'Items' ||
        c.name === 'CustomerPhones' ||
        (stage === 3 && !is3NFComplete && shelf.id === 'Orders' && (c.name === 'CustomerName' || c.name === 'CustomerCity'));
      const problemTag =
        c.name === 'Items'
          ? 'repeating group'
          : c.name === 'CustomerPhones'
            ? 'multi-valued'
            : isProblem
              ? 'transitive'
              : undefined;

      if (isFk && targetShelf) {
        foreignKeys.push({
          fromShelfId: shelf.id,
          fromCrateId: c.id,
          toShelfId: targetShelf,
          toCrateIds: [c.name],
          label: `${shelf.name.split(' ')[0]}.${c.name} -> ${targetShelf}.${c.name}`,
        });
      }

      return {
        crateId: c.id,
        name: c.name,
        isPk,
        isFk,
        fkTargetShelf: isFk ? targetShelf : undefined,
        isProblem,
        problemTag,
      };
    });

    // Generate row objects dynamically based on what columns reside on this shelf!
    const rawRows: { key: string; cells: Record<string, string>; problemCols: string[]; problemLabel?: string }[] = [];

    if (shelf.id === 'Products' || (!hasOrderCols && !hasPhoneCol && !hasCustomerCols && hasProductCols)) {
      // One row per product
      for (const p of activeProducts) {
        const price = p.ProductID === 'P1' ? penPrice : p.UnitPrice;
        const cells: Record<string, string> = {};
        for (const col of colNames) {
          if (col === 'ProductID') cells[col] = p.ProductID;
          else if (col === 'ProductName') cells[col] = p.ProductName;
          else if (col === 'UnitPrice') cells[col] = formatPrice(price);
          else cells[col] = '—';
        }
        rawRows.push({ key: `prod-${p.ProductID}`, cells, problemCols: [] });
      }
    } else if (shelf.id === 'Customers' || (!hasOrderCols && !hasProductCols && !hasPhoneCol && hasCustomerCols)) {
      for (const cust of CUSTOMERS) {
        const cells: Record<string, string> = {};
        for (const col of colNames) {
          if (col === 'CustomerID') cells[col] = cust.CustomerID;
          else if (col === 'CustomerName') cells[col] = cust.CustomerName;
          else if (col === 'CustomerCity') cells[col] = cust.CustomerCity;
          else cells[col] = '—';
        }
        rawRows.push({ key: `cust-${cust.CustomerID}`, cells, problemCols: [] });
      }
    } else if (shelf.id === 'CustomerPhone' || hasPhoneCol) {
      for (const cust of CUSTOMERS) {
        for (const ph of cust.phones) {
          const cells: Record<string, string> = {};
          for (const col of colNames) {
            if (col === 'CustomerID') cells[col] = cust.CustomerID;
            else if (col === 'CustomerName') cells[col] = cust.CustomerName;
            else if (col === 'CustomerCity') cells[col] = cust.CustomerCity;
            else if (col === 'Phone') cells[col] = ph;
            else cells[col] = '—';
          }
          rawRows.push({ key: `ph-${cust.CustomerID}-${ph}`, cells, problemCols: [] });
        }
      }
    } else if (hasItems || (!itemsUnpacked && shelf.id === 'ShopData') || (!itemsUnpacked && shelf.id === 'OrderLines')) {
      // Unnormalized / pre-unpack Order-level rows
      for (const ord of activeOrders) {
        const cust = getCustomerById(ord.CustomerID);
        const itemsText = ord.lines
          .map((l) => {
            const p = getProductById(l.ProductID);
            const pr = l.ProductID === 'P1' ? penPrice : p.UnitPrice;
            return `${p.ProductName} x${l.Qty} @${pr}`;
          })
          .join('; ');
        const cells: Record<string, string> = {};
        const problemCols: string[] = [];
        for (const col of colNames) {
          if (col === 'OrderID') cells[col] = ord.OrderID;
          else if (col === 'OrderDate') cells[col] = ord.OrderDate;
          else if (col === 'CustomerID') cells[col] = cust.CustomerID;
          else if (col === 'CustomerName') cells[col] = cust.CustomerName;
          else if (col === 'CustomerCity') cells[col] = cust.CustomerCity;
          else if (col === 'CustomerPhones') {
            cells[col] = cust.phones.join(', ');
            if (cust.phones.length > 1) problemCols.push('CustomerPhones');
          } else if (col === 'Items') {
            cells[col] = itemsText;
            problemCols.push('Items');
          } else {
            cells[col] = '—';
          }
        }
        rawRows.push({
          key: `unf-${ord.OrderID}`,
          cells,
          problemCols,
          problemLabel: problemCols.length > 0 ? 'repeating group / multi-valued' : undefined,
        });
      }
    } else if (hasProductCols && hasOrderCols) {
      // OrderLines-level rows (one row per Order + Line)
      let penIdx = 0;
      for (const ord of activeOrders) {
        const cust = getCustomerById(ord.CustomerID);
        for (const line of ord.lines) {
          const p = getProductById(line.ProductID);
          let price = p.ProductID === 'P1' ? penPrice : p.UnitPrice;
          if (overrides?.penPriceInconsistentRows && p.ProductID === 'P1') {
            penIdx += 1;
            // Deliberately miss the last row to demonstrate update anomaly!
            if (penIdx === 3) price = 1500;
          }
          const cells: Record<string, string> = {};
          const problemCols: string[] = [];
          for (const col of colNames) {
            if (col === 'OrderID') cells[col] = ord.OrderID;
            else if (col === 'OrderDate') cells[col] = ord.OrderDate;
            else if (col === 'CustomerID') cells[col] = cust.CustomerID;
            else if (col === 'CustomerName') cells[col] = cust.CustomerName;
            else if (col === 'CustomerCity') cells[col] = cust.CustomerCity;
            else if (col === 'CustomerPhones') {
              cells[col] = cust.phones.join(', ');
              if (cust.phones.length > 1) problemCols.push('CustomerPhones');
            } else if (col === 'ProductID') cells[col] = p.ProductID;
            else if (col === 'ProductName') cells[col] = p.ProductName;
            else if (col === 'UnitPrice') cells[col] = formatPrice(price);
            else if (col === 'Qty') cells[col] = String(line.Qty);
            else cells[col] = '—';
          }
          rawRows.push({
            key: `ol-${ord.OrderID}-${line.ProductID}`,
            cells,
            problemCols,
          });
        }
      }
    } else {
      // Orders-level rows (one row per Order)
      for (const ord of activeOrders) {
        const cust = getCustomerById(ord.CustomerID);
        const cells: Record<string, string> = {};
        const problemCols: string[] = [];
        for (const col of colNames) {
          if (col === 'OrderID') cells[col] = ord.OrderID;
          else if (col === 'OrderDate') cells[col] = ord.OrderDate;
          else if (col === 'CustomerID') cells[col] = cust.CustomerID;
          else if (col === 'CustomerName') {
            cells[col] = cust.CustomerName;
            if (stage === 3 && !is3NFComplete && shelf.id === 'Orders') problemCols.push('CustomerName');
          } else if (col === 'CustomerCity') {
            cells[col] = cust.CustomerCity;
            if (stage === 3 && !is3NFComplete && shelf.id === 'Orders') problemCols.push('CustomerCity');
          } else if (col === 'CustomerPhones') {
            cells[col] = cust.phones.join(', ');
            problemCols.push('CustomerPhones');
          } else {
            cells[col] = '—';
          }
        }
        rawRows.push({
          key: `ord-${ord.OrderID}`,
          cells,
          problemCols,
          problemLabel: problemCols.length > 0 ? 'transitive dependency' : undefined,
        });
      }
    }

    // Detect duplicated non-key descriptive cells within this table
    const pkColNames = columns.filter((c) => c.isPk).map((c) => c.name);
    const fkColNames = columns.filter((c) => c.isFk).map((c) => c.name);
    const valueCounts: Record<string, Record<string, number>> = {};

    for (const col of colNames) {
      valueCounts[col] = {};
      for (const r of rawRows) {
        const v = r.cells[col];
        valueCounts[col][v] = (valueCounts[col][v] || 0) + 1;
      }
    }

    const isCustomersTable = shelf.id === 'Customers' || (pkColNames.includes('CustomerID') && !hasOrderCols);
    const isProductsTable = shelf.id === 'Products' || (pkColNames.includes('ProductID') && !hasOrderCols);

    const rows: TableRowData[] = rawRows.map((r) => {
      const duplicateCols: string[] = [];
      for (const col of colNames) {
        totalCells += 1;
        const val = r.cells[col];
        const isKeyOrQty = pkColNames.includes(col) || fkColNames.includes(col) || col === 'Qty' || col === 'Phone';
        if (isKeyOrQty || isCustomersTable || isProductsTable) continue;

        if ((valueCounts[col][val] || 0) > 1 && val !== '—') {
          duplicateCols.push(col);
          duplicatedCells += 1;
        }
      }

      return {
        rowKey: r.key,
        cells: r.cells,
        duplicateCols,
        problemCols: r.problemCols,
        problemLabel: r.problemLabel,
        flashGreen: stage === 1 && itemsUnpacked && phonesUnpacked,
      };
    });

    const cleanName = shelf.name.split(' ')[0];
    tables.push({
      shelfId: shelf.id,
      tableName: shelf.name,
      columns,
      rows,
      pkNames: pkColNames,
    });

    // Generate SQL CREATE TABLE statement
    const colLines = columns.map((col) => {
      const def = ATTRIBUTE_DEFS[col.name] || { sqlType: 'VARCHAR(60)' };
      const notNull = col.isPk ? ' NOT NULL' : '';
      return `  ${col.name} ${def.sqlType}${notNull}`;
    });
    if (pkColNames.length > 0) {
      colLines.push(`  PRIMARY KEY (${pkColNames.join(', ')})`);
    }
    for (const col of columns.filter((c) => c.isFk && c.fkTargetShelf)) {
      const targetClean = col.fkTargetShelf!.split(' ')[0];
      colLines.push(`  FOREIGN KEY (${col.name}) REFERENCES ${targetClean}(${col.name})`);
    }
    sqlStatements.push(`CREATE TABLE ${cleanName} (\n${colLines.join(',\n')}\n);`);

    // Evaluate Functional Dependencies on this shelf
    if (colNames.includes('Items')) {
      dependencies.push({
        id: `${shelf.id}-items`,
        shelfName: cleanName,
        determinant: 'OrderID',
        dependents: ['Items (repeating list)'],
        status: 'multivalued',
        explanation: 'Multiple products & prices crammed in one slot. Unpack into atomic rows (1NF).',
      });
    }
    if (colNames.includes('CustomerPhones')) {
      dependencies.push({
        id: `${shelf.id}-phones`,
        shelfName: cleanName,
        determinant: 'CustomerName',
        dependents: ['CustomerPhones (list)'],
        status: 'multivalued',
        explanation: 'Multiple phone numbers in one cell. Split into CustomerPhone (1NF).',
      });
    }
    if (colNames.includes('ProductID') && (colNames.includes('ProductName') || colNames.includes('UnitPrice'))) {
      const prodDeps = ['ProductName', 'UnitPrice'].filter((n) => colNames.includes(n));
      const isPartial = pkColNames.length > 1 && pkColNames.includes('OrderID') && pkColNames.includes('ProductID');
      dependencies.push({
        id: `${shelf.id}-prod`,
        shelfName: cleanName,
        determinant: 'ProductID',
        dependents: prodDeps,
        status: isPartial ? 'partial' : 'ok',
        explanation: isPartial
          ? `Partial dependency: ${prodDeps.join(', ')} depend only on ProductID, not on the whole key (OrderID, ProductID).`
          : `Full dependency: ${prodDeps.join(', ')} depend on the whole primary key ProductID.`,
      });
    }
    if (colNames.includes('OrderID') && (colNames.includes('OrderDate') || colNames.includes('CustomerName') || colNames.includes('CustomerCity') || colNames.includes('CustomerID'))) {
      const orderDeps = ['OrderDate', 'CustomerID', 'CustomerName', 'CustomerCity'].filter(
        (n) => colNames.includes(n) && !pkColNames.includes(n),
      );
      if (orderDeps.length > 0) {
        const isPartial = pkColNames.length > 1 && pkColNames.includes('ProductID');
        const hasTransitive = colNames.includes('CustomerName') && colNames.includes('CustomerCity') && !colNames.includes('CustomerID');
        if (isPartial) {
          dependencies.push({
            id: `${shelf.id}-ord-partial`,
            shelfName: cleanName,
            determinant: 'OrderID',
            dependents: orderDeps,
            status: 'partial',
            explanation: `Partial dependency: ${orderDeps.join(', ')} depend only on OrderID, not on ProductID.`,
          });
        } else {
          const directDeps = orderDeps.filter((d) => d !== 'CustomerCity');
          if (directDeps.length > 0) {
            dependencies.push({
              id: `${shelf.id}-ord-ok`,
              shelfName: cleanName,
              determinant: 'OrderID',
              dependents: directDeps,
              status: 'ok',
              explanation: `Full dependency: ${directDeps.join(', ')} depend directly on OrderID.`,
            });
          }
          if (hasTransitive) {
            dependencies.push({
              id: `${shelf.id}-trans`,
              shelfName: cleanName,
              determinant: 'OrderID -> CustomerName',
              dependents: ['CustomerCity'],
              status: 'transitive',
              explanation: 'Transitive chain: OrderID determines Customer, and Customer determines CustomerCity. Move customer details to Customers (3NF).',
            });
          }
        }
      }
    }
    if (colNames.includes('OrderID') && colNames.includes('ProductID') && colNames.includes('Qty')) {
      dependencies.push({
        id: `${shelf.id}-qty`,
        shelfName: cleanName,
        determinant: '(OrderID, ProductID)',
        dependents: ['Qty'],
        status: 'ok',
        explanation: 'Full composite dependency: Qty depends on BOTH OrderID and ProductID together.',
      });
    }
    if (colNames.includes('CustomerID') && (colNames.includes('CustomerName') || colNames.includes('CustomerCity'))) {
      const cDeps = ['CustomerName', 'CustomerCity'].filter((n) => colNames.includes(n));
      dependencies.push({
        id: `${shelf.id}-cust`,
        shelfName: cleanName,
        determinant: 'CustomerID',
        dependents: cDeps,
        status: 'ok',
        explanation: `Full 3NF dependency: ${cDeps.join(', ')} depend only on CustomerID.`,
      });
    }
    if (hasPhoneCol) {
      const keyOwner = colNames.includes('CustomerID') ? 'CustomerID' : 'CustomerName';
      dependencies.push({
        id: `${shelf.id}-cp`,
        shelfName: cleanName,
        determinant: `(${keyOwner}, Phone)`,
        dependents: ['atomic pair'],
        status: 'ok',
        explanation: `All-key 1NF/3NF table storing one atomic phone number per row for ${keyOwner}.`,
      });
    }
  }

  const redundancyPercent = totalCells > 0 ? Math.round((duplicatedCells / totalCells) * 100) : 0;
  const transitiveChainActive = dependencies.some((d) => d.status === 'transitive');

  return {
    tables,
    foreignKeys,
    dependencies,
    totalCells,
    duplicatedCells,
    redundancyPercent,
    sqlStatements,
    transitiveChainActive,
  };
}

export interface DropValidationResult {
  allowed: boolean;
  message: string;
  isSuccess?: boolean;
}

export function validateGuidedDrop(
  stage: StageId,
  crate: CrateState,
  targetShelfId: string,
  targetIsUnpackBay: boolean,
): DropValidationResult {
  if (stage === 0) {
    return {
      allowed: false,
      message: "Crates can't move yet. First find the 3 problems, then start 1NF.",
    };
  }

  if (stage === 1) {
    if (crate.name === 'Items') {
      if (targetIsUnpackBay || targetShelfId === 'OrderLines') {
        return {
          allowed: true,
          isSuccess: true,
          message: 'Unpacked! The crammed Items list split into atomic ProductID, ProductName, UnitPrice, and Qty rows.',
        };
      }
      return {
        allowed: false,
        message: 'Items are the products ordered on each order — unpack them into the OrderLines Unpack Bay!',
      };
    }
    if (crate.name === 'CustomerPhones') {
      if (targetShelfId === 'CustomerPhone') {
        return {
          allowed: true,
          isSuccess: true,
          message: 'Nice! CustomerPhones unpacked into separate atomic Phone rows for Aisha, Brian, and Carol.',
        };
      }
      return {
        allowed: false,
        message: 'CustomerPhones has multiple numbers per customer — drag it onto the CustomerPhone shelf so each phone gets its own row.',
      };
    }
    return {
      allowed: false,
      message: `${crate.name} already holds one single value per slot. Focus on unpacking "Items" and "CustomerPhones"!`,
    };
  }

  if (stage === 2) {
    if (crate.shelfId !== 'OrderLines') {
      return {
        allowed: false,
        message: `${crate.name} is already placed in its 2NF home.`,
      };
    }
    if (crate.name === 'ProductName' || crate.name === 'UnitPrice') {
      if (targetShelfId === 'Products') {
        return {
          allowed: true,
          isSuccess: true,
          message: `Good move! ${crate.name} depends ONLY on ProductID, so it belongs on the Products shelf.`,
        };
      }
      return {
        allowed: false,
        message: `Rule check (2NF): ${crate.name} depends ONLY on ProductID — not on OrderID. Drop it on the Products shelf!`,
      };
    }
    if (crate.name === 'OrderDate' || crate.name === 'CustomerName' || crate.name === 'CustomerCity') {
      if (targetShelfId === 'Orders') {
        return {
          allowed: true,
          isSuccess: true,
          message: `Spot on! ${crate.name} depends ONLY on OrderID, so it belongs on the Orders shelf.`,
        };
      }
      return {
        allowed: false,
        message: `Rule check (2NF): ${crate.name} depends ONLY on OrderID — not on ProductID. Drop it on the Orders shelf!`,
      };
    }
    if (crate.name === 'Qty') {
      return {
        allowed: false,
        message: 'Rule check (2NF): Qty depends on the WHOLE composite key (OrderID, ProductID). Leave Qty on OrderLines!',
      };
    }
    return {
      allowed: false,
      message: `${crate.name} is part of the composite key on OrderLines and stays there as a Foreign Key link.`,
    };
  }

  if (stage === 3) {
    if (crate.name === 'CustomerName' || crate.name === 'CustomerCity') {
      if (targetShelfId === 'Customers') {
        return {
          allowed: true,
          isSuccess: true,
          message: `Clean 3NF! Moving ${crate.name} to Customers breaks the transitive chain OrderID -> Customer -> CustomerCity.`,
        };
      }
      return {
        allowed: false,
        message: `Rule check (3NF): ${crate.name} describes the customer, not the order! Move it onto the Customers shelf.`,
      };
    }
    if (crate.name === 'OrderDate') {
      return {
        allowed: false,
        message: 'OrderDate depends directly on OrderID — keep it on the Orders shelf!',
      };
    }
    return {
      allowed: false,
      message: `In 3NF, ${crate.name} is already on the right shelf. Move CustomerName and CustomerCity off Orders onto Customers.`,
    };
  }

  return { allowed: false, message: 'Already normalized!' };
}

export function evaluateDesignForStage(
  stage: StageId,
  shelves: ShelfState[],
  crates: CrateState[],
  itemsUnpacked: boolean,
  phonesUnpacked: boolean,
): { passed: boolean; feedback: string } {
  if (stage === 0) {
    return {
      passed: false,
      feedback: 'Stage 0 is the messy starting point. Switch to 1NF to start normalizing the warehouse!',
    };
  }

  if (stage === 1) {
    const hasCrammed = crates.some((c) => c.crammed);
    if (hasCrammed || !itemsUnpacked || !phonesUnpacked) {
      return {
        passed: false,
        feedback: 'Still not 1NF: make sure both "Items" and "CustomerPhones" are unpacked so every cell holds one single atomic value.',
      };
    }
    return {
      passed: true,
      feedback: '1NF Verified! Every shelf slot holds a single atomic value with no repeating lists.',
    };
  }

  if (stage === 2) {
    const snapshot = computeWarehouseSnapshot(2, shelves, crates, true, true);
    const partial = snapshot.dependencies.find((d) => d.status === 'partial');
    if (partial) {
      return {
        passed: false,
        feedback: `2NF Check failed: ${partial.explanation}`,
      };
    }
    const productsShelf = shelves.find((s) => crates.some((c) => c.shelfId === s.id && c.name === 'ProductName'));
    const ordersShelf = shelves.find((s) => crates.some((c) => c.shelfId === s.id && c.name === 'OrderDate'));
    const orderLinesShelf = shelves.find((s) => crates.some((c) => c.shelfId === s.id && c.name === 'Qty'));
    if (!productsShelf || !ordersShelf || !orderLinesShelf) {
      return {
        passed: false,
        feedback: '2NF needs separate shelves for Products (ProductID PK), Orders (OrderID PK), and OrderLines (OrderID, ProductID PK).',
      };
    }
    if (productsShelf.id === ordersShelf.id || productsShelf.id === orderLinesShelf.id || ordersShelf.id === orderLinesShelf.id) {
      return {
        passed: false,
        feedback: 'Product attributes, Order attributes, and Qty belong on three separate shelves!',
      };
    }
    return {
      passed: true,
      feedback: '2NF Verified! Every non-key attribute depends on the WHOLE key of its shelf.',
    };
  }

  // Stage 3
  const snapshot = computeWarehouseSnapshot(3, shelves, crates, true, true);
  const bad = snapshot.dependencies.find((d) => d.status !== 'ok');
  if (bad) {
    return {
      passed: false,
      feedback: `3NF Check failed: ${bad.explanation}`,
    };
  }
  const hasCustomerCityOnCustomers = shelves.some(
    (s) =>
      crates.some((c) => c.shelfId === s.id && c.name === 'CustomerCity') &&
      !crates.some((c) => c.shelfId === s.id && c.name === 'OrderID'),
  );
  if (!hasCustomerCityOnCustomers) {
    return {
      passed: false,
      feedback: 'Move CustomerName and CustomerCity onto a dedicated Customers shelf away from Orders!',
    };
  }
  return {
    passed: true,
    feedback: '3NF Verified! Zero partial dependencies, zero transitive chains, and minimal redundancy.',
  };
}

export interface AnomalyResult {
  type: AnomalyType;
  title: string;
  actionDescription: string;
  outcomeStatus: 'broken' | 'fixed';
  statusBadge: string;
  beforeTable: ComputedTable | null;
  afterTable: ComputedTable | null;
  errorMessage?: string;
  takeaway: string;
  /** Used by 3D scene to trigger visual effect */
  highlightShelfIds: string[];
  effectMode: 'conflict' | 'blocked' | 'vanished' | 'clean_update' | 'clean_insert' | 'clean_delete';
}

export function runAnomalySimulation(
  type: AnomalyType,
  stage: StageId,
  shelves: ShelfState[],
  crates: CrateState[],
  itemsUnpacked: boolean,
  phonesUnpacked: boolean,
): AnomalyResult {
  const beforeSnap = computeWarehouseSnapshot(stage, shelves, crates, itemsUnpacked, phonesUnpacked);

  // Determine whether Products are separated cleanly (true in complete 2NF or 3NF)
  const productsTable = beforeSnap.tables.find(
    (t) =>
      t.columns.some((c) => c.name === 'UnitPrice') &&
      !t.columns.some((c) => c.name === 'OrderID') &&
      t.rows.length > 0,
  );

  if (type === 'update') {
    if (productsTable) {
      const afterSnap = computeWarehouseSnapshot(stage, shelves, crates, itemsUnpacked, phonesUnpacked, {
        penPriceInProducts: 1800,
      });
      const afterTable = afterSnap.tables.find((t) => t.shelfId === productsTable.shelfId) ?? null;
      return {
        type: 'update',
        title: 'Update Anomaly: Change Pen price to 1,800 UGX',
        actionDescription: 'Update the unit price of Pen (P1) from 1,500 UGX to 1,800 UGX.',
        outcomeStatus: 'fixed',
        statusBadge: '1 cell updated · Consistent',
        beforeTable: productsTable,
        afterTable,
        takeaway: 'Because UnitPrice lives only on the Products shelf, one single edit updates Pen everywhere with zero risk of mismatch.',
        highlightShelfIds: [productsTable.shelfId],
        effectMode: 'clean_update',
      };
    }

    // Unnormalized / 1NF / incomplete 2NF
    const targetTable =
      beforeSnap.tables.find((t) => t.columns.some((c) => c.name === 'UnitPrice' || c.name === 'Items')) ??
      beforeSnap.tables[0];

    const afterSnap = computeWarehouseSnapshot(stage, shelves, crates, itemsUnpacked, phonesUnpacked, {
      penPriceInProducts: 1800,
      penPriceInconsistentRows: true,
    });
    let afterTable = afterSnap.tables.find((t) => t.shelfId === targetTable?.shelfId) ?? null;

    // For ShopData where price is embedded in the text string "Items", simulate missing O5
    if (afterTable && afterTable.columns.some((c) => c.name === 'Items')) {
      afterTable = {
        ...afterTable,
        rows: afterTable.rows.map((r) => {
          if (r.cells.OrderID === 'O5') {
            return {
              ...r,
              problemCols: [...r.problemCols, 'Items'],
              duplicateCols: ['Items'],
            };
          }
          if (r.cells.Items.includes('Pen')) {
            return {
              ...r,
              cells: {
                ...r.cells,
                Items: r.cells.Items.replace('@1500', '@1800'),
              },
            };
          }
          return r;
        }),
      };
    } else if (afterTable) {
      // Mark the inconsistent Pen row in OrderLines as conflict
      afterTable = {
        ...afterTable,
        rows: afterTable.rows.map((r) => {
          if (r.cells.ProductID === 'P1' && r.cells.UnitPrice === '1,500 UGX') {
            return {
              ...r,
              problemCols: ['UnitPrice'],
              duplicateCols: ['UnitPrice'],
            };
          }
          return r;
        }),
      };
    }

    return {
      type: 'update',
      title: 'Update Anomaly: Change Pen price to 1,800 UGX',
      actionDescription: 'Pen appears across Orders O1, O3, and O5. We tried updating it — and missed Order O5!',
      outcomeStatus: 'broken',
      statusBadge: 'Conflict · Mixed prices (1,800 vs 1,500)',
      beforeTable: targetTable ?? null,
      afterTable,
      errorMessage: 'Inconsistent data! Orders O1 & O3 say Pen = 1,800 UGX, while Order O5 still says 1,500 UGX.',
      takeaway: 'When the same fact (Pen’s price) is duplicated in many rows, missing just one row corrupts your database.',
      highlightShelfIds: targetTable ? [targetTable.shelfId] : [],
      effectMode: 'conflict',
    };
  }

  if (type === 'insert') {
    if (productsTable) {
      const afterSnap = computeWarehouseSnapshot(stage, shelves, crates, itemsUnpacked, phonesUnpacked, {
        extraProduct: { ProductID: 'P5', ProductName: 'Stapler', UnitPrice: 5000 },
      });
      const afterTable = afterSnap.tables.find((t) => t.shelfId === productsTable.shelfId) ?? null;
      return {
        type: 'insert',
        title: 'Insert Anomaly: Add Stapler (5,000 UGX) with no orders yet',
        actionDescription: 'Insert new product P5 (Stapler, 5,000 UGX) before any customer buys it.',
        outcomeStatus: 'fixed',
        statusBadge: 'Inserted cleanly on Products',
        beforeTable: productsTable,
        afterTable,
        takeaway: 'With Products on its own shelf, you can stock and price new items before a single order exists.',
        highlightShelfIds: [productsTable.shelfId],
        effectMode: 'clean_insert',
      };
    }

    const targetTable =
      beforeSnap.tables.find((t) => t.columns.some((c) => c.name === 'OrderID')) ?? beforeSnap.tables[0];
    const fakeRow: TableRowData = {
      rowKey: 'blocked-insert',
      cells: Object.fromEntries(
        (targetTable?.columns ?? []).map((c) => {
          if (c.name === 'OrderID') return [c.name, 'NULL (ERROR!)'];
          if (c.name === 'ProductID') return [c.name, 'P5'];
          if (c.name === 'ProductName') return [c.name, 'Stapler'];
          if (c.name === 'UnitPrice') return [c.name, '5,000 UGX'];
          if (c.name === 'Items') return [c.name, 'Stapler x0 @5000'];
          return [c.name, 'NULL'];
        }),
      ),
      duplicateCols: [],
      problemCols: ['OrderID'],
      problemLabel: 'Primary Key cannot be NULL!',
    };
    const afterTable = targetTable
      ? {
          ...targetTable,
          rows: [...targetTable.rows, fakeRow],
        }
      : null;

    return {
      type: 'insert',
      title: 'Insert Anomaly: Add Stapler (5,000 UGX) with no orders yet',
      actionDescription: 'Attempt to store P5 (Stapler, 5,000 UGX) when nobody has ordered it yet.',
      outcomeStatus: 'broken',
      statusBadge: 'Blocked · Empty OrderID Primary Key',
      beforeTable: targetTable ?? null,
      afterTable,
      errorMessage: 'Cannot insert! OrderID is part of the Primary Key, so you cannot add Stapler without inventing a fake order.',
      takeaway: 'Mixing products and orders on one shelf traps new products until someone places an order.',
      highlightShelfIds: targetTable ? [targetTable.shelfId] : [],
      effectMode: 'blocked',
    };
  }

  // Delete anomaly: Delete Order O3
  if (productsTable) {
    const ordersOrLines =
      beforeSnap.tables.find((t) => t.shelfId === 'OrderLines') ??
      beforeSnap.tables.find((t) => t.columns.some((c) => c.name === 'OrderID'));
    const afterSnap = computeWarehouseSnapshot(stage, shelves, crates, itemsUnpacked, phonesUnpacked, {
      deletedOrderId: 'O3',
    });
    const afterOrdersOrLines = afterSnap.tables.find((t) => t.shelfId === ordersOrLines?.shelfId) ?? null;

    return {
      type: 'delete',
      title: 'Delete Anomaly: Cancel & delete Order O3',
      actionDescription: 'Delete Order O3 (the only order that contained a Calculator). Check if Calculator still exists!',
      outcomeStatus: 'fixed',
      statusBadge: 'O3 removed · Calculator preserved in Products',
      beforeTable: productsTable,
      afterTable: afterOrdersOrLines,
      takeaway: 'Deleting Order O3 removes the line item, while the Products shelf safely remembers Calculator (P4, 25,000 UGX).',
      highlightShelfIds: [productsTable.shelfId, ...(ordersOrLines ? [ordersOrLines.shelfId] : [])],
      effectMode: 'clean_delete',
    };
  }

  const targetTable =
    beforeSnap.tables.find((t) => t.columns.some((c) => c.name === 'OrderID')) ?? beforeSnap.tables[0];
  const afterSnap = computeWarehouseSnapshot(stage, shelves, crates, itemsUnpacked, phonesUnpacked, {
    deletedOrderId: 'O3',
  });
  const afterTable = afterSnap.tables.find((t) => t.shelfId === targetTable?.shelfId) ?? null;

  return {
    type: 'delete',
    title: 'Delete Anomaly: Cancel & delete Order O3',
    actionDescription: 'Delete Order O3 (Aisha’s order for Calculator x1, Pen x5).',
    outcomeStatus: 'broken',
    statusBadge: 'Data Loss · Calculator completely vanished!',
    beforeTable: targetTable ?? null,
    afterTable,
    errorMessage: 'Calculator (P4, 25,000 UGX) has been wiped out of the entire database because O3 was the only order mentioning it!',
    takeaway: 'When product facts only exist inside order rows, deleting the last order for an item erases the item itself.',
    highlightShelfIds: targetTable ? [targetTable.shelfId] : [],
    effectMode: 'vanished',
  };
}
