import React, { useState } from 'react';

const HistoryScreen = ({ doc, onBack }) => {
  const [searchBy, setSearchBy] = useState('All');

  const today = new Date();
  const todayFormatted = String(today.getMonth() + 1).padStart(2, '0') + '/' +
    String(today.getDate()).padStart(2, '0') + '/' +
    today.getFullYear();

  const styles = {
    container: {
      fontFamily: 'Arial, Helvetica, sans-serif',
      fontSize: '12px',
      color: '#333',
      backgroundColor: '#f0f0f0',
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
    },
    topBar: {
      backgroundColor: '#1a3a5c',
      color: '#fff',
      padding: '6px 12px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      fontSize: '11px',
    },
    topBarLeft: {
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
    },
    topBarLink: {
      color: '#add8f0',
      textDecoration: 'none',
      cursor: 'pointer',
    },
    breadcrumb: {
      backgroundColor: '#e8e8e8',
      borderBottom: '1px solid #ccc',
      padding: '4px 12px',
      fontSize: '11px',
      color: '#555',
    },
    breadcrumbLink: {
      color: '#1a5fa8',
      textDecoration: 'none',
      cursor: 'pointer',
    },
    breadcrumbSep: {
      margin: '0 4px',
      color: '#888',
    },
    body: {
      display: 'flex',
      flex: 1,
    },
    sidebar: {
      width: '140px',
      backgroundColor: '#dce6f0',
      borderRight: '1px solid #b0c4d8',
      flexShrink: 0,
    },
    sidebarHeader: {
      backgroundColor: '#1a3a5c',
      color: '#fff',
      padding: '6px 10px',
      fontSize: '11px',
      fontWeight: 'bold',
    },
    sidebarItem: {
      padding: '7px 10px',
      borderBottom: '1px solid #c0d0e0',
      cursor: 'pointer',
      color: '#1a5fa8',
      fontSize: '12px',
      textDecoration: 'none',
      display: 'block',
    },
    sidebarItemActive: {
      padding: '7px 10px',
      borderBottom: '1px solid #c0d0e0',
      cursor: 'pointer',
      color: '#fff',
      fontSize: '12px',
      fontWeight: 'bold',
      backgroundColor: '#1a5fa8',
      display: 'block',
    },
    mainContent: {
      flex: 1,
      padding: '10px 14px',
      backgroundColor: '#f5f5f5',
    },
    insuredCard: {
      backgroundColor: '#e8e0f0',
      border: '1px solid #c8b8dc',
      marginBottom: '12px',
      padding: '10px 14px',
    },
    insuredCardTitle: {
      fontWeight: 'bold',
      color: '#333',
      marginBottom: '6px',
      fontSize: '12px',
    },
    insuredRow: {
      display: 'flex',
      gap: '30px',
      alignItems: 'flex-start',
      flexWrap: 'wrap',
    },
    insuredField: {
      marginBottom: '4px',
    },
    insuredLabel: {
      fontWeight: 'bold',
      color: '#444',
      marginRight: '4px',
    },
    insuredValue: {
      color: '#222',
    },
    insuredNameLink: {
      color: '#1a5fa8',
      textDecoration: 'underline',
      cursor: 'pointer',
      fontWeight: 'bold',
    },
    deficiencyLink: {
      color: '#cc0000',
      textDecoration: 'underline',
      cursor: 'pointer',
      fontWeight: 'bold',
    },
    personIcon: {
      display: 'inline-block',
      marginLeft: '4px',
      color: '#1a5fa8',
      fontSize: '13px',
      verticalAlign: 'middle',
      cursor: 'pointer',
    },
    sectionHeader: {
      backgroundColor: '#b8d4e8',
      border: '1px solid #8ab0cc',
      borderBottom: 'none',
      padding: '5px 10px',
      fontWeight: 'bold',
      fontSize: '12px',
      color: '#1a3a5c',
    },
    searchBar: {
      backgroundColor: '#dceaf4',
      border: '1px solid #8ab0cc',
      borderBottom: 'none',
      padding: '6px 10px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
    },
    searchLabel: {
      fontWeight: 'bold',
      color: '#333',
      fontSize: '12px',
    },
    searchSelect: {
      border: '1px solid #aaa',
      padding: '2px 4px',
      fontSize: '12px',
      backgroundColor: '#fff',
    },
    searchButton: {
      backgroundColor: '#1a5fa8',
      color: '#fff',
      border: '1px solid #0e3d7a',
      padding: '3px 14px',
      fontSize: '12px',
      cursor: 'pointer',
      fontWeight: 'bold',
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
      border: '1px solid #8ab0cc',
      backgroundColor: '#fff',
    },
    th: {
      backgroundColor: '#b8d4e8',
      border: '1px solid #8ab0cc',
      padding: '5px 8px',
      fontWeight: 'bold',
      fontSize: '11px',
      color: '#1a3a5c',
      textAlign: 'left',
      whiteSpace: 'nowrap',
    },
    td: {
      border: '1px solid #c8d8e8',
      padding: '4px 8px',
      fontSize: '12px',
      color: '#333',
      verticalAlign: 'middle',
    },
    tdNew: {
      border: '1px solid #8ab0cc',
      padding: '4px 8px',
      fontSize: '12px',
      color: '#1a4a1a',
      backgroundColor: '#d4f0d4',
      verticalAlign: 'middle',
      fontWeight: 'bold',
    },
    trAlt: {
      backgroundColor: '#f0f6fc',
    },
    trNormal: {
      backgroundColor: '#fff',
    },
    docIcon: {
      display: 'inline-block',
      width: '14px',
      height: '16px',
      backgroundColor: '#fff',
      border: '1px solid #666',
      marginRight: '4px',
      verticalAlign: 'middle',
      fontSize: '9px',
      lineHeight: '16px',
      textAlign: 'center',
      color: '#555',
      fontFamily: 'monospace',
    },
    newBadge: {
      display: 'inline-block',
      backgroundColor: '#2a7a2a',
      color: '#fff',
      fontSize: '9px',
      fontWeight: 'bold',
      padding: '1px 4px',
      marginRight: '5px',
      borderRadius: '2px',
      verticalAlign: 'middle',
      letterSpacing: '0.5px',
    },
    footer: {
      backgroundColor: '#1a3a5c',
      color: '#aad0e8',
      fontSize: '10px',
      padding: '5px 12px',
      textAlign: 'center',
    },
    backButton: {
      backgroundColor: '#6c757d',
      color: '#fff',
      border: '1px solid #555',
      padding: '4px 14px',
      fontSize: '12px',
      cursor: 'pointer',
      fontWeight: 'bold',
      marginBottom: '10px',
    },
  };

  const navItems = ['Insured', 'Notes', 'Deficiencies', 'Coverages', 'History'];

  const historyRows = [
    {
      id: 1,
      issueDate: '01/01/2006',
      updateDate: '08/10/2006',
      producerId: 'idsint',
      description: 'N/A',
      type: 'Incomplete Coverage - Letter #1',
      howSent: 'Mail',
      hasIcon: false,
      isNew: false,
    },
    {
      id: 2,
      issueDate: '06/06/2006',
      updateDate: '06/06/2006',
      producerId: 'N/A',
      description: 'N/A',
      type: 'No Coverage - Letter #2',
      howSent: 'Mail',
      hasIcon: true,
      isNew: false,
    },
    {
      id: 3,
      issueDate: '05/30/2006',
      updateDate: '05/30/2006',
      producerId: 'N/A',
      description: 'N/A',
      type: 'No Coverage - Letter #1',
      howSent: 'Mail',
      hasIcon: true,
      isNew: false,
    },
    {
      id: 4,
      issueDate: '01/01/2026',
      updateDate: todayFormatted,
      producerId: 'Cobbs Allen',
      description: 'Approved COI Review',
      type: 'Acord 25',
      howSent: 'Email',
      hasIcon: false,
      isNew: true,
    },
  ];

  return (
    <div style={styles.container}>
      {/* Top Bar */}
      <div style={styles.topBar}>
        <div style={styles.topBarLeft}>
          <span style={{ fontWeight: 'bold', fontSize: '13px', color: '#fff' }}>Ebix Insurance</span>
          <span style={styles.topBarLink}>Home</span>
          <span style={styles.topBarLink}>My Work</span>
          <span style={styles.topBarLink}>Reports</span>
          <span style={styles.topBarLink}>Admin</span>
        </div>
        <div style={{ color: '#aad0e8', fontSize: '11px' }}>
          Logged in: Admin User | <span style={{ ...styles.topBarLink, color: '#aad0e8' }}>Logout</span>
        </div>
      </div>

      {/* Breadcrumb */}
      <div style={styles.breadcrumb}>
        <span style={styles.breadcrumbLink}>Home</span>
        <span style={styles.breadcrumbSep}>/</span>
        <span style={styles.breadcrumbLink}>Insured Tasks</span>
        <span style={styles.breadcrumbSep}>/</span>
        <span style={styles.breadcrumbLink}>View</span>
        <span style={styles.breadcrumbSep}>/</span>
        <span style={{ color: '#555', fontWeight: 'bold' }}>History</span>
      </div>

      {/* Body */}
      <div style={styles.body}>
        {/* Sidebar */}
        <div style={styles.sidebar}>
          <div style={styles.sidebarHeader}>Navigation</div>
          {navItems.map((item) =>
            item === 'History' ? (
              <span key={item} style={styles.sidebarItemActive}>{item}</span>
            ) : (
              <span key={item} style={styles.sidebarItem}>{item}</span>
            )
          )}
        </div>

        {/* Main Content */}
        <div style={styles.mainContent}>
          {/* Back Button */}
          <button style={styles.backButton} onClick={onBack}>
            &laquo; Back
          </button>

          {/* Insured Summary Card */}
          <div style={styles.insuredCard}>
            <div style={styles.insuredCardTitle}>Insured Information</div>
            <div style={styles.insuredRow}>
              <div>
                <div style={styles.insuredField}>
                  <span style={styles.insuredLabel}>Name:</span>
                  <span style={styles.insuredNameLink}>Test Insured</span>
                  <span style={styles.personIcon} title="View Profile">&#128100;</span>
                </div>
                <div style={styles.insuredField}>
                  <span style={styles.insuredLabel}>Account Number:</span>
                  <span style={styles.insuredValue}>0000000000</span>
                </div>
              </div>
              <div>
                <div style={styles.insuredField}>
                  <span style={styles.insuredLabel}>Address:</span>
                  <span style={styles.insuredValue}>#1 Prime Location, Penthouse Suite, New York, NY, 10001</span>
                </div>
                <div style={styles.insuredField}>
                  <span style={styles.insuredLabel}>Status:</span>
                  <span style={styles.deficiencyLink}>This Insured Has Deficiencies.</span>
                </div>
              </div>
            </div>
          </div>

          {/* Search History Section */}
          <div style={styles.sectionHeader}>Search History</div>
          <div style={styles.searchBar}>
            <span style={styles.searchLabel}>Search By:</span>
            <select
              style={styles.searchSelect}
              value={searchBy}
              onChange={(e) => setSearchBy(e.target.value)}
            >
              <option value="All">All</option>
              <option value="Producer">Producer</option>
              <option value="Type">Type</option>
              <option value="Issue Date">Issue Date</option>
            </select>
            <button style={styles.searchButton}>Search</button>
          </div>

          {/* History Grid */}
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Issue Date</th>
                <th style={styles.th}>Update Date</th>
                <th style={styles.th}>Producer Id</th>
                <th style={styles.th}>Description</th>
                <th style={styles.th}>Type</th>
                <th style={styles.th}>How Sent/Recvd</th>
              </tr>
            </thead>
            <tbody>
              {historyRows.map((row, index) => {
                const tdStyle = row.isNew ? styles.tdNew : styles.td;
                const trStyle = row.isNew
                  ? {}
                  : index % 2 === 0
                  ? styles.trNormal
                  : styles.trAlt;

                return (
                  <tr key={row.id} style={row.isNew ? { backgroundColor: '#d4f0d4' } : trStyle}>
                    <td style={tdStyle}>
                      {row.hasIcon && (
                        <span style={styles.docIcon} title="View Document">D</span>
                      )}
                      {row.isNew && (
                        <span style={styles.newBadge}>NEW</span>
                      )}
                      {row.issueDate}
                    </td>
                    <td style={tdStyle}>{row.updateDate}</td>
                    <td style={tdStyle}>{row.producerId}</td>
                    <td style={tdStyle}>{row.description}</td>
                    <td style={tdStyle}>{row.type}</td>
                    <td style={tdStyle}>{row.howSent}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer */}
      <div style={styles.footer}>
        Ebix Insurance System &copy; 2006-2026 | All Rights Reserved
      </div>
    </div>
  );
};

export default HistoryScreen;
