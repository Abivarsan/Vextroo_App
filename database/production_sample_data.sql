-- =============================================================================
-- VEXTROO PRODUCTION DATABASE SYNCHRONIZATION SCRIPT (POSTGRESQL / NEON)
-- Compact Multi-Row Edition (16 Statements, Autocommit-Safe, Idempotent)
-- =============================================================================

-- 0. Clear any lingering transaction state
ROLLBACK;

-- 1. Widen expense_allocations.description to TEXT (prevents >255 char overflow)
ALTER TABLE expense_allocations ALTER COLUMN description TYPE TEXT;

-- 2. Align sequences (starts at ID=1 if table is empty)
SELECT setval(pg_get_serial_sequence('users', 'id'), COALESCE((SELECT MAX(id) FROM users), 1), (SELECT COUNT(*) > 0 FROM users)),
       setval(pg_get_serial_sequence('clients', 'id'), COALESCE((SELECT MAX(id) FROM clients), 1), (SELECT COUNT(*) > 0 FROM clients)),
       setval(pg_get_serial_sequence('projects', 'id'), COALESCE((SELECT MAX(id) FROM projects), 1), (SELECT COUNT(*) > 0 FROM projects)),
       setval(pg_get_serial_sequence('expense_categories', 'id'), COALESCE((SELECT MAX(id) FROM expense_categories), 1), (SELECT COUNT(*) > 0 FROM expense_categories)),
       setval(pg_get_serial_sequence('trades', 'id'), COALESCE((SELECT MAX(id) FROM trades), 1), (SELECT COUNT(*) > 0 FROM trades)),
       setval(pg_get_serial_sequence('vendors', 'id'), COALESCE((SELECT MAX(id) FROM vendors), 1), (SELECT COUNT(*) > 0 FROM vendors)),
       setval(pg_get_serial_sequence('workers', 'id'), COALESCE((SELECT MAX(id) FROM workers), 1), (SELECT COUNT(*) > 0 FROM workers)),
       setval(pg_get_serial_sequence('wage_rates', 'id'), COALESCE((SELECT MAX(id) FROM wage_rates), 1), (SELECT COUNT(*) > 0 FROM wage_rates)),
       setval(pg_get_serial_sequence('expenses', 'id'), COALESCE((SELECT MAX(id) FROM expenses), 1), (SELECT COUNT(*) > 0 FROM expenses)),
       setval(pg_get_serial_sequence('expense_allocations', 'id'), COALESCE((SELECT MAX(id) FROM expense_allocations), 1), (SELECT COUNT(*) > 0 FROM expense_allocations)),
       setval(pg_get_serial_sequence('work_logs', 'id'), COALESCE((SELECT MAX(id) FROM work_logs), 1), (SELECT COUNT(*) > 0 FROM work_logs)),
       setval(pg_get_serial_sequence('payroll_periods', 'id'), COALESCE((SELECT MAX(id) FROM payroll_periods), 1), (SELECT COUNT(*) > 0 FROM payroll_periods)),
       setval(pg_get_serial_sequence('payroll_earnings', 'id'), COALESCE((SELECT MAX(id) FROM payroll_earnings), 1), (SELECT COUNT(*) > 0 FROM payroll_earnings)),
       setval(pg_get_serial_sequence('payroll_allocations', 'id'), COALESCE((SELECT MAX(id) FROM payroll_allocations), 1), (SELECT COUNT(*) > 0 FROM payroll_allocations));

-- 3. Ensure Default Admin & Staff Users Exist
INSERT INTO users (name, username, email, password, role, phone, status, created_at, updated_at)
SELECT v.name, v.username, v.email, v.password, v.role, v.phone, v.status, NOW(), NOW()
FROM (VALUES
  ('System Admin', 'admin', 'admin@vextroo.com', '$2y$12$eImiTXuWVxfM37uY4JANj.2i884n9o0l4qL8yCqK3OaVdEom0n1qW', 'admin', '+44 7700 900000', 'active'),
  ('Operations Staff', 'staff', 'staff@vextroo.com', '$2y$12$eImiTXuWVxfM37uY4JANj.2i884n9o0l4qL8yCqK3OaVdEom0n1qW', 'staff', '+44 7700 900001', 'active')
) AS v(name, username, email, password, role, phone, status)
WHERE NOT EXISTS (SELECT 1 FROM users u WHERE u.email = v.email OR u.username = v.username);

-- 4. Expense Categories (16 items)
INSERT INTO expense_categories (name, description, status, created_at, updated_at)
SELECT v.name, v.description, 'active', NOW(), NOW()
FROM (VALUES
  ('Fit-out', 'Interior partitions, suspended ceilings, flooring, joinery and shop fittings'),
  ('Materials', 'Raw building materials, timber, plasterboard, tiles, adhesives, hardware'),
  ('Electrical', 'Cables, lighting fixtures, consumer units, accessories, conduit'),
  ('Food', 'Site catering, subsistence and contractor grocery allowances'),
  ('Skip hire', 'Waste management and refuse skip container rental'),
  ('Petrol', 'Vehicle fuel, diesel, petrol, mileage and travel fuel receipts'),
  ('Refrigeration', 'Commercial display chillers, cold room condensing units, pipework'),
  ('Shoptek payment', 'Contract payments to Shoptek UK Ltd for counters and fittings'),
  ('Hotel', 'Contractor accommodation, lodge and hotel overnight stays'),
  ('Transport', 'Haulage, logistics, material transport and taxi fares'),
  ('Delivery', 'Freight, courier and site delivery drop charges'),
  ('Other', 'Miscellaneous and sundry site expenses'),
  ('Office Overhead', 'Administrative, software, management overhead'),
  ('Subcontractors', 'Specialized trade subcontracting fees'),
  ('Equipment & Machinery', 'Plant hire, scaffolding, mixers, tools'),
  ('Site Utilities', 'Temporary water, electricity, site security')
) AS v(name, description)
WHERE NOT EXISTS (SELECT 1 FROM expense_categories ec WHERE ec.name = v.name);

-- 5. Trades (8 items)
INSERT INTO trades (name, description, status, created_at, updated_at)
SELECT v.name, v.description, 'active', NOW(), NOW()
FROM (VALUES
  ('Carpentry', 'Woodwork, forms, partitions, joinery'),
  ('Electrical', 'Conduit, wiring, DB, lighting, power'),
  ('Plumbing', 'Piping, fittings, sanitary ware'),
  ('Painting', 'Surface preparation, primer, finishing coats'),
  ('Tiling', 'Floor & wall tiles, waterproofing, grouting'),
  ('Fitting & Fabrication', 'Aluminium, steel, glass, gypsum board, shelving'),
  ('General Labour', 'Site clearing, loading, mixing, assistance'),
  ('Refrigeration & HVAC', 'Commercial cold rooms, ducting, compressors')
) AS v(name, description)
WHERE NOT EXISTS (SELECT 1 FROM trades t WHERE t.name = v.name);

-- 6. Clients (2 items)
INSERT INTO clients (client_code, name, organization, phone, email, billing_address, status, created_at, updated_at)
VALUES
  ('CLI-021', 'G&P Commercial Properties', 'G&P Holdings Ltd', '+44 115 900 2100', 'contracts@gp-properties.co.uk', '100 Commercial Way, Gainsborough, UK', 'active', NOW(), NOW()),
  ('CLI-023', 'AJ Retail & Hospitality Ltd', 'AJ Enterprises Group', '+44 1484 550 230', 'admin@aj-retail.co.uk', '45 Market Square, Huddersfield, UK', 'active', NOW(), NOW())
