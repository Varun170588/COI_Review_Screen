import React, { useState, useMemo } from 'react';

const TODAY = new Date().toISOString().split('T')[0];

const CLIENT_OPTIONS = [
  'All',
  'OSBT Services LLC',
  'Test Subcontractor LLC',
  'Apex Roofing LLC',
  'Anchor Marine',
  'Eclipse Solar',
];

const QUEUE_OPTIONS = [
  { label: 'Active Queue',    value: 'Active Queue' },
  { label: 'Pending Review',  value: 'Pending Review' },
  { label: 'In Review',       value: 'In Review' },
  { label: 'Approved',        value: 'Approved' },
  { label: 'Rejected',        value: 'Rejected' },
  { label: 'All Statuses',    value: 'All Statuses' },
];

const JSON_OPTIONS = ['All', 'Exist', 'Not Exist'];

const ASSIGNEE_OPTIONS = [
  'Unassigned',
  'John Smith',
  'Maria Garcia',
  'David Lee',
  'Sarah Wilson',
];

function getConfidenceBadge(confidence) {
  if (confidence === '100%' || confidence === 100) return { label: '100%', color: 'green' };
  if (confidence === '95%'  || confidence === 95)  return { label: '95%',  color: 'yellow' };
  return { label: '-', color: 'gray' };
}

function getStatusBadge(status) {
  if (status === 'In Review')      return { label: 'In Review',      color: 'blue' };
  if (status === 'Pending Review') return { label: 'Pending Review', color: 'orange' };
  if (status === 'Approved')       return { label: 'Approved',       color: 'green' };
  if (status === 'Rejected')       return { label: 'Rejected',       color: 'gray' };
  return { label: status || 'Pending Review', color: 'orange' };
}

function statusMatchesQueue(docStatus, queueFilter) {
  if (queueFilter === 'All Statuses') return true;
  if (queueFilter === 'Active Queue') return docStatus === 'In Review';
  return docStatus === queueFilter;
}

const S = {
  container: {
    fontFamily: "'Segoe UI', Arial, sans-serif",
    backgroundColor: '#f8fafc',
    minHeight: '100%',
    padding: '16px 20px',
    overflowY: 'auto',
  },
  filterBar: {
    backgroundColor: '#ffffff',
    border: '1px solid #dde1e7',
    borderRadius: '6px',
    padding: '12px 16px',
    marginBottom: '14px',
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    gap: '12px',
  },
  filterGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '3px',
  },
  filterLabel: {
    fontSize: '10px',
    fontWeight: '700',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  select: {
    height: '32px',
    padding: '0 8px',
    border: '1px solid #d1d5db',
    borderRadius: '4px',
    fontSize: '13px',
    backgroundColor: '#ffffff',
    color: '#374151',
    cursor: 'pointer',
    minWidth: '140px',
    outline: 'none',
  },
  dateInput: {
    height: '32px',
    padding: '0 8px',
    border: '1px solid #d1d5db',
    borderRadius: '4px',
    fontSize: '13px',
    backgroundColor: '#ffffff',
    color: '#374151',
    width: '130px',
    outline: 'none',
  },
  dateRangeInputs: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  dateRangeSep: {
    fontSize: '12px',
    color: '#6b7280',
    paddingBottom: '1px',
  },
  countSummary: {
    marginLeft: 'auto',
    fontSize: '13px',
    color: '#374151',
    fontWeight: '600',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    paddingBottom: '1px',
  },
  countPill: (color) => ({
    background: color,
    borderRadius: '12px',
    padding: '2px 10px',
    fontSize: '12px',
    fontWeight: '700',
    color: '#fff',
  }),
  tableWrapper: {
    backgroundColor: '#ffffff',
    border: '1px solid #dde1e7',
    borderRadius: '6px',
    overflow: 'hidden',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '13px',
  },
  thead: { backgroundColor: '#dbeafe' },
  th: {
    padding: '10px 12px',
    color: '#1e40af',
    fontWeight: '700',
    textAlign: 'left',
    fontSize: '11px',
    textTransform: 'uppercase',
    letterSpacing: '0.4px',
    whiteSpace: 'nowrap',
    borderRight: '1px solid rgba(30,64,175,0.15)',
  },
  thLast: {
    padding: '10px 12px',
    color: '#1e40af',
    fontWeight: '700',
    textAlign: 'left',
    fontSize: '11px',
    textTransform: 'uppercase',
    letterSpacing: '0.4px',
    whiteSpace: 'nowrap',
  },
  tr: (index, selected) => ({
    backgroundColor: selected ? '#eff6ff' : index % 2 === 0 ? '#ffffff' : '#f9fafb',
    borderBottom: '1px solid #e5e7eb',
    transition: 'background-color 0.1s',
  }),
  td: {
    padding: '9px 12px',
    color: '#374151',
    verticalAlign: 'middle',
    borderRight: '1px solid #e5e7eb',
  },
  tdLast: {
    padding: '9px 12px',
    color: '#374151',
    verticalAlign: 'middle',
  },
  docId: {
    fontFamily: 'monospace',
    fontSize: '12px',
    color: '#1d4ed8',
    fontWeight: '600',
  },
  badge: (color) => {
    const map = {
      green:  { bg: '#dcfce7', text: '#166534', border: '#bbf7d0' },
      yellow: { bg: '#fef9c3', text: '#854d0e', border: '#fef08a' },
      gray:   { bg: '#f3f4f6', text: '#6b7280', border: '#e5e7eb' },
      blue:   { bg: '#dbeafe', text: '#1e40af', border: '#bfdbfe' },
      orange: { bg: '#ffedd5', text: '#9a3412', border: '#fed7aa' },
    };
    const c = map[color] || map.gray;
    return {
      display: 'inline-block',
      padding: '2px 8px',
      borderRadius: '12px',
      fontSize: '11px',
      fontWeight: '600',
      backgroundColor: c.bg,
      color: c.text,
      border: `1px solid ${c.border}`,
      whiteSpace: 'nowrap',
    };
  },
  actionBtn: (variant) => ({
    height: '28px',
    padding: '0 12px',
    backgroundColor: variant === 'unclaim' ? '#ffffff' : '#1d4ed8',
    color:           variant === 'unclaim' ? '#1d4ed8' : '#ffffff',
    border:          variant === 'unclaim' ? '1px solid #1d4ed8' : 'none',
    borderRadius: '4px',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  }),
  rowSelect: {
    height: '26px',
    padding: '0 6px',
    border: '1px solid #d1d5db',
    borderRadius: '4px',
    fontSize: '12px',
    backgroundColor: '#ffffff',
    color: '#374151',
    cursor: 'pointer',
    minWidth: '120px',
  },
  checkbox: { width: '15px', height: '15px', cursor: 'pointer' },
  emptyRow: {
    textAlign: 'center',
    color: '#9ca3af',
    padding: '36px 12px',
    fontStyle: 'italic',
    fontSize: '13px',
  },
};

