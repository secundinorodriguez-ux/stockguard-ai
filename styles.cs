:root {
  --bg: #0f172a;
  --surface: #1e293b;
  --card: #ffffff;
  --text: #0f172a;
  --muted: #64748b;
  --primary: #2563eb;
  --primary-dark: #1d4ed8;
  --critico: #dc2626;
  --critico-bg: #fee2e2;
  --reorden: #d97706;
  --reorden-bg: #fef3c7;
  --optimo: #16a34a;
  --optimo-bg: #dcfce7;
  --border: #e2e8f0;
}

* { box-sizing: border-box; font-family: 'Segoe UI', Roboto, Arial, sans-serif; }
body { margin: 0; background: #f1f5f9; color: var(--text); }

header {
  background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%);
  color: #fff;
  padding: 20px 28px;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}
header h1 { margin: 0; font-size: 21px; letter-spacing: 0.3px; }
header p { margin: 4px 0 0; font-size: 13px; color: #cbd5e1; }

.container { max-width: 1320px; margin: 20px auto; padding: 0 20px 40px; }

.alert {
  display: none;
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 16px;
  font-size: 13.5px;
  font-weight: 600;
}
.alert.error { display: block; background: var(--critico-bg); color: #991b1b; border: 1px solid #fca5a5; }
.alert.success { display: block; background: var(--optimo-bg); color: #166534; border: 1px solid #86efac; }

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 14px;
  margin-bottom: 20px;
}
.kpi-card {
  background: var(--card);
  border-radius: 10px;
  padding: 16px 18px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.08);
  border-left: 4px solid var(--primary);
}
.kpi-card.danger { border-left-color: var(--critico); }
.kpi-card.warn { border-left-color: var(--reorden); }
.kpi-card.ok { border-left-color: var(--optimo); }
.kpi-label { font-size: 11.5px; font-weight: 700; text-transform: uppercase; color: var(--muted); }
.kpi-value { font-size: 24px; font-weight: 800; margin-top: 6px; color: var(--text); }
.kpi-sub { font-size: 12px; color: var(--muted); margin-top: 4px; }

.grid-2 { display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 16px; margin-bottom: 20px; }
@media (max-width: 960px) { .grid-2 { grid-template-columns: 1fr; } }

.panel {
  background: var(--card);
  border-radius: 10px;
  padding: 18px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.08);
  margin-bottom: 20px;
}
.panel h2 {
  margin: 0 0 14px;
  font-size: 15px;
  color: #1e3a8a;
  border-bottom: 1px solid var(--border);
  padding-bottom: 8px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.form-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
@media (max-width: 760px) { .form-grid { grid-template-columns: repeat(2, 1fr); } }
.span-2 { grid-column: span 2; }

label { display: block; font-size: 11px; font-weight: 700; color: #475569; margin-bottom: 4px; text-transform: uppercase; }
input, select {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 13px;
}
input:focus, select:focus { outline: none; border-color: var(--primary); }

.btn-group { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
button, .file-btn {
  border: none;
  padding: 9px 14px;
  border-radius: 7px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: 0.15s;
}
.btn-primary { background: var(--primary); color: #fff; }
.btn-primary:hover { background: var(--primary-dark); }
.btn-secondary { background: #e2e8f0; color: #1e293b; }
.btn-secondary:hover { background: #cbd5e1; }
.btn-success { background: var(--optimo); color: #fff; }
.btn-danger { background: var(--critico); color: #fff; }

.advisor-box {
  background: #f8fafc;
  border: 1px solid #cbd5e1;
  border-left: 4px solid #1e3a8a;
  border-radius: 8px;
  padding: 14px;
  font-size: 13px;
  line-height: 1.55;
}
.advisor-box ul { margin: 8px 0 0; padding-left: 18px; }

.toolbar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}
.table-wrap { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
th {
  background: #f8fafc;
  color: #334155;
  font-weight: 700;
  text-align: left;
  padding: 10px 8px;
  border-bottom: 2px solid var(--border);
  white-space: nowrap;
}
td { padding: 9px 8px; border-bottom: 1px solid var(--border); }
tr:hover { background: #f8fafc; }
.num { text-align: right; font-variant-numeric: tabular-nums; }

.badge {
  padding: 3px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
  display: inline-block;
}
.badge.CRITICO { background: var(--critico-bg); color: var(--critico); }
.badge.REORDEN { background: var(--reorden-bg); color: var(--reorden); }
.badge.OPTIMO { background: var(--optimo-bg); color: var(--optimo); }

.abc-tag {
  font-weight: 800;
  padding: 2px 7px;
  border-radius: 4px;
  font-size: 11px;
}
.abc-A { background: #dbeafe; color: #1e40af; }
.abc-B { background: #f3e8ff; color: #6b21a8; }
.abc-C { background: #f1f5f9; color: #475569; }