ON CONFLICT (client_code) DO UPDATE SET
  name = EXCLUDED.name, organization = EXCLUDED.organization, phone = EXCLUDED.phone, email = EXCLUDED.email, billing_address = EXCLUDED.billing_address, status = EXCLUDED.status, updated_at = NOW();

-- 7. Projects (PRJ-021 & PRJ-023)
INSERT INTO projects (project_code, client_id, title, category, site_address, description, contract_amount, planned_start_date, planned_end_date, status, priority, progress_percent, created_at, updated_at)
SELECT v.project_code, c.id, v.title, v.category, v.site_address, v.description, v.contract_amount, v.planned_start_date, v.planned_end_date, v.status, v.priority, v.progress_percent, NOW(), NOW()
FROM (VALUES
  ('PRJ-021', 'CLI-021', 'Project 21 (G&P)', 'Commercial', 'Gainsborough, Lincolnshire, UK', 'Commercial fit-out, electrical cabling, structural joinery, and tiling.', 35000.00, DATE '2026-09-04', DATE '2026-11-30', 'Active', 'High', 70),
  ('PRJ-023', 'CLI-023', 'Project 23 (AJ)', 'Commercial', 'Huddersfield / Barnsley, West Yorkshire, UK', 'Retail supermarket & cold room refrigeration fit-out, shelving, and MEP.', 100000.00, DATE '2026-10-10', DATE '2026-12-15', 'Active', 'High', 45)
) AS v(project_code, client_code, title, category, site_address, description, contract_amount, planned_start_date, planned_end_date, status, priority, progress_percent)
JOIN clients c ON c.client_code = v.client_code
ON CONFLICT (project_code) DO UPDATE SET
  title = EXCLUDED.title, category = EXCLUDED.category, site_address = EXCLUDED.site_address, description = EXCLUDED.description,
  contract_amount = EXCLUDED.contract_amount, planned_start_date = EXCLUDED.planned_start_date, planned_end_date = EXCLUDED.planned_end_date,
  status = EXCLUDED.status, priority = EXCLUDED.priority, progress_percent = EXCLUDED.progress_percent, updated_at = NOW();

-- 8. Vendors (21 items)
INSERT INTO vendors (vendor_code, name, type, phone, email, status, created_at, updated_at)
VALUES
  ('VEN-001', 'TradePoint', 'supplier', '+44 800 451 2403', 'orders@tradepoint.co.uk', 'active', NOW(), NOW()),
  ('VEN-002', 'Wickes', 'supplier', '+44 800 870 9845', 'customercare@wickes.co.uk', 'active', NOW(), NOW()),
  ('VEN-003', 'CEF (City Electrical Factors)', 'supplier', '+44 800 406 8799', 'sales@cef.co.uk', 'active', NOW(), NOW()),
  ('VEN-004', 'B&Q', 'supplier', '+44 800 858 2987', 'business@diy.com', 'active', NOW(), NOW()),
  ('VEN-005', 'Shoptek UK Ltd', 'subcontractor', '+44 800 337 4039', 'sales@shoptek.co.uk', 'active', NOW(), NOW()),
  ('VEN-006', 'Commercial Refrigeration Ltd', 'subcontractor', '+44 800 628 8611', 'orders@coldrooms.co.uk', 'active', NOW(), NOW()),
  ('VEN-007', 'Times Express', 'supplier', '+44 800 574 6630', 'fuel@timesexpress.co.uk', 'active', NOW(), NOW()),
  ('VEN-008', 'Co-op Petrol', 'supplier', '+44 800 317 4009', 'fuel@coop.co.uk', 'active', NOW(), NOW()),
  ('VEN-009', 'Morrisons Petrol', 'supplier', '+44 800 225 7043', 'fuel@morrisons.co.uk', 'active', NOW(), NOW()),
  ('VEN-010', 'Bradbury Fuel', 'supplier', '+44 800 974 2862', 'fuel@bradbury.co.uk', 'active', NOW(), NOW()),
  ('VEN-011', 'Aldi', 'supplier', '+44 800 930 2363', 'store@aldi.co.uk', 'active', NOW(), NOW()),
  ('VEN-012', 'Lidl', 'supplier', '+44 800 394 4722', 'store@lidl.co.uk', 'active', NOW(), NOW()),
  ('VEN-013', 'Tesco', 'supplier', '+44 800 768 1640', 'store@tesco.co.uk', 'active', NOW(), NOW()),
  ('VEN-014', 'High Gate Mini Market', 'supplier', '+44 800 386 7864', 'highgate@groceries.co.uk', 'active', NOW(), NOW()),
  ('VEN-015', 'Skip Hire Services', 'subcontractor', '+44 800 710 9001', 'skips@wasteuk.co.uk', 'active', NOW(), NOW()),
  ('VEN-016', 'Hotel Accommodation', 'service', '+44 800 757 2029', 'booking@hoteluk.co.uk', 'active', NOW(), NOW()),
  ('VEN-017', 'Logistics Partner', 'service', '+44 800 137 5045', 'dispatch@logistics.co.uk', 'active', NOW(), NOW()),
  ('VEN-018', 'General Building Materials', 'supplier', '+44 800 337 7955', 'sales@buildingmaterials.co.uk', 'active', NOW(), NOW()),
  ('VEN-019', 'Electrical Supplies', 'supplier', '+44 800 473 8578', 'sales@electricalsupplies.co.uk', 'active', NOW(), NOW()),
  ('VEN-020', 'Site Food', 'supplier', '+44 800 331 6280', 'catering@sitefood.co.uk', 'active', NOW(), NOW()),
  ('VEN-021', 'Fuel Station', 'supplier', '+44 800 806 5212', 'fuel@fuelstation.co.uk', 'active', NOW(), NOW())
ON CONFLICT (vendor_code) DO UPDATE SET
  name = EXCLUDED.name, type = EXCLUDED.type, phone = EXCLUDED.phone, email = EXCLUDED.email, status = EXCLUDED.status, updated_at = NOW();

-- 9. Workers (8 items)
INSERT INTO workers (worker_code, name, trade_id, contact, join_date, status, created_at, updated_at)
SELECT v.worker_code, v.name, t.id, v.contact, v.join_date, 'active', NOW(), NOW()
FROM (VALUES
  ('WRK-001', 'Siri', 'Carpentry', '+44 7700 984636', DATE '2026-09-01'),
  ('WRK-002', 'Raj', 'General Labour', '+44 7700 938829', DATE '2026-09-01'),
  ('WRK-003', 'Suganthan', 'Fitting & Fabrication', '+44 7700 958082', DATE '2026-09-01'),
  ('WRK-004', 'Jasinthan', 'Tiling', '+44 7700 990902', DATE '2026-09-01'),
  ('WRK-005', 'Kopi', 'Fitting & Fabrication', '+44 7700 937722', DATE '2026-09-01'),
  ('WRK-006', 'Mathan', 'Electrical', '+44 7700 982182', DATE '2026-09-01'),
  ('WRK-007', 'Suman', 'Tiling', '+44 7700 983081', DATE '2026-09-01'),
  ('WRK-008', 'Pakeenthiran', 'Carpentry', '+44 7700 993826', DATE '2026-09-01')
) AS v(worker_code, name, trade_name, contact, join_date)
JOIN trades t ON t.name = v.trade_name
ON CONFLICT (worker_code) DO UPDATE SET
  name = EXCLUDED.name, trade_id = EXCLUDED.trade_id, contact = EXCLUDED.contact, status = EXCLUDED.status, updated_at = NOW();

