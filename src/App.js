import React, { useState } from 'react';
import ReviewQueue from './components/ReviewQueue';
import ComplianceReview from './components/ComplianceReview';
import HistoryScreen from './components/HistoryScreen';

/* ── Sample extracted JSON for ACORD 25 documents (simulates AI/OCR output) ── */
const ACORD25_APEX = {
  formType: 'ACORD_25', formVersion: '2016/03',
  fields: {
    insuredName:          { value: 'Apex Roofing LLC',                                                         confidence: 98 },
    address1:             { value: '6001 Bankers Ave',                                                         confidence: 94 },
    address2:             { value: '',                                                                          confidence: 100 },
    addrCity:             { value: 'Baton Rouge',                                                              confidence: 96 },
    addrState:            { value: 'LA',                                                                       confidence: 97 },
    addrZip:              { value: '70808',                                                                    confidence: 95 },
    phone:                { value: '(225) 302-1254',                                                           confidence: 88 },
    descOfServices:       { value: 'Roofing Contractor — Commercial & Residential',                            confidence: 78 },
    producerName:         { value: 'Cobbs Allen',                                                              confidence: 93 },
    producerId:           { value: 'COBB-AL-001',                                                              confidence: 85 },
    issueDate:            { value: '01/01/2026',                                                               confidence: 97 },
    cancelDays:           { value: '30',                                                                       confidence: 90 },
    certAdd1:             { value: '115 Office Park Drive Suite 200',                                          confidence: 91 },
    certAdd2:             { value: '',                                                                          confidence: 100 },
    certCity:             { value: 'Birmingham',                                                               confidence: 94 },
    certState:            { value: 'AL',                                                                       confidence: 96 },
    certZip:              { value: '35223',                                                                    confidence: 95 },
    certPhone:            { value: '(205) 874-3586',                                                           confidence: 87 },
    certFax:              { value: '(205) 874-3587',                                                           confidence: 82 },
    certEmail:            { value: 'info@cobbsallen.com',                                                      confidence: 79 },
    certAttention:        { value: 'PulteGroup Inc.',                                                          confidence: 88 },
    company:              { value: 'Nationwide Mutual Insurance Co',                                           confidence: 91 },
    amBest:               { value: 'A+',                                                                       confidence: 88 },
    naic:                 { value: '23787',                                                                    confidence: 95 },
    aiWording:            { value: 'PulteGroup, Inc. and its subsidiaries and affiliates are named as Additional Insured on the General Liability and Automobile Liability policies.', confidence: 87 },
    glPolicy:             { value: 'CPS0A71004793',                                                            confidence: 96 },
    glEffDate:            { value: '01/01/2026',                                                               confidence: 99 },
    glExpDate:            { value: '01/01/2027',                                                               confidence: 99 },
    glEo:                 { value: '1,000,000',                                                                confidence: 97 },
    glFd:                 { value: '100,000',                                                                  confidence: 93 },
    glMed:                { value: '5,000',                                                                    confidence: 91 },
    glPai:                { value: '1,000,000',                                                                confidence: 95 },
    glAgg:                { value: '2,000,000',                                                                confidence: 97 },
    glPcoa:               { value: '2,000,000',                                                                confidence: 94 },
    alPolicy:             { value: 'CAP0A71004793',                                                            confidence: 95 },
    alEffDate:            { value: '01/01/2026',                                                               confidence: 99 },
    alExpDate:            { value: '01/01/2027',                                                               confidence: 99 },
    alCsl:                { value: '1,000,000',                                                                confidence: 98 },
    wcPolicy:             { value: 'WC0A71004793',                                                             confidence: 94 },
    wcEffDate:            { value: '01/01/2026',                                                               confidence: 99 },
    wcExpDate:            { value: '01/01/2027',                                                               confidence: 99 },
    wcEachAccident:       { value: '500,000',                                                                  confidence: 96 },
    wcDiseaseEachEmpl:    { value: '500,000',                                                                  confidence: 93 },
    wcDiseasePolicyLimit: { value: '500,000',                                                                  confidence: 90 },
    xsPolicy:             { value: 'UMB0A71004793',                                                            confidence: 93 },
    xsEffDate:            { value: '01/01/2026',                                                               confidence: 99 },
    xsExpDate:            { value: '01/01/2027',                                                               confidence: 99 },
    xsAgg:                { value: '5,000,000',                                                                confidence: 95 },
    xsOcc:                { value: '5,000,000',                                                                confidence: 94 },
  },
};