export default function ReviewQueue({ documents = [], onClaim, onUnclaim, onAssign }) {

  const [filters, setFilters] = useState({
    clientName: 'All',
    queue:      'Pending Review',
    dateFrom:   TODAY,
    dateTo:     TODAY,
    json:       'All',
  });

  const [selectedIds,  setSelectedIds]  = useState([]);
  const [rowAssignees, setRowAssignees] = useState({});

  const filtered = useMemo(() => {
    return documents.filter((doc) => {
      if (filters.clientName !== 'All' && doc.insured !== filters.clientName) return false;
      if (!statusMatchesQueue(doc.status, filters.queue)) return false;
      if (filters.json === 'Exist'     && !doc.hasJson) return false;
      if (filters.json === 'Not Exist' &&  doc.hasJson) return false;
      return true;
    });
  }, [documents, filters]);

  const filteredIds   = filtered.map((d) => d.id);
  const validSelected = selectedIds.filter((id) => filteredIds.includes(id));
  const allSelected   = filtered.length > 0 && validSelected.length === filtered.length;
  const someSelected  = validSelected.length > 0 && validSelected.length < filtered.length;

  const set = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
    setSelectedIds([]);
  };

  const handleSelectAll = (e) => {
    setSelectedIds(e.target.checked ? filteredIds : []);
  };

  const handleSelectRow = (id) => {
    setSelectedIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  };

  const handleRowAssignee = (docId, value) => {
    setRowAssignees((prev) => ({ ...prev, [docId]: value }));
    if (onAssign) onAssign([docId], value);
  };

  return (
    <div style={S.container}>

      {/* Filter Bar */}
      <div style={S.filterBar}>

        <div style={S.filterGroup}>
          <span style={S.filterLabel}>Client Name</span>
          <select style={S.select} value={filters.clientName}
            onChange={(e) => set('clientName', e.target.value)}>
            {CLIENT_OPTIONS.map((o) => <option key={o}>{o}</option>)}
          </select>
        </div>

        <div style={S.filterGroup}>
          <span style={S.filterLabel}>Queue</span>
          <select style={S.select} value={filters.queue}
            onChange={(e) => set('queue', e.target.value)}>
            {QUEUE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        <div style={S.filterGroup}>
          <span style={S.filterLabel}>Date Received</span>
          <div style={S.dateRangeInputs}>
            <input type="date" style={S.dateInput} value={filters.dateFrom}
              onChange={(e) => set('dateFrom', e.target.value)} />
            <span style={S.dateRangeSep}>to</span>
            <input type="date" style={S.dateInput} value={filters.dateTo}
              onChange={(e) => set('dateTo', e.target.value)} />
          </div>
        </div>

        <div style={S.filterGroup}>
          <span style={S.filterLabel}>JSON</span>
          <select style={{ ...S.select, minWidth: '110px' }} value={filters.json}
            onChange={(e) => set('json', e.target.value)}>
            {JSON_OPTIONS.map((o) => <option key={o}>{o}</option>)}
          </select>
        </div>

        <div style={S.countSummary}>
          <span style={S.countPill('#1d4ed8')}>{filtered.length}</span>
          <span style={{ color: '#6b7280', fontWeight: '400' }}>
            Document{filtered.length !== 1 ? 's' : ''}
          </span>
          <span style={{ color: '#d1d5db' }}>|</span>
          <span style={S.countPill('#64748b')}>{filtered.length}</span>
          <span style={{ color: '#6b7280', fontWeight: '400' }}>
            Page{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Grid */}
      <div style={S.tableWrapper}>
        <table style={S.table}>
          <thead style={S.thead}>
            <tr>
              <th style={{ ...S.th, width: '36px', textAlign: 'center' }}>
                <input type="checkbox" style={S.checkbox}
                  checked={allSelected}
                  ref={(el) => { if (el) el.indeterminate = someSelected; }}
                  onChange={handleSelectAll}
                />
              </th>
              <th style={S.th}>Document ID</th>
              <th style={S.th}>Document Name</th>
              <th style={S.th}>AI Confidence</th>
              <th style={S.th}>Compliance</th>
              <th style={S.th}>JSON</th>
              <th style={S.th}>Assigned</th>
              <th style={S.th}>Status</th>
              <th style={S.th}>Action</th>
              <th style={S.thLast}>Assignee</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={10} style={S.emptyRow}>
                  No documents match the current filters.
                </td>
              </tr>
            ) : (
              filtered.map((doc, index) => {
                const isSelected      = validSelected.includes(doc.id);
                const confidence      = getConfidenceBadge(doc.aiConfidence);
                const status          = getStatusBadge(doc.status);
                const isClaimed       = doc.action === 'Unclaim';
                const currentAssignee = rowAssignees[doc.id] || doc.assignee || 'Unassigned';

                return (
                  <tr key={doc.id}
                    style={S.tr(index, isSelected)}
                    onMouseEnter={(e) => {
                      if (!isSelected) e.currentTarget.style.backgroundColor = '#f0f4ff';
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected)
                        e.currentTarget.style.backgroundColor =
                          index % 2 === 0 ? '#ffffff' : '#f9fafb';
                    }}
                  >
                    <td style={{ ...S.td, textAlign: 'center', width: '36px' }}>
                      <input type="checkbox" style={S.checkbox}
                        checked={isSelected}
                        onChange={() => handleSelectRow(doc.id)}
                      />
                    </td>

                    <td style={S.td}>
                      <span style={S.docId}>{String(doc.id).slice(0, 10).toUpperCase()}</span>
                    </td>

                    <td style={S.td}>
                      <span style={{ color: '#374151', fontSize: '13px' }}>
                        {doc.documentName || `${doc.insured || 'Document'}.pdf`}
                      </span>
                    </td>

                    <td style={S.td}>
                      <span style={S.badge(confidence.color)}>{confidence.label}</span>
                    </td>

                    <td style={S.td}>
                      <span style={S.badge(doc.compliance === false ? 'gray' : 'green')}>
                        {doc.compliance === false ? '—' : 'OK'}
                      </span>
                    </td>

                    <td style={S.td}>
                      <span style={S.badge(doc.hasJson ? 'green' : 'gray')}>
                        {doc.hasJson ? 'Exist' : 'Not Exist'}
                      </span>
                    </td>

                    <td style={S.td}>
                      <span style={{
                        color:     currentAssignee === 'Unassigned' ? '#9ca3af' : '#374151',
                        fontStyle: currentAssignee === 'Unassigned' ? 'italic' : 'normal',
                        fontSize:  '13px',
                      }}>
                        {currentAssignee}
                      </span>
                    </td>

                    <td style={S.td}>
                      <span style={S.badge(status.color)}>{status.label}</span>
                    </td>

                    <td style={S.td}>
                      {isClaimed ? (
                        <button style={S.actionBtn('unclaim')}
                          onClick={() => onUnclaim && onUnclaim(doc.id)}>
                          Unclaim
                        </button>
                      ) : (
                        <button style={S.actionBtn('claim')}
                          onClick={() => onClaim && onClaim(doc)}>
                          Claim
                        </button>
                      )}
                    </td>

                    <td style={S.tdLast}>
                      <select style={S.rowSelect}
                        value={currentAssignee}
                        onChange={(e) => handleRowAssignee(doc.id, e.target.value)}>
                        {ASSIGNEE_OPTIONS.map((o) => <option key={o}>{o}</option>)}
                      </select>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