-- 10. Wage Rates (8 items)
INSERT INTO wage_rates (worker_id, rate_type, rate_amount, valid_from, valid_to, created_at, updated_at)
SELECT w.id, v.rate_type, v.rate_amount, v.valid_from, NULL, NOW(), NOW()
FROM (VALUES
  ('WRK-001', 'Daily', 80.00, DATE '2026-09-01'),
  ('WRK-002', 'Daily', 70.00, DATE '2026-09-01'),
  ('WRK-003', 'Daily', 100.00, DATE '2026-09-01'),
  ('WRK-004', 'Daily', 100.00, DATE '2026-09-01'),
  ('WRK-005', 'Daily', 80.00, DATE '2026-09-01'),
  ('WRK-006', 'Daily', 120.00, DATE '2026-09-01'),
  ('WRK-007', 'Daily', 100.00, DATE '2026-09-01'),
  ('WRK-008', 'Daily', 80.00, DATE '2026-09-01')
) AS v(worker_code, rate_type, rate_amount, valid_from)
JOIN workers w ON w.worker_code = v.worker_code
WHERE NOT EXISTS (SELECT 1 FROM wage_rates wr WHERE wr.worker_id = w.id AND wr.valid_from = v.valid_from);

-- 11. Expenses (77 items: 37 for PRJ-021, 40 for PRJ-023)
INSERT INTO expenses (expense_code, expense_date, vendor_id, state, total_amount, tax_amount, invoice_no, notes, created_by, created_at, updated_at)
SELECT v.expense_code, v.expense_date, ven.id, 'Posted', v.total_amount, 0.00, v.invoice_no, v.notes, COALESCE((SELECT id FROM users WHERE email = 'admin@vextroo.com' LIMIT 1), (SELECT id FROM users LIMIT 1)), NOW(), NOW()
FROM (VALUES
  ('EXP-21-0001', DATE '2026-09-02', 'VEN-011', 56.86, 'REC-f60d81ed', 'Aldi Gainsborough – groceries'),
  ('EXP-21-0002', DATE '2026-09-03', 'VEN-012', 95.02, 'REC-b8a9f964', 'Lidl Gainsborough – groceries'),
  ('EXP-21-0003', DATE '2026-09-03', 'VEN-001', 521.72, 'REC-cb9a20ab', 'TradePoint Gainsborough – tile adhesive, sharp sand, Mastercrete, Easi-Fill, Polycell filler, brushes, white spirit, mesh tape, mixing paddle, Mac SDS hammer drill, sanding sheets, rubble sacks, Henry dust bags, batteries, insulation foam, gloves, Mac step ladder'),
  ('EXP-21-0004', DATE '2026-09-03', 'VEN-001', 12.60, 'REC-4123770e', 'TradePoint Gainsborough – 2 × 42L flexi tubs'),
  ('EXP-21-0005', DATE '2026-09-03', 'VEN-007', 93.37, 'REC-fe6b7655', 'Times Express Gainsborough – diesel, 51.90 L @ 179.9p'),
  ('EXP-21-0006', DATE '2026-09-05', 'VEN-002', 195.30, 'REC-71bd7462', 'Wickes Daybrook – 2 Mapei tile adhesive, 6 Gyproc Easi-Fill 10kg'),
  ('EXP-21-0007', DATE '2026-09-07', 'VEN-001', 10.80, 'REC-cbeaf6f7', 'TradePoint Gainsborough – 2 fibreglass mesh jointing tape'),
  ('EXP-21-0008', DATE '2026-09-07', 'VEN-003', 223.02, 'REC-f796cf4b', 'CEF Mansfield – 3 × 1.5mm grey cable 100m reels (Bill No: MSO/401070)'),
  ('EXP-21-0009', DATE '2026-09-07', 'VEN-007', 44.95, 'REC-2f9d7239', 'Times Express Gainsborough – unleaded, 25.59 L @ 165.9p'),
  ('EXP-21-0010', DATE '2026-09-14', 'VEN-015', 700.00, 'REC-7bd75924', 'Skip (2 × £350)'),
  ('EXP-21-0011', DATE '2026-09-14', 'VEN-018', 2100.00, 'REC-b91dc001', 'Floor'),
  ('EXP-21-0012', DATE '2026-09-14', 'VEN-001', 772.82, 'REC-d332b0f9', 'TradePoint Gainsborough – emulsion & gloss paints, plaster primer, sand, electrical tapes, screws, jigsaw blades, cut disc, DeWalt multi-tool set, PVA, 17 CLS timber (70 items)'),
  ('EXP-21-0013', DATE '2026-09-15', 'VEN-003', 482.65, 'REC-68970d38', 'CEF Mansfield – 3 IP65 bulkheads, 54 fire-rated GU10 downlights, 54 GU10 lamps, 175 connector blocks (Bill No: MSO/401576)'),
  ('EXP-21-0014', DATE '2026-09-17', 'VEN-001', 75.42, 'REC-88488159', 'TradePoint Nottingham – 6 wallboards 2400×1200×12.5mm'),
  ('EXP-21-0015', DATE '2026-09-22', 'VEN-019', 450.00, 'REC-44b2dd14', 'Electric'),
  ('EXP-21-0016', DATE '2026-09-22', 'VEN-018', 50.00, 'REC-2d50a50d', 'Material'),
  ('EXP-21-0017', DATE '2026-09-22', 'VEN-020', 150.00, 'REC-6ce69404', 'Food'),
  ('EXP-21-0018', DATE '2026-09-22', 'VEN-021', 50.00, 'REC-6558f164', 'Petrol'),
  ('EXP-21-0019', DATE '2026-10-06', 'VEN-002', 493.65, 'REC-d370437d', 'Wickes Daybrook – 11 packs Torus white skirting, CLS door lining, 2 caulk, sharp sand'),
  ('EXP-21-0020', DATE '2026-10-10', 'VEN-001', 1072.37, 'REC-f49649c0', 'TradePoint Sheffield (Queens Road) – 11 Milestone anthracite 60×60 floor tiles, 24 packs Imperiali 60×60 floor tiles, 900mm manual tile cutter, 12 external round PVC trims, 2 Mapei fast-set tile adhesive 20kg, 300 tile levelling clips, 3 Gyproc plaster cove, nitrile gloves (Ref: 0022 1248 124830)'),
  ('EXP-21-0021', DATE '2026-10-10', 'VEN-008', 61.34, 'REC-8a994c46', 'Co-op Birley Moor Road – diesel, 30.84 L @ £1.989/L'),
  ('EXP-21-0022', DATE '2026-10-10', 'VEN-018', 450.00, 'REC-0af071dc', 'Material for tiles equipment'),
  ('EXP-21-0023', DATE '2026-10-11', 'VEN-014', 61.07, 'REC-23104f84', 'High Gate Mini Market (Tamil shop), Sheffield – groceries'),
  ('EXP-21-0024', DATE '2026-10-12', 'VEN-018', 91.22, 'REC-7672387e', 'Sanding paper'),
  ('EXP-21-0025', DATE '2026-10-12', 'VEN-013', 80.61, 'REC-74cec682', 'Tesco Gainsborough – groceries'),
  ('EXP-21-0026', DATE '2026-10-12', 'VEN-004', 3421.57, 'REC-8f57949a', 'B&Q kitchen – design price'),
  ('EXP-21-0027', DATE '2026-10-12', 'VEN-004', 2197.50, 'REC-6249a094', 'B&Q bathroom – design price'),
  ('EXP-21-0028', DATE '2026-10-14', 'VEN-020', 100.00, 'REC-8a432f81', 'Food'),
  ('EXP-21-0029', DATE '2026-10-14', 'VEN-018', 474.00, 'REC-6ae89afd', 'Material'),
  ('EXP-21-0030', DATE '2026-10-19', 'VEN-020', 100.00, 'REC-c00ccab2', 'Food'),
  ('EXP-21-0031', DATE '2026-10-19', 'VEN-018', 250.00, 'REC-1c973a6a', 'Material'),
  ('EXP-21-0032', DATE '2026-10-19', 'VEN-019', 465.00, 'REC-e6b4998d', 'Electric'),
  ('EXP-21-0033', DATE '2026-10-23', 'VEN-018', 180.00, 'REC-ff37869b', 'Adhesive'),
  ('EXP-21-0034', DATE '2026-10-23', 'VEN-020', 85.00, 'REC-10c095df', 'Food'),
  ('EXP-21-0035', DATE '2026-10-24', 'VEN-020', 80.00, 'REC-f9856dd6', 'Food'),
  ('EXP-21-0036', DATE '2026-10-24', 'VEN-019', 465.00, 'REC-9b8f4274', 'Electric'),
  ('EXP-21-0037', DATE '2026-10-24', 'VEN-018', 65.00, 'REC-2a28f31d', 'Heating isolation'),
  ('EXP-23-0038', DATE '2026-10-11', 'VEN-017', 300.00, 'REC-de9debd6', 'Delivery'),
  ('EXP-23-0039', DATE '2026-10-11', 'VEN-018', 2300.00, 'REC-b0af53a8', 'Material'),
  ('EXP-23-0040', DATE '2026-10-11', 'VEN-009', 91.71, 'REC-ead80cce', 'Morrisons Barnsley – diesel, 46.34 L @ 197.9p'),
  ('EXP-23-0041', DATE '2026-10-12', 'VEN-008', 55.96, 'REC-319927a1', 'Co-op SGN Birley Moor Road – unleaded, 32.37 L @ £1.729/L'),
  ('EXP-23-0042', DATE '2026-10-12', 'VEN-001', 195.21, 'REC-253b2377', 'TradePoint Bradley Mills, Huddersfield – tools/materials'),
  ('EXP-23-0043', DATE '2026-10-12', 'VEN-004', 436.80, 'REC-89a56ac4', 'B&Q card transaction – 13:57'),
  ('EXP-23-0044', DATE '2026-10-12', 'VEN-004', 1708.85, 'REC-1e9741a3', 'B&Q card transaction – 17:04'),
  ('EXP-23-0045', DATE '2026-10-12', 'VEN-020', 100.00, 'REC-a685417e', 'Food'),
  ('EXP-23-0046', DATE '2026-10-12', 'VEN-016', 1200.00, 'REC-9cd0043c', 'Hotel booking'),
  ('EXP-23-0047', DATE '2026-10-14', 'VEN-015', 500.00, 'REC-a43ed7c8', 'Skip'),
  ('EXP-23-0048', DATE '2026-10-15', 'VEN-005', 8466.72, 'REC-84b49f69', 'Shoptek invoice – coffee station, counter/drawers and slat euro hooks'),
  ('EXP-23-0049', DATE '2026-10-15', 'VEN-004', 568.83, 'REC-03da2192', 'B&Q card transaction – 14:51'),
  ('EXP-23-0050', DATE '2026-10-15', 'VEN-020', 120.00, 'REC-7c0dcb8f', 'Food'),
  ('EXP-23-0051', DATE '2026-10-15', 'VEN-021', 60.00, 'REC-5b84e4f8', 'Petrol'),
  ('EXP-23-0052', DATE '2026-10-15', 'VEN-020', 100.00, 'REC-7c0dcb8f', 'Food'),
  ('EXP-23-0053', DATE '2026-10-16', 'VEN-006', 19200.00, 'REC-19637b6c', 'Fridge order (order value; payment not evidenced)'),
  ('EXP-23-0054', DATE '2026-10-17', 'VEN-018', 150.00, 'REC-4d7cbe93', 'Material'),
  ('EXP-23-0055', DATE '2026-10-17', 'VEN-020', 100.00, 'REC-aa557b38', 'Food'),
  ('EXP-23-0056', DATE '2026-10-17', 'VEN-010', 83.89, 'REC-91adfe50', 'Bradbury, Stockton-on-Tees – unleaded, 48.80 L'),
  ('EXP-23-0057', DATE '2026-10-17', 'VEN-008', 56.47, 'REC-961c67bb', 'Co-op SGN Birley Moor Road – fuel receipt'),
  ('EXP-23-0058', DATE '2026-10-19', 'VEN-018', 650.00, 'REC-1c973a6a', 'Material'),
  ('EXP-23-0059', DATE '2026-10-17', 'VEN-005', 7362.90, 'REC-e1681a7c', 'Shoptek UK Ltd bank transfer – ref. Vextroo group (included as requested)'),
  ('EXP-23-0060', DATE '2026-10-20', 'VEN-018', 3600.00, 'REC-80d25f26', 'Shop front'),
  ('EXP-23-0061', DATE '2026-10-20', 'VEN-018', 16000.00, 'REC-613cbe61', 'Shelving'),
  ('EXP-23-0062', DATE '2026-10-20', 'VEN-018', 150.00, 'REC-8bc7dcbb', 'Shutter key'),
  ('EXP-23-0063', DATE '2026-10-20', 'VEN-018', 250.00, 'REC-df5e34e8', 'Material'),
  ('EXP-23-0064', DATE '2026-10-20', 'VEN-020', 100.00, 'REC-0cdb2468', 'Food'),
  ('EXP-23-0065', DATE '2026-10-20', 'VEN-017', 200.00, 'REC-66a621de', 'Taxi'),
  ('EXP-23-0066', DATE '2026-10-20', 'VEN-017', 750.00, 'REC-9339713f', 'Transport'),
  ('EXP-23-0067', DATE '2026-10-20', 'VEN-021', 150.00, 'REC-ec73c9da', 'Fuel'),
  ('EXP-23-0068', DATE '2026-10-20', 'VEN-018', 300.00, 'REC-fba253c8', 'Other expense'),
  ('EXP-23-0069', DATE '2026-10-22', 'VEN-003', 1981.11, 'REC-eaece2ee', 'CEF Huddersfield (cash sale, delivered to Skelmanthorpe) – RCBOs/MCBs, 1.0/1.5/2.5mm grey cable 100m reels, 20mm flexible conduit, adaptable & junction boxes, Wago 221 connectors, switches & sockets, drill & screw bit set (Bill No: HUD/438079)'),
  ('EXP-23-0070', DATE '2026-10-23', 'VEN-016', 500.00, 'REC-de5834b3', 'Hotel'),
  ('EXP-23-0071', DATE '2026-10-23', 'VEN-018', 250.00, 'REC-7818e8f1', 'Material'),
  ('EXP-23-0072', DATE '2026-10-23', 'VEN-018', 1100.00, 'REC-1c7d828a', 'Materials'),
  ('EXP-23-0073', DATE '2026-10-25', 'VEN-018', 5000.00, 'REC-df09d1d5', 'Shop front – cold room'),
  ('EXP-23-0074', DATE '2026-10-25', 'VEN-018', 50.00, 'REC-32858e88', 'Screws'),
  ('EXP-23-0075', DATE '2026-10-25', 'VEN-020', 150.00, 'REC-529eaf7e', 'Food'),
  ('EXP-23-0076', DATE '2026-10-25', 'VEN-021', 90.00, 'REC-af2114a7', 'Fuel'),
  ('EXP-23-0077', DATE '2026-10-26', 'VEN-016', 500.00, 'REC-3dbdaa10', 'House (accommodation)')
) AS v(expense_code, expense_date, vendor_code, total_amount, invoice_no, notes)
JOIN vendors ven ON ven.vendor_code = v.vendor_code
ON CONFLICT (expense_code) DO UPDATE SET
  total_amount = EXCLUDED.total_amount, state = EXCLUDED.state, notes = EXCLUDED.notes, updated_at = NOW();