const ACORD25_ANCHOR = {
  formType: 'ACORD_25', formVersion: '2016/03',
  fields: {
    insuredName:          { value: 'Anchor Marine Services LLC',   confidence: 96 },
    address1:             { value: '4500 Harbor Blvd',             confidence: 91 },
    addrCity:             { value: 'Tampa',                        confidence: 95 },
    addrState:            { value: 'FL',                           confidence: 97 },
    addrZip:              { value: '33602',                        confidence: 94 },
    producerName:         { value: 'Willis Towers Watson',         confidence: 90 },
    issueDate:            { value: '03/15/2026',                   confidence: 96 },
    company:              { value: 'Zurich Insurance Group',       confidence: 89 },
    naic:                 { value: '16535',                        confidence: 93 },
    glPolicy:             { value: 'GLO93847234',                  confidence: 95 },
    glEffDate:            { value: '03/15/2026',                   confidence: 99 },
    glExpDate:            { value: '03/15/2027',                   confidence: 99 },
    glEo:                 { value: '1,000,000',                    confidence: 96 },
    glFd:                 { value: '100,000',                      confidence: 89 },
    glAgg:                { value: '2,000,000',                    confidence: 97 },
    glPcoa:               { value: '2,000,000',                    confidence: 92 },
    alPolicy:             { value: 'BAP93847234',                  confidence: 94 },
    alEffDate:            { value: '03/15/2026',                   confidence: 99 },
    alExpDate:            { value: '03/15/2027',                   confidence: 99 },
    alCsl:                { value: '1,000,000',                    confidence: 97 },
    wcPolicy:             { value: 'WC93847234',                   confidence: 93 },
    wcEffDate:            { value: '03/15/2026',                   confidence: 99 },
    wcExpDate:            { value: '03/15/2027',                   confidence: 99 },
    wcEachAccident:       { value: '1,000,000',                    confidence: 95 },
    wcDiseaseEachEmpl:    { value: '1,000,000',                    confidence: 92 },
    wcDiseasePolicyLimit: { value: '1,000,000',                    confidence: 91 },
  },
};