-- 12. Expense Allocations (77 items)
INSERT INTO expense_allocations (expense_id, project_id, category_id, description, quantity, unit_price, line_total, is_overhead, created_at, updated_at)
SELECT e.id, p.id, c.id, e.notes, 1.00, e.total_amount, e.total_amount, FALSE, NOW(), NOW()
FROM (VALUES
  ('EXP-21-0001', 'PRJ-021', 'Food'),
  ('EXP-21-0002', 'PRJ-021', 'Food'),
  ('EXP-21-0003', 'PRJ-021', 'Materials'),
  ('EXP-21-0004', 'PRJ-021', 'Materials'),
  ('EXP-21-0005', 'PRJ-021', 'Petrol'),
  ('EXP-21-0006', 'PRJ-021', 'Materials'),
  ('EXP-21-0007', 'PRJ-021', 'Materials'),
  ('EXP-21-0008', 'PRJ-021', 'Electrical'),
  ('EXP-21-0009', 'PRJ-021', 'Petrol'),
  ('EXP-21-0010', 'PRJ-021', 'Skip hire'),
  ('EXP-21-0011', 'PRJ-021', 'Fit-out'),
  ('EXP-21-0012', 'PRJ-021', 'Materials'),
  ('EXP-21-0013', 'PRJ-021', 'Electrical'),
  ('EXP-21-0014', 'PRJ-021', 'Materials'),
  ('EXP-21-0015', 'PRJ-021', 'Electrical'),
  ('EXP-21-0016', 'PRJ-021', 'Materials'),
  ('EXP-21-0017', 'PRJ-021', 'Food'),
  ('EXP-21-0018', 'PRJ-021', 'Petrol'),
  ('EXP-21-0019', 'PRJ-021', 'Materials'),
  ('EXP-21-0020', 'PRJ-021', 'Materials'),
  ('EXP-21-0021', 'PRJ-021', 'Petrol'),
  ('EXP-21-0022', 'PRJ-021', 'Materials'),
  ('EXP-21-0023', 'PRJ-021', 'Food'),
  ('EXP-21-0024', 'PRJ-021', 'Materials'),
  ('EXP-21-0025', 'PRJ-021', 'Food'),
  ('EXP-21-0026', 'PRJ-021', 'Fit-out'),
  ('EXP-21-0027', 'PRJ-021', 'Fit-out'),
  ('EXP-21-0028', 'PRJ-021', 'Food'),
  ('EXP-21-0029', 'PRJ-021', 'Materials'),
  ('EXP-21-0030', 'PRJ-021', 'Food'),
  ('EXP-21-0031', 'PRJ-021', 'Materials'),
  ('EXP-21-0032', 'PRJ-021', 'Electrical'),
  ('EXP-21-0033', 'PRJ-021', 'Materials'),
  ('EXP-21-0034', 'PRJ-021', 'Food'),
  ('EXP-21-0035', 'PRJ-021', 'Food'),
  ('EXP-21-0036', 'PRJ-021', 'Electrical'),
  ('EXP-21-0037', 'PRJ-021', 'Materials'),
  ('EXP-23-0038', 'PRJ-023', 'Delivery'),
  ('EXP-23-0039', 'PRJ-023', 'Materials'),
  ('EXP-23-0040', 'PRJ-023', 'Petrol'),
  ('EXP-23-0041', 'PRJ-023', 'Petrol'),
  ('EXP-23-0042', 'PRJ-023', 'Materials'),
  ('EXP-23-0043', 'PRJ-023', 'Materials'),
  ('EXP-23-0044', 'PRJ-023', 'Materials'),
  ('EXP-23-0045', 'PRJ-023', 'Food'),
  ('EXP-23-0046', 'PRJ-023', 'Hotel'),
  ('EXP-23-0047', 'PRJ-023', 'Skip hire'),
  ('EXP-23-0048', 'PRJ-023', 'Fit-out'),
  ('EXP-23-0049', 'PRJ-023', 'Materials'),
  ('EXP-23-0050', 'PRJ-023', 'Food'),
  ('EXP-23-0051', 'PRJ-023', 'Petrol'),
  ('EXP-23-0052', 'PRJ-023', 'Food'),
  ('EXP-23-0053', 'PRJ-023', 'Refrigeration'),
  ('EXP-23-0054', 'PRJ-023', 'Materials'),
  ('EXP-23-0055', 'PRJ-023', 'Food'),
  ('EXP-23-0056', 'PRJ-023', 'Petrol'),
  ('EXP-23-0057', 'PRJ-023', 'Petrol'),
  ('EXP-23-0058', 'PRJ-023', 'Materials'),
  ('EXP-23-0059', 'PRJ-023', 'Shoptek payment'),
  ('EXP-23-0060', 'PRJ-023', 'Fit-out'),
  ('EXP-23-0061', 'PRJ-023', 'Fit-out'),
  ('EXP-23-0062', 'PRJ-023', 'Materials'),
  ('EXP-23-0063', 'PRJ-023', 'Materials'),
  ('EXP-23-0064', 'PRJ-023', 'Food'),
  ('EXP-23-0065', 'PRJ-023', 'Transport'),
  ('EXP-23-0066', 'PRJ-023', 'Transport'),
  ('EXP-23-0067', 'PRJ-023', 'Petrol'),
  ('EXP-23-0068', 'PRJ-023', 'Other'),
  ('EXP-23-0069', 'PRJ-023', 'Electrical'),
  ('EXP-23-0070', 'PRJ-023', 'Hotel'),
  ('EXP-23-0071', 'PRJ-023', 'Materials'),
  ('EXP-23-0072', 'PRJ-023', 'Materials'),
  ('EXP-23-0073', 'PRJ-023', 'Fit-out'),
  ('EXP-23-0074', 'PRJ-023', 'Materials'),
  ('EXP-23-0075', 'PRJ-023', 'Food'),
  ('EXP-23-0076', 'PRJ-023', 'Petrol'),
  ('EXP-23-0077', 'PRJ-023', 'Hotel')
) AS v(expense_code, project_code, category_name)
JOIN expenses e ON e.expense_code = v.expense_code
JOIN projects p ON p.project_code = v.project_code
JOIN expense_categories c ON c.name = v.category_name
WHERE NOT EXISTS (SELECT 1 FROM expense_allocations ea WHERE ea.expense_id = e.id);

-- 13. Work Logs (159 confirmed attendance days)
INSERT INTO work_logs (worker_id, project_id, work_date, hours, days, attendance_state, overtime_hours, overtime_amount, state, notes, created_at, updated_at)
SELECT w.id, p.id, v.work_date, 8.00, 1.00, 'Present', 0.00, 0.00, 'Confirmed', 'Site operations at ' || p.title, NOW(), NOW()
FROM (VALUES
  ('WRK-001', 'PRJ-021', DATE '2026-09-04'),
  ('WRK-001', 'PRJ-021', DATE '2026-09-05'),
  ('WRK-001', 'PRJ-021', DATE '2026-09-06'),
  ('WRK-001', 'PRJ-021', DATE '2026-09-07'),
  ('WRK-001', 'PRJ-021', DATE '2026-09-08'),
  ('WRK-001', 'PRJ-021', DATE '2026-09-09'),
  ('WRK-001', 'PRJ-021', DATE '2026-09-10'),
  ('WRK-001', 'PRJ-021', DATE '2026-09-11'),
  ('WRK-001', 'PRJ-021', DATE '2026-09-12'),
  ('WRK-001', 'PRJ-021', DATE '2026-09-14'),
  ('WRK-001', 'PRJ-021', DATE '2026-09-15'),
  ('WRK-001', 'PRJ-021', DATE '2026-09-16'),
  ('WRK-001', 'PRJ-021', DATE '2026-09-17'),
  ('WRK-001', 'PRJ-021', DATE '2026-09-18'),
  ('WRK-001', 'PRJ-021', DATE '2026-09-19'),
  ('WRK-001', 'PRJ-021', DATE '2026-09-20'),
  ('WRK-001', 'PRJ-021', DATE '2026-09-21'),
  ('WRK-001', 'PRJ-021', DATE '2026-09-22'),
  ('WRK-001', 'PRJ-021', DATE '2026-09-26'),
  ('WRK-001', 'PRJ-021', DATE '2026-09-27'),
  ('WRK-001', 'PRJ-021', DATE '2026-09-28'),
  ('WRK-001', 'PRJ-021', DATE '2026-09-29'),
  ('WRK-001', 'PRJ-021', DATE '2026-09-30'),
  ('WRK-001', 'PRJ-021', DATE '2026-10-01'),
  ('WRK-001', 'PRJ-021', DATE '2026-10-02'),
  ('WRK-001', 'PRJ-021', DATE '2026-10-03'),
  ('WRK-001', 'PRJ-021', DATE '2026-10-04'),
  ('WRK-001', 'PRJ-021', DATE '2026-10-05'),
  ('WRK-001', 'PRJ-021', DATE '2026-10-06'),
  ('WRK-001', 'PRJ-021', DATE '2026-10-07'),
  ('WRK-001', 'PRJ-021', DATE '2026-10-08'),
  ('WRK-001', 'PRJ-021', DATE '2026-10-09'),
  ('WRK-001', 'PRJ-021', DATE '2026-10-10'),
  ('WRK-001', 'PRJ-021', DATE '2026-10-12'),
  ('WRK-001', 'PRJ-021', DATE '2026-10-13'),
  ('WRK-001', 'PRJ-021', DATE '2026-10-14'),
  ('WRK-001', 'PRJ-021', DATE '2026-10-15'),
  ('WRK-001', 'PRJ-021', DATE '2026-10-16'),
  ('WRK-001', 'PRJ-021', DATE '2026-10-17'),
  ('WRK-001', 'PRJ-021', DATE '2026-10-19'),
  ('WRK-001', 'PRJ-021', DATE '2026-10-20'),
  ('WRK-001', 'PRJ-021', DATE '2026-10-21'),
  ('WRK-001', 'PRJ-021', DATE '2026-10-22'),
  ('WRK-001', 'PRJ-021', DATE '2026-10-23'),
  ('WRK-001', 'PRJ-021', DATE '2026-10-24'),
  ('WRK-002', 'PRJ-021', DATE '2026-09-04'),
  ('WRK-002', 'PRJ-021', DATE '2026-09-05'),
  ('WRK-002', 'PRJ-021', DATE '2026-09-06'),
  ('WRK-003', 'PRJ-021', DATE '2026-09-06'),
  ('WRK-003', 'PRJ-021', DATE '2026-09-07'),
  ('WRK-003', 'PRJ-021', DATE '2026-09-08'),
  ('WRK-003', 'PRJ-021', DATE '2026-09-09'),
  ('WRK-003', 'PRJ-021', DATE '2026-09-10'),
  ('WRK-003', 'PRJ-021', DATE '2026-09-11'),
  ('WRK-003', 'PRJ-021', DATE '2026-09-12'),
  ('WRK-003', 'PRJ-021', DATE '2026-09-14'),
  ('WRK-003', 'PRJ-021', DATE '2026-09-15'),
  ('WRK-003', 'PRJ-021', DATE '2026-09-16'),
  ('WRK-003', 'PRJ-021', DATE '2026-09-17'),
  ('WRK-003', 'PRJ-021', DATE '2026-09-18'),
  ('WRK-003', 'PRJ-021', DATE '2026-09-19'),
  ('WRK-003', 'PRJ-021', DATE '2026-09-20'),
  ('WRK-003', 'PRJ-021', DATE '2026-09-21'),
  ('WRK-003', 'PRJ-021', DATE '2026-09-22'),
  ('WRK-003', 'PRJ-021', DATE '2026-09-26'),
  ('WRK-003', 'PRJ-021', DATE '2026-09-27'),
  ('WRK-003', 'PRJ-021', DATE '2026-09-28'),
  ('WRK-003', 'PRJ-021', DATE '2026-09-29'),
  ('WRK-003', 'PRJ-021', DATE '2026-09-30'),
  ('WRK-003', 'PRJ-021', DATE '2026-10-01'),
  ('WRK-003', 'PRJ-021', DATE '2026-10-02'),
  ('WRK-003', 'PRJ-021', DATE '2026-10-03'),
  ('WRK-003', 'PRJ-021', DATE '2026-10-04'),
  ('WRK-003', 'PRJ-021', DATE '2026-10-05'),
  ('WRK-003', 'PRJ-021', DATE '2026-10-06'),
  ('WRK-003', 'PRJ-021', DATE '2026-10-07'),
  ('WRK-003', 'PRJ-021', DATE '2026-10-08'),
  ('WRK-003', 'PRJ-021', DATE '2026-10-09'),
  ('WRK-003', 'PRJ-021', DATE '2026-10-10'),
  ('WRK-003', 'PRJ-021', DATE '2026-10-12'),
  ('WRK-003', 'PRJ-021', DATE '2026-10-13'),
  ('WRK-003', 'PRJ-021', DATE '2026-10-14'),
  ('WRK-003', 'PRJ-021', DATE '2026-10-15'),
  ('WRK-003', 'PRJ-021', DATE '2026-10-16'),
  ('WRK-003', 'PRJ-021', DATE '2026-10-17'),
  ('WRK-003', 'PRJ-021', DATE '2026-10-19'),
  ('WRK-003', 'PRJ-021', DATE '2026-10-20'),
  ('WRK-003', 'PRJ-021', DATE '2026-10-21'),
  ('WRK-003', 'PRJ-021', DATE '2026-10-22'),
  ('WRK-003', 'PRJ-021', DATE '2026-10-23'),
  ('WRK-003', 'PRJ-021', DATE '2026-10-24'),
  ('WRK-004', 'PRJ-021', DATE '2026-10-16'),
  ('WRK-004', 'PRJ-021', DATE '2026-10-17'),
  ('WRK-004', 'PRJ-021', DATE '2026-10-18'),
  ('WRK-004', 'PRJ-021', DATE '2026-10-19'),
  ('WRK-004', 'PRJ-021', DATE '2026-10-20'),
  ('WRK-004', 'PRJ-021', DATE '2026-10-21'),
  ('WRK-004', 'PRJ-021', DATE '2026-10-22'),
  ('WRK-004', 'PRJ-021', DATE '2026-10-23'),
  ('WRK-004', 'PRJ-021', DATE '2026-10-24'),
  ('WRK-005', 'PRJ-023', DATE '2026-10-10'),
  ('WRK-005', 'PRJ-023', DATE '2026-10-11'),
  ('WRK-005', 'PRJ-023', DATE '2026-10-12'),
  ('WRK-005', 'PRJ-023', DATE '2026-10-13'),
  ('WRK-005', 'PRJ-023', DATE '2026-10-15'),
  ('WRK-005', 'PRJ-023', DATE '2026-10-17'),
  ('WRK-005', 'PRJ-023', DATE '2026-10-18'),
  ('WRK-005', 'PRJ-023', DATE '2026-10-19'),
  ('WRK-005', 'PRJ-023', DATE '2026-10-21'),
  ('WRK-005', 'PRJ-023', DATE '2026-10-22'),
  ('WRK-005', 'PRJ-023', DATE '2026-10-23'),
  ('WRK-005', 'PRJ-023', DATE '2026-10-24'),
  ('WRK-005', 'PRJ-023', DATE '2026-10-25'),
  ('WRK-006', 'PRJ-023', DATE '2026-10-12'),
  ('WRK-006', 'PRJ-023', DATE '2026-10-13'),
  ('WRK-006', 'PRJ-023', DATE '2026-10-14'),
  ('WRK-006', 'PRJ-023', DATE '2026-10-15'),
  ('WRK-006', 'PRJ-023', DATE '2026-10-17'),
  ('WRK-006', 'PRJ-023', DATE '2026-10-18'),
  ('WRK-006', 'PRJ-023', DATE '2026-10-19'),
  ('WRK-006', 'PRJ-023', DATE '2026-10-20'),
  ('WRK-006', 'PRJ-023', DATE '2026-10-21'),
  ('WRK-006', 'PRJ-023', DATE '2026-10-22'),
  ('WRK-006', 'PRJ-023', DATE '2026-10-23'),
  ('WRK-006', 'PRJ-023', DATE '2026-10-24'),
  ('WRK-006', 'PRJ-023', DATE '2026-10-25'),
  ('WRK-007', 'PRJ-023', DATE '2026-10-12'),
  ('WRK-007', 'PRJ-023', DATE '2026-10-13'),
  ('WRK-007', 'PRJ-023', DATE '2026-10-14'),
  ('WRK-007', 'PRJ-023', DATE '2026-10-15'),
  ('WRK-007', 'PRJ-023', DATE '2026-10-18'),
  ('WRK-007', 'PRJ-023', DATE '2026-10-19'),
  ('WRK-007', 'PRJ-023', DATE '2026-10-20'),
  ('WRK-007', 'PRJ-023', DATE '2026-10-21'),
  ('WRK-007', 'PRJ-023', DATE '2026-10-22'),
  ('WRK-007', 'PRJ-023', DATE '2026-10-23'),
  ('WRK-007', 'PRJ-023', DATE '2026-10-24'),
  ('WRK-007', 'PRJ-023', DATE '2026-10-25'),
  ('WRK-008', 'PRJ-023', DATE '2026-10-12'),
  ('WRK-008', 'PRJ-023', DATE '2026-10-13'),
  ('WRK-008', 'PRJ-023', DATE '2026-10-14'),
  ('WRK-008', 'PRJ-023', DATE '2026-10-15'),
  ('WRK-008', 'PRJ-023', DATE '2026-10-17'),
  ('WRK-008', 'PRJ-023', DATE '2026-10-18'),
  ('WRK-008', 'PRJ-023', DATE '2026-10-19'),
  ('WRK-008', 'PRJ-023', DATE '2026-10-20'),
  ('WRK-008', 'PRJ-023', DATE '2026-10-21'),
  ('WRK-008', 'PRJ-023', DATE '2026-10-22'),
  ('WRK-008', 'PRJ-023', DATE '2026-10-23'),
  ('WRK-008', 'PRJ-023', DATE '2026-10-24'),
  ('WRK-008', 'PRJ-023', DATE '2026-10-25'),
  ('WRK-002', 'PRJ-023', DATE '2026-10-17'),
  ('WRK-002', 'PRJ-023', DATE '2026-10-18'),
  ('WRK-002', 'PRJ-023', DATE '2026-10-19'),
  ('WRK-002', 'PRJ-023', DATE '2026-10-20'),
  ('WRK-002', 'PRJ-023', DATE '2026-10-22'),
  ('WRK-002', 'PRJ-023', DATE '2026-10-23'),
  ('WRK-002', 'PRJ-023', DATE '2026-10-24'),
  ('WRK-002', 'PRJ-023', DATE '2026-10-25')
) AS v(worker_code, project_code, work_date)
JOIN workers w ON w.worker_code = v.worker_code
JOIN projects p ON p.project_code = v.project_code
WHERE NOT EXISTS (SELECT 1 FROM work_logs wl WHERE wl.worker_id = w.id AND wl.project_id = p.id AND wl.work_date = v.work_date);