const ACORD25_OSBT = {
  formType: 'ACORD_25', formVersion: '2016/03',
  fields: {
    insuredName:          { value: 'OSBT Services LLC',                                                                          confidence: 96 },
    insuredName2:         { value: 'OneSource Building Technologies Inc',                                                        confidence: 95 },
    address1:             { value: 'PO Box 842399',                                                                              confidence: 94 },
    address2:             { value: '',                                                                                            confidence: 100 },
    addrCity:             { value: 'Houston',                                                                                    confidence: 97 },
    addrState:            { value: 'TX',                                                                                         confidence: 98 },
    addrZip:              { value: '77284-2399',                                                                                 confidence: 96 },
    producerName:         { value: 'JMS Insurance Agency, LLC',                                                                  confidence: 95 },
    producerAdd1:         { value: '10701 Corporate Dr., Suite 103',                                                            confidence: 93 },
    producerCity:         { value: 'Stafford',                                                                                  confidence: 95 },
    producerState:        { value: 'TX',                                                                                         confidence: 97 },
    producerZip:          { value: '77477',                                                                                      confidence: 95 },
    producerPhone:        { value: '1-281-494-1500',                                                                             confidence: 92 },
    producerFax:          { value: '1-281-494-0040',                                                                             confidence: 88 },
    producerLicense:      { value: 'LIC #1489263',                                                                               confidence: 90 },
    contactName:          { value: 'Carla Korthauer',                                                                           confidence: 91 },
    contactPhone:         { value: '832-886-4610',                                                                              confidence: 89 },
    issueDate:            { value: '11/30/2023',                                                                                 confidence: 97 },
    cancelDays:           { value: '30',                                                                                         confidence: 95 },
    certAdd1:             { value: 'PO Box 829007',                                                                              confidence: 92 },
    certCity:             { value: 'Dallas',                                                                                     confidence: 94 },
    certState:            { value: 'TX',                                                                                         confidence: 97 },
    certZip:              { value: '75382-9007',                                                                                 confidence: 96 },
    certPhone:            { value: '1-281-494-1500',                                                                             confidence: 91 },
    certFax:              { value: '1-281-494-0040',                                                                             confidence: 89 },
    certEmail:            { value: 'ckorthauer@jmsins.net',                                                                      confidence: 93 },
    certAttention:        { value: 'North Park Partners',                                                                        confidence: 91 },
    certName2:            { value: 'c/o NorthPark Management Company',                                                           confidence: 90 },
    company:              { value: 'PHOENIX INS CO',                                                                             confidence: 93 },
    naic:                 { value: '25623',                                                                                      confidence: 97 },
    company2:             { value: 'TRAVELERS IND CO OF AMER',                                                                   confidence: 90 },
    naic2:                { value: '25666',                                                                                      confidence: 94 },
    company3:             { value: 'TRAVELERS IND CO OF CT',                                                                     confidence: 90 },
    naic3:                { value: '25682',                                                                                      confidence: 94 },
    company4:             { value: 'TRAVELERS IND CO',                                                                           confidence: 90 },
    naic4:                { value: '25658',                                                                                      confidence: 94 },
    glInsurerLtr:         { value: 'A',                                                                                          confidence: 96 },
    alInsurerLtr:         { value: 'B',                                                                                          confidence: 96 },
    xsInsurerLtr:         { value: 'C',                                                                                          confidence: 96 },
    wcInsurerLtr:         { value: 'D',                                                                                          confidence: 96 },
    aiWording:            { value: "ADDITIONAL CERTIFICATE HOLDERS - Included as Additional Insureds, as per the written agreement: NorthPark Partners, LP is the additional insured. GENERAL LIABILITY: CGD417 02/19 - Blanket Additional Insured and Waiver of Subrogation; CGT10 02/19 - Primary and Non-Contributory. AUTO: CAT353 08/17 - Blanket Additional Insured and Waiver of Subrogation. WORKERS COMPENSATION: WC420304 - Blanket Texas Waiver of Subrogation. Umbrella is follow form. Jobsite Location: 8687 North Central Expy, Dallas, Texas 75225. OSBT Ticket# 720751. Electronic copies of policy provisions/endorsements are available by emailing: ckorthauer@jmsins.net", confidence: 85 },
    glPolicy:             { value: 'ZLP 41N04039',                                                                               confidence: 97 },
    glEffDate:            { value: '11/22/23',                                                                                   confidence: 99 },
    glExpDate:            { value: '11/22/24',                                                                                   confidence: 99 },
    glEo:                 { value: '1,000,000',                                                                                  confidence: 98 },
    glFd:                 { value: '1,000,000',                                                                                  confidence: 96 },
    glMed:                { value: '10,000',                                                                                     confidence: 95 },
    glPai:                { value: '1,000,000',                                                                                  confidence: 97 },
    glAgg:                { value: '2,000,000',                                                                                  confidence: 98 },
    glPcoa:               { value: '2,000,000',                                                                                  confidence: 97 },
    alPolicy:             { value: 'BA8M799037',                                                                                 confidence: 96 },
    alEffDate:            { value: '11/22/23',                                                                                   confidence: 99 },
    alExpDate:            { value: '11/22/24',                                                                                   confidence: 99 },
    alCsl:                { value: '1,000,000',                                                                                  confidence: 98 },
    wcPolicy:             { value: 'UB8M93840A',                                                                                 confidence: 95 },
    wcEffDate:            { value: '11/22/23',                                                                                   confidence: 99 },
    wcExpDate:            { value: '11/22/24',                                                                                   confidence: 99 },
    wcEachAccident:       { value: '1,000,000',                                                                                  confidence: 97 },
    wcDiseaseEachEmpl:    { value: '1,000,000',                                                                                  confidence: 95 },
    wcDiseasePolicyLimit: { value: '1,000,000',                                                                                  confidence: 94 },
    xsPolicy:             { value: 'CUP 8M962287',                                                                              confidence: 96 },
    xsEffDate:            { value: '11/22/23',                                                                                   confidence: 99 },
    xsExpDate:            { value: '11/22/24',                                                                                   confidence: 99 },
    xsOcc:                { value: '10,000,000',                                                                                 confidence: 97 },
    xsAgg:                { value: '10,000,000',                                                                                 confidence: 96 },
    xsSir:                { value: '10,000',                                                                                     confidence: 90 },
  },
};