-- 14. Payroll Periods (Sept & Oct 2026)
INSERT INTO payroll_periods (month, year, status, calculated_at, locked_at, notes, created_at, updated_at)
VALUES
  (9, 2026, 'Reviewed', NOW(), NOW(), 'September 2026 Ingested Payroll', NOW(), NOW()),
  (10, 2026, 'Reviewed', NOW(), NOW(), 'October 2026 Ingested Payroll', NOW(), NOW())
ON CONFLICT (month, year) DO NOTHING;

-- 15. Payroll Earnings & Project Allocations
INSERT INTO payroll_earnings (period_id, worker_id, rate_type, rate_applied, payable_days, payable_hours, base_pay, overtime_pay, bonus_pay, deduction_amount, gross_earning, applied_advances, payouts_settled, net_payable, calculation_notes, created_at, updated_at)
SELECT pp.id, w.id, 'Daily', v.rate, v.days, v.days * 8, v.gross, 0.00, 0.00, 0.00, v.gross, 0.00, 0.00, v.gross, 'Calculated from confirmed attendance', NOW(), NOW()
FROM (VALUES
  (9, 2026, 'WRK-001', 80.00, 23.00, 1840.00),
  (9, 2026, 'WRK-002', 70.00, 3.00, 210.00),
  (9, 2026, 'WRK-003', 100.00, 21.00, 2100.00),
  (10, 2026, 'WRK-001', 80.00, 22.00, 1760.00),
  (10, 2026, 'WRK-003', 100.00, 22.00, 2200.00),
  (10, 2026, 'WRK-004', 100.00, 9.00, 900.00),
  (10, 2026, 'WRK-005', 80.00, 13.00, 1040.00),
  (10, 2026, 'WRK-006', 120.00, 13.00, 1560.00),
  (10, 2026, 'WRK-007', 100.00, 12.00, 1200.00),
  (10, 2026, 'WRK-008', 80.00, 13.00, 1040.00),
  (10, 2026, 'WRK-002', 70.00, 8.00, 560.00)
) AS v(month, year, worker_code, rate, days, gross)
JOIN payroll_periods pp ON pp.month = v.month AND pp.year = v.year
JOIN workers w ON w.worker_code = v.worker_code
WHERE NOT EXISTS (SELECT 1 FROM payroll_earnings pe WHERE pe.period_id = pp.id AND pe.worker_id = w.id);