const INITIAL_DOCUMENTS = [
  { id: '70113242', insured: 'OSBT Services LLC', documentName: 'ACORD25_OSBT_Services.pdf', formType: 'ACORD_25', businessUnit: 'Commercial', type: 'Acord 25', aiConfidence: '98%', compliance: 'OK', assigned: 'Unassigned', status: 'Pending Review', timeInQueue: '1 day', action: 'Claim', assignee: '', hasJson: true, pdfUrl: '/70113242.pdf', extractedData: ACORD25_OSBT },
  { id: '7f7de053', insured: 'Apex Roofing LLC',   documentName: 'ACORD25_Apex_Roofing.pdf', formType: 'ACORD_25', businessUnit: 'West - Government', type: 'Acord 25', aiConfidence: '100%', compliance: 'OK', assigned: 'Claimed',     status: 'In Review',      timeInQueue: '2 months',       action: 'Unclaim', assignee: 'John Smith',   hasJson: true,  extractedData: ACORD25_APEX   },
  { id: 'a0a7e4b2', insured: 'Anchor Marine',       documentName: 'ACORD25_Anchor_Marine.pdf', formType: 'ACORD_25', businessUnit: 'West - Industrial', type: 'Acord 25', aiConfidence: '95%',  compliance: 'OK', assigned: 'Claimed',     status: 'In Review',      timeInQueue: '2 months',       action: 'Unclaim', assignee: 'Maria Garcia', hasJson: true,  extractedData: ACORD25_ANCHOR },
  { id: 'e8c7e25d', insured: 'Apex Insulation',     documentName: 'COI_Apex_Insulation.pdf', formType: 'ACORD_25', businessUnit: 'East - Residential', type: 'Acord 25', aiConfidence: '-',    compliance: 'OK', assigned: 'Unassigned',  status: 'Pending Review', timeInQueue: '2 months',       action: 'Claim',   assignee: '',             hasJson: false },
  { id: 'e85969b8', insured: 'Atlas Plumbing',       documentName: 'COI_Atlas_Plumbing.pdf', formType: 'ACORD_25', businessUnit: 'West - Industrial', type: 'Acord 25', aiConfidence: '-',    compliance: 'OK', assigned: 'Unassigned',  status: 'Pending Review', timeInQueue: '2 months',       action: 'Claim',   assignee: '',             hasJson: false },
  { id: 'c69825ad', insured: 'Ah Bacon Electric',   documentName: 'ACORD25_Ah_Bacon_Electric.pdf', formType: 'ACORD_25', businessUnit: 'East - Commercial', type: 'Acord 25', aiConfidence: '95%',  compliance: 'OK', assigned: 'Unassigned',  status: 'Pending Review', timeInQueue: 'about 2 months', action: 'Claim',   assignee: '',             hasJson: true,  extractedData: { formType: 'ACORD_25', formVersion: '2016/03', fields: { insuredName: { value: 'Ah Bacon Electric', confidence: 95 }, address1: { value: '2200 Electric Ave', confidence: 88 }, addrCity: { value: 'Phoenix', confidence: 94 }, addrState: { value: 'AZ', confidence: 96 }, addrZip: { value: '85001', confidence: 93 }, company: { value: 'Liberty Mutual Insurance', confidence: 90 }, glPolicy: { value: 'TB7661004793', confidence: 94 }, glEffDate: { value: '06/01/2025', confidence: 98 }, glExpDate: { value: '06/01/2026', confidence: 98 }, glEo: { value: '1,000,000', confidence: 95 }, glFd: { value: '50,000', confidence: 86 }, glAgg: { value: '2,000,000', confidence: 96 }, glPcoa: { value: '2,000,000', confidence: 93 }, alPolicy: { value: 'CAB7661004793', confidence: 93 }, alEffDate: { value: '06/01/2025', confidence: 98 }, alExpDate: { value: '06/01/2026', confidence: 98 }, alCsl: { value: '1,000,000', confidence: 97 } } } },
  { id: 'fcafff50', insured: 'Jade Landscaping',    documentName: 'ACORD25_Jade_Landscaping.pdf', formType: 'ACORD_25', businessUnit: 'West Division',     type: 'Acord 25', aiConfidence: '100%', compliance: 'OK', assigned: 'Unassigned',  status: 'Pending Review', timeInQueue: 'about 2 months', action: 'Claim',   assignee: '',             hasJson: true,  extractedData: { formType: 'ACORD_25', formVersion: '2016/03', fields: { insuredName: { value: 'Jade Landscaping Services Inc', confidence: 97 }, address1: { value: '789 Garden Way', confidence: 92 }, addrCity: { value: 'Denver', confidence: 96 }, addrState: { value: 'CO', confidence: 97 }, addrZip: { value: '80201', confidence: 95 }, company: { value: 'Hartford Fire Insurance Co', confidence: 92 }, naic: { value: '19682', confidence: 94 }, glPolicy: { value: 'HFP22947930', confidence: 97 }, glEffDate: { value: '01/01/2026', confidence: 99 }, glExpDate: { value: '01/01/2027', confidence: 99 }, glEo: { value: '1,000,000', confidence: 98 }, glFd: { value: '100,000', confidence: 95 }, glMed: { value: '5,000', confidence: 92 }, glAgg: { value: '2,000,000', confidence: 98 }, glPcoa: { value: '2,000,000', confidence: 97 }, alPolicy: { value: 'HAP22947930', confidence: 96 }, alEffDate: { value: '01/01/2026', confidence: 99 }, alExpDate: { value: '01/01/2027', confidence: 99 }, alCsl: { value: '1,000,000', confidence: 99 }, wcPolicy: { value: 'WCP22947930', confidence: 95 }, wcEffDate: { value: '01/01/2026', confidence: 99 }, wcExpDate: { value: '01/01/2027', confidence: 99 }, wcEachAccident: { value: '500,000', confidence: 97 }, wcDiseaseEachEmpl: { value: '500,000', confidence: 95 }, wcDiseasePolicyLimit: { value: '500,000', confidence: 94 } } } },
  { id: '257a7a8e', insured: 'Eclipse Solar',        documentName: 'COI_Eclipse_Solar.pdf', formType: 'ACORD_25', businessUnit: 'North - Utilities', type: 'Acord 25', aiConfidence: '-',    compliance: 'OK', assigned: 'Unassigned',  status: 'Pending Review', timeInQueue: 'about 2 months', action: 'Claim',   assignee: '',             hasJson: false },
];

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('queue');
  const [documents, setDocuments] = useState(INITIAL_DOCUMENTS);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const handleClaim = (doc) => {
    setDocuments(prev => prev.map(d =>
      d.id === doc.id ? { ...d, assigned: 'Claimed', status: 'In Review', action: 'Unclaim' } : d
    ));
    setSelectedDoc({ ...doc, assigned: 'Claimed', status: 'In Review', action: 'Unclaim' });
    setCurrentScreen('review');
  };

  const handleUnclaim = (docId) => {
    setDocuments(prev => prev.map(d =>
      d.id === docId ? { ...d, assigned: 'Unassigned', status: 'Pending Review', action: 'Claim', assignee: '' } : d
    ));
  };

  const handleApprove = (doc) => {
    setDocuments(prev => prev.map(d =>
      d.id === doc.id ? { ...d, status: 'Approved' } : d
    ));
    setSelectedDoc({ ...doc, status: 'Approved' });
    setCurrentScreen('history');
  };

  const handleReject = (docId) => {
    setDocuments(prev => prev.map(d =>
      d.id === docId ? { ...d, status: 'Rejected', assigned: 'Unassigned', action: 'Claim' } : d
    ));
    setSelectedDoc(null);
    setCurrentScreen('queue');
  };

  const handleAssign = (docIds, assignee) => {
    setDocuments(prev => prev.map(d =>
      docIds.includes(d.id) ? { ...d, assignee, assigned: assignee || 'Unassigned' } : d
    ));
  };

  const s = {
    app: { display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden', fontFamily: "'Inter', 'Segoe UI', sans-serif" },
    topBar: {
      background: '#fff',
      borderBottom: '1px solid #e2e8f0',
      padding: '0 16px',
      height: '48px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexShrink: 0,
      zIndex: 100,
      boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
    },
    topBarLeft: { display: 'flex', alignItems: 'center', gap: '12px' },
    hamburger: { background: 'none', border: 'none', fontSize: '18px', color: '#64748b', padding: '4px', cursor: 'pointer' },
    logo: { display: 'flex', alignItems: 'center', gap: '6px', textDecoration: 'none' },
    logoIcon: {
      width: '28px', height: '28px', background: 'linear-gradient(135deg, #1e40af, #3b82f6)',
      borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: '#fff', fontSize: '12px', fontWeight: '700',
    },
    logoText: { fontSize: '18px', fontWeight: '700', color: '#1e40af', letterSpacing: '-0.5px' },
    topBarRight: { display: 'flex', alignItems: 'center', gap: '8px' },
    iconBtn: {
      position: 'relative', background: 'none', border: '1px solid #e2e8f0',
      borderRadius: '50%', width: '32px', height: '32px',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: '14px', color: '#64748b', cursor: 'pointer',
    },
    badge: {
      position: 'absolute', top: '-4px', right: '-4px',
      background: '#ef4444', color: '#fff', borderRadius: '50%',
      width: '16px', height: '16px', fontSize: '9px',
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700',
    },
    avatarBtn: {
      width: '32px', height: '32px', borderRadius: '50%',
      background: 'linear-gradient(135deg, #e11d48, #f43f5e)',
      border: 'none', color: '#fff', fontSize: '13px', fontWeight: '600', cursor: 'pointer',
    },
    body: { display: 'flex', flex: 1, overflow: 'hidden' },
    sidebar: {
      width: sidebarCollapsed ? '54px' : '200px',
      minWidth: sidebarCollapsed ? '54px' : '200px',
      background: '#fff',
      borderRight: '1px solid #e2e8f0',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      transition: 'width 0.2s, min-width 0.2s',
      flexShrink: 0,
    },
    sidebarInner: { width: '200px', display: 'flex', flexDirection: 'column', height: '100%', overflowY: 'auto' },
    sidebarRail: { width: '54px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', padding: '10px 0', height: '100%', overflowY: 'auto' },
    railItem: { width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '8px', cursor: 'pointer', color: '#64748b', borderLeft: '3px solid transparent', fontSize: '18px' },
    railItemActive: { width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '8px', cursor: 'pointer', background: '#eff6ff', borderLeft: '3px solid #1d4ed8', fontSize: '18px' },
    searchBox: { padding: '12px', borderBottom: '1px solid #f1f5f9' },
    searchHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px', fontSize: '12px', fontWeight: '600', color: '#374151' },
    searchSelect: { width: '100%', padding: '5px 8px', border: '1px solid #d1d5db', borderRadius: '5px', fontSize: '11px', color: '#374151', background: '#fff', marginBottom: '6px' },
    searchInput: { width: '100%', padding: '5px 8px', border: '1px solid #d1d5db', borderRadius: '5px', fontSize: '11px', background: '#fff', marginBottom: '6px' },
    searchBtn: { width: '100%', padding: '6px', background: '#1d4ed8', color: '#fff', border: 'none', borderRadius: '5px', fontSize: '12px', fontWeight: '500', cursor: 'pointer' },
    recentLabel: { padding: '8px 12px', fontSize: '11px', color: '#9ca3af' },
    recentItem: { padding: '4px 12px 4px 20px', fontSize: '11px', color: '#374151', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' },
    tabRow: { display: 'flex', borderBottom: '1px solid #e2e8f0', padding: '0 8px', marginTop: '4px' },
    tab: { flex: 1, padding: '8px 4px', fontSize: '11px', fontWeight: '500', background: 'none', border: 'none', borderBottom: '2px solid transparent', color: '#6b7280', cursor: 'pointer', textAlign: 'center' },
    tabActive: { flex: 1, padding: '8px 4px', fontSize: '11px', fontWeight: '600', background: 'none', border: 'none', borderBottom: '2px solid #1d4ed8', color: '#1d4ed8', cursor: 'pointer', textAlign: 'center' },
    navSection: { padding: '8px 0' },
    navLabel: { padding: '6px 12px 3px', fontSize: '10px', fontWeight: '600', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.5px' },
    navItem: { display: 'flex', alignItems: 'center', gap: '8px', padding: '7px 12px', fontSize: '12px', color: '#374151', cursor: 'pointer', borderLeft: '3px solid transparent', transition: 'all 0.15s' },
    navItemActive: { display: 'flex', alignItems: 'center', gap: '8px', padding: '7px 12px', fontSize: '12px', color: '#1d4ed8', cursor: 'pointer', borderLeft: '3px solid #1d4ed8', background: '#eff6ff', fontWeight: '600', transition: 'all 0.15s' },
    navIcon: { fontSize: '14px', width: '18px', textAlign: 'center' },
    reviewNavItem: {
      display: 'flex', alignItems: 'center', gap: '8px',
      padding: '8px 12px', fontSize: '12px', fontWeight: '600',
      cursor: 'pointer', borderLeft: '3px solid transparent', transition: 'all 0.15s',
    },
    main: { flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' },
  };

  const navItems = [
    { id: 'insured', label: 'Insured', icon: '👥', screen: null },
    { id: 'notes', label: 'Notes', icon: '📝', screen: null },
    { id: 'history', label: 'History', icon: '🕐', screen: 'history' },
    { id: 'deficiencies', label: 'Deficiencies', icon: '⚠️', screen: null },
    { id: 'coverages', label: 'Coverages', icon: '🛡', screen: null },
  ];

  const getActiveNav = () => {
    if (currentScreen === 'review') return 'review';
    if (currentScreen === 'history') return 'history';
    if (currentScreen === 'queue') return 'review';
    return 'review';
  };

  return (
    <div style={s.app}>
      {/* TOP BAR */}
      <div style={s.topBar}>
        <div style={s.topBarLeft}>
          <button style={s.hamburger} onClick={() => setSidebarCollapsed(p => !p)}>☰</button>
          <div style={s.logo}>
            <div style={s.logoIcon}>E</div>
            <span style={s.logoText}>Ebix</span>
          </div>
        </div>
        <div style={s.topBarRight}>
          <button style={{ ...s.iconBtn, borderColor: '#86efac', color: '#16a34a' }}>
            🔔
            <span style={{ ...s.badge, background: '#16a34a' }}>1</span>
          </button>
          <button style={{ ...s.iconBtn, borderColor: '#fde68a', color: '#d97706' }}>
            📋
            <span style={{ ...s.badge, background: '#d97706' }}>1</span>
          </button>
          <button style={{ ...s.iconBtn }}>🛒<span style={{ ...s.badge }}>0</span></button>
          <button style={{ ...s.iconBtn, borderColor: '#c4b5fd', color: '#7c3aed' }}>👤</button>
          <button style={s.avatarBtn}>VG</button>
        </div>
      </div>

      {/* BODY */}
      <div style={s.body}>
        {/* SIDEBAR */}
        <div style={s.sidebar}>
          {sidebarCollapsed ? (
            <div style={s.sidebarRail}>
              {[
                { id: 'review',       icon: '📋', label: 'Review',       onClick: () => setCurrentScreen('queue'),   active: currentScreen === 'queue' || currentScreen === 'review' },
                { id: 'insured',      icon: '👥', label: 'Insured',      onClick: () => {},                          active: false },
                { id: 'notes',        icon: '📝', label: 'Notes',        onClick: () => {},                          active: false },
                { id: 'history',      icon: '🕐', label: 'History',      onClick: () => setCurrentScreen('history'), active: currentScreen === 'history' },
                { id: 'deficiencies', icon: '⚠️', label: 'Deficiencies', onClick: () => {},                          active: false },
                { id: 'coverages',    icon: '🛡', label: 'Coverages',    onClick: () => {},                          active: false },
              ].map(item => (
                <div key={item.id} title={item.label} onClick={item.onClick}
                  style={item.active ? s.railItemActive : s.railItem}>
                  {item.icon}
                </div>
              ))}
            </div>
          ) : (
            <div style={s.sidebarInner}>
              {/* Search section */}
              <div style={s.searchBox}>
                <div style={s.searchHeader}>
                  <span>Search</span>
                  <span style={{ color: '#9ca3af', cursor: 'pointer' }}>∧</span>
                </div>
                <select style={s.searchSelect}>
                  <option>Insured Name</option>
                  <option>Account Number</option>
                  <option>Document ID</option>
                </select>
                <input style={s.searchInput} placeholder="Search..." defaultValue="Test Insured (0000000000)" />
                <button style={s.searchBtn}>Search</button>
              </div>

              {/* Recent */}
              <div style={s.recentLabel}>Recent</div>
              <div style={{ ...s.recentItem, background: '#eff6ff', color: '#1d4ed8', fontWeight: '500' }}>
                ▾ Test Insured (000...)
              </div>

              {/* Tabs */}
              <div style={s.tabRow}>
                <button style={s.tabActive}>Insured Tasks</button>
                <button style={s.tab}>Admin Tools</button>
              </div>

              {/* Review nav item - prominent */}
              <div style={s.navSection}>
                <div
                  style={currentScreen === 'queue' || currentScreen === 'review'
                    ? { ...s.reviewNavItem, color: '#1d4ed8', background: '#eff6ff', borderLeft: '3px solid #1d4ed8' }
                    : { ...s.reviewNavItem, color: '#374151', background: 'none', borderLeft: '3px solid transparent' }
                  }
                  onClick={() => setCurrentScreen('queue')}
                >
                  <span style={s.navIcon}>📋</span>
                  Review
                </div>
              </div>

              {/* View section */}
              <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '4px' }}>
                <div style={s.navLabel}>View</div>
                {navItems.map(item => (
                  <div
                    key={item.id}
                    style={getActiveNav() === item.id ? s.navItemActive : s.navItem}
                    onClick={() => item.screen && setCurrentScreen(item.screen)}
                  >
                    <span style={s.navIcon}>{item.icon}</span>
                    {item.label}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* MAIN CONTENT */}
        <div style={s.main}>
          {currentScreen === 'queue' && (
            <ReviewQueue
              documents={documents}
              onClaim={handleClaim}
              onUnclaim={handleUnclaim}
              onAssign={handleAssign}
            />
          )}
          {currentScreen === 'review' && selectedDoc && (
            <ComplianceReview
              doc={selectedDoc}
              onApprove={handleApprove}
              onReject={handleReject}
              onBack={() => setCurrentScreen('queue')}
            />
          )}
          {currentScreen === 'history' && (
            <HistoryScreen
              doc={selectedDoc}
              onBack={() => setCurrentScreen('queue')}
            />
          )}
        </div>
      </div>
    </div>
  );
}