INSERT INTO payroll_allocations (earning_id, project_id, allocated_amount, basis, created_at, updated_at)
SELECT pe.id, p.id, v.gross, 'work_logs', NOW(), NOW()
FROM (VALUES
  (9, 2026, 'WRK-001', 'PRJ-021', 1840.00),
  (9, 2026, 'WRK-002', 'PRJ-021', 210.00),
  (9, 2026, 'WRK-003', 'PRJ-021', 2100.00),
  (10, 2026, 'WRK-001', 'PRJ-021', 1760.00),
  (10, 2026, 'WRK-003', 'PRJ-021', 2200.00),
  (10, 2026, 'WRK-004', 'PRJ-021', 900.00),
  (10, 2026, 'WRK-005', 'PRJ-023', 1040.00),
  (10, 2026, 'WRK-006', 'PRJ-023', 1560.00),
  (10, 2026, 'WRK-007', 'PRJ-023', 1200.00),
  (10, 2026, 'WRK-008', 'PRJ-023', 1040.00),
  (10, 2026, 'WRK-002', 'PRJ-023', 560.00)
) AS v(month, year, worker_code, project_code, gross)
JOIN payroll_periods pp ON pp.month = v.month AND pp.year = v.year
JOIN workers w ON w.worker_code = v.worker_code
JOIN payroll_earnings pe ON pe.period_id = pp.id AND pe.worker_id = w.id
JOIN projects p ON p.project_code = v.project_code
WHERE NOT EXISTS (SELECT 1 FROM payroll_allocations pa WHERE pa.earning_id = pe.id AND pa.project_id = p.id);

-- 16. Synchronize Sequences & Return Reconciliation Summary Table
SELECT setval(pg_get_serial_sequence('users', 'id'), COALESCE((SELECT MAX(id) FROM users), 1), (SELECT COUNT(*) > 0 FROM users)),
       setval(pg_get_serial_sequence('clients', 'id'), COALESCE((SELECT MAX(id) FROM clients), 1), (SELECT COUNT(*) > 0 FROM clients)),
       setval(pg_get_serial_sequence('projects', 'id'), COALESCE((SELECT MAX(id) FROM projects), 1), (SELECT COUNT(*) > 0 FROM projects)),
       setval(pg_get_serial_sequence('expense_categories', 'id'), COALESCE((SELECT MAX(id) FROM expense_categories), 1), (SELECT COUNT(*) > 0 FROM expense_categories)),
       setval(pg_get_serial_sequence('trades', 'id'), COALESCE((SELECT MAX(id) FROM trades), 1), (SELECT COUNT(*) > 0 FROM trades)),
       setval(pg_get_serial_sequence('vendors', 'id'), COALESCE((SELECT MAX(id) FROM vendors), 1), (SELECT COUNT(*) > 0 FROM vendors)),
       setval(pg_get_serial_sequence('workers', 'id'), COALESCE((SELECT MAX(id) FROM workers), 1), (SELECT COUNT(*) > 0 FROM workers)),
       setval(pg_get_serial_sequence('wage_rates', 'id'), COALESCE((SELECT MAX(id) FROM wage_rates), 1), (SELECT COUNT(*) > 0 FROM wage_rates)),
       setval(pg_get_serial_sequence('expenses', 'id'), COALESCE((SELECT MAX(id) FROM expenses), 1), (SELECT COUNT(*) > 0 FROM expenses)),
       setval(pg_get_serial_sequence('expense_allocations', 'id'), COALESCE((SELECT MAX(id) FROM expense_allocations), 1), (SELECT COUNT(*) > 0 FROM expense_allocations)),
       setval(pg_get_serial_sequence('work_logs', 'id'), COALESCE((SELECT MAX(id) FROM work_logs), 1), (SELECT COUNT(*) > 0 FROM work_logs)),
       setval(pg_get_serial_sequence('payroll_periods', 'id'), COALESCE((SELECT MAX(id) FROM payroll_periods), 1), (SELECT COUNT(*) > 0 FROM payroll_periods)),
       setval(pg_get_serial_sequence('payroll_earnings', 'id'), COALESCE((SELECT MAX(id) FROM payroll_earnings), 1), (SELECT COUNT(*) > 0 FROM payroll_earnings)),
       setval(pg_get_serial_sequence('payroll_allocations', 'id'), COALESCE((SELECT MAX(id) FROM payroll_allocations), 1), (SELECT COUNT(*) > 0 FROM payroll_allocations));

SELECT
  (SELECT id FROM projects WHERE project_code = 'PRJ-021') AS prj21_id,
  (SELECT COUNT(*) FROM workers WHERE status = 'active') AS active_workers,
  (SELECT COUNT(*) FROM expenses WHERE state = 'Posted') AS posted_expenses,
  (SELECT COALESCE(SUM(line_total), 0) FROM expense_allocations ea JOIN projects p ON p.id = ea.project_id WHERE p.project_code = 'PRJ-021') AS prj21_expenses_gbp,
  (SELECT COALESCE(SUM(allocated_amount), 0) FROM payroll_allocations pa JOIN projects p ON p.id = pa.project_id WHERE p.project_code = 'PRJ-021') AS prj21_wages_gbp,
  (SELECT COALESCE(SUM(line_total), 0) FROM expense_allocations ea JOIN projects p ON p.id = ea.project_id WHERE p.project_code = 'PRJ-023') AS prj23_expenses_gbp,
  (SELECT COALESCE(SUM(allocated_amount), 0) FROM payroll_allocations pa JOIN projects p ON p.id = pa.project_id WHERE p.project_code = 'PRJ-023') AS prj23_wages_gbp;
