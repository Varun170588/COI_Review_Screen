import React, { useState } from 'react';

const ComplianceReview = ({ doc, onApprove, onReject, onBack }) => {
  const SECTION_IDS = ['insuredDetails', 'certDetails', 'companies', 'wording', 'generalLiability', 'autoLiability', 'workersComp', 'excessLiability'];
  const [openSections, setOpenSections] = useState(() => {
    const o = {}; SECTION_IDS.forEach(id => { o[id] = true; }); return o;
  });
  const toggleSection = (id) => setOpenSections(p => ({ ...p, [id]: !p[id] }));
  const setAll = (val) => setOpenSections(() => { const o = {}; SECTION_IDS.forEach(id => { o[id] = val; }); return o; });

  const [openAdditional, setOpenAdditional] = useState({ gl: false, al: false, wc: false, xs: false });
  const toggleAdditional = (cov) => setOpenAdditional(p => ({ ...p, [cov]: !p[cov] }));
  const [docVisible, setDocVisible] = useState(true);
  const hasJson = !!doc?.hasJson;

  /* ── Form type registry (extensible for future COI types) ── */
  const formType = doc?.formType || doc?.extractedData?.formType || 'ACORD_25';
  const FORM_CONFIG = {
    ACORD_25:    { label: 'ACORD 25',    description: 'Certificate of Liability Insurance', version: '2016/03' },
    ACORD_24:    { label: 'ACORD 24',    description: 'Certificate of Property Insurance',  version: '2016/03' },
    ACORD_126:   { label: 'ACORD 126',   description: 'Commercial GL Section',               version: '2016/03' },
    CANADIAN_COI:{ label: 'Canadian COI',description: 'Canadian Certificate of Insurance',   version: '2020' },
  };
  const currentFormConfig = FORM_CONFIG[formType] || FORM_CONFIG.ACORD_25;

  /* ── Confidence scores — derived from extractedData when available ── */
  const CONF = (() => {
    if (hasJson && doc?.extractedData?.fields) {
      return Object.fromEntries(
        Object.entries(doc.extractedData.fields).map(([k, v]) => [k, v.confidence])
      );
    }
    return {
      insuredName: 97, vendorNum: 98, riskType: 85, address1: 93, address2: 80,
      addrCity: 95, addrState: 95, addrZip: 90, phone: 88, descOfServices: 72,
      producerId: 88, producerName: 92, issueDate: 96, trkCompany: 75,
      company: 89, amBest: 82, naic: 94,
      aiWording: 88, certWordingText: 70,
      glProducerId: 91, glPolicy: 94, glEffDate: 98, glExpDate: 98,
      glEo: 87, glAgg: 92, glSir: 78, glPcoa: 85, glFd: 82, glTl: 80,
      alProducerId: 91, alPolicy: 93, alEffDate: 98, alExpDate: 98, alCsl: 95,
      wcProducerId: 90, wcPolicy: 93, wcEffDate: 97, wcExpDate: 97,
      wcEachAccident: 94, wcDiseaseEachEmpl: 91, wcDiseasePolicyLimit: 88,
      xsProducerId: 89, xsPolicy: 92, xsEffDate: 97, xsExpDate: 97,
      xsAgg: 88, xsOcc: 85,
    };
  })();

  const confStyle = (field) => {
    if (!hasJson) return {};
    const s = CONF[field];
    if (s === undefined) return {};
    if (s >= 95) return { backgroundColor: '#d1fae5', borderColor: '#6ee7b7' };
    if (s >= 80) return { backgroundColor: '#fef3c7', borderColor: '#fcd34d' };
    return { backgroundColor: '#fee2e2', borderColor: '#fca5a5' };
  };

  /* ── Form data defaults ── */
  const DEFAULTS = {
    vendorNum: '--P100001334', classCode: '14', taxId: '',
    insuredName: doc?.insured || 'Test Supplemental Contractors', insuredName2: '',
    nldb: '', riskType: 'V14 | Class 14 | National Account',
    empId: '498 :Harper :Ann', covStat: 'Standard', paok: '',
    contrNum: '', contractRep: '', statusReason: 'NOC',
    lotNum: '', pref: '', fileNum: '', storeLoc: '',
    rushPA: false, preApproval: false, coinc: false, statusField: '',
    ethicalS: false, contractOnFile: false,
    usdtWaiver: false, safetyFormII: false, indemnAgreement: false,
    address1: '151 N. Lyon', contact: '', addressUpdated: false,
    address2: '', phone: '', altPhone: '',
    addrCity: 'Hemet', addrState: 'CA', fax: '', cDep: '',
    addrZip: '92544', startDate: '09/15/2014', email: '',
    country: '', endDate: '03/31/2026', descOfServices: 'test123',
    otherInsured: '', otherAddr1: '', otherAddr2: '',
    otherCity: '', otherState: '', otherZip: '', otherCountry: '',
    producerId: '', producerName: '', issueDate: '', cancelDays: '',
    trkCompany: '', lastActivity: '',
    locationSpecific: false, cancelMod: false, ssReceived: false,
    docSigned: false, certWordingCb: false, immunityCb: false,
    docSComp: false, formCb: false,
    certAdd1: '', certAdd2: '', certCountry: '', certState: '',
    certCity: '', certPhone: '', certZip: '', certFax: '',
    certEmail: '', certAttention: '',
    compSearch: '', compSearchDate: '', company: '', problem: '',
    amBest: '', naic: '', orEff: '', orExp: '',
    aiWording: 'PulteGroup, Inc. and its subsidiaries and affiliates',
    certWordingText: '', notes: '', sponsorNotes: '',
    glProducerId: '', glIssueDate: '', glPolicy: '',
    glEffDate: '01/01/2026', glExpDate: '01/01/2027', glCancelDate: '', glCurrency: '$ - [USD]',
    glEnableAll: false, glAddlInsured: false, glDefenseCost: false, glAoc: false,
    glAwDeath: false, glPropDamage: false, glCg2503: false, glXcuBlanket: false,
    glMoldRemediation: false, glImmunity: false, glSexMolAbuse: false,
    glSeverCross: false, glSAPoll: false, glContinuousPolicy: false,
    glPunitiveDamages: false, glCel: false, glIndContract: false,
    glExclusions: false, glWaiverSub: false, glPrimary: false,
    glNonOwnedAuto: false, glLbfpd: false, glDwe: false, glFela: false,
    glRr50ftExclus: false, glPremises: false, glBfhh: false, glEl: false,
    glEndorsements: '', glBfvai: false, glProductsOnly: false,
    glBlanketContractual: false, glCgl: false, glNoExclRes: false, glOtherReq: false,
    glEo: '', glPcoa: '', glFd: '', glTl: '', glMed: '', glPai: '',
    glFireS: '', glSir: '', glAgg: '', glDtrp: '', glLoggersBfpd: '',
    glOccurrenceOrClaimsMade: '', glClaimsMadeOk: false, glRetroDate: '',
    alProducerId: '', alIssueDate: '', alPolicy: '',
    alEffDate: '01/01/2026', alExpDate: '01/01/2027', alCancelDate: '', alCurrency: '$ - [USD]',
    alEnableAll: false, alAInsured: false, alAnyAutos: false, alScheduledAutos: false,
    alWaiverSub: false, alSAPoll: false, alCa9948: false, alCPolicy: false,
    alAllOwnedAutos: false, alNonOwnedAutos: false, alBobTail: false,
    alImmunity: false, alMcs90: false, alPrimary: false, alHiredAutos: false,
    alNoOwnedAutos: false, alWVin: false, alLossPayee: false, alCa2070: false,
    alVinNum: false, alOtherReq: false,
    alCsl: '', alOnHook: '', alBipp: '', alLoanAmount: '',
    alBia: '', alPd: '', alTi: '', alSir: '',
    wcProducerId: '', wcIssueDate: '', wcPolicy: '',
    wcEffDate: '01/01/2026', wcExpDate: '01/01/2027', wcCancelDate: '', wcCurrency: '$ - [USD]',
    wcAltEmpEndor: false, wcCPolicy: false, wcWsWording: false, wcDecPage: false,
    wcWcb: false, wcOtherReq: false, wcLeasedEmp: false, wcPrimary: false,
    wcPropPartExec: false, wcStatutory: false, wcStopGap: false, wcCoiDec: false,
    wcPCoverage: false, wcUslh: false, wcImmunity: false, wcDwc83: false,
    wcWaiverSub: false, wcAddlInsured: false, wcJonesAct: false,
    wcMaritCovB: false, wcTwcc5: false, wcFela: false,
    wcEachAccident: '', wcState: '', wcDiseaseEachEmpl: '',
    wcDiseasePolicyLimit: '', wcLeasingCoApproval: '', wcLeaseCoApproval: false,
    xsProducerId: '', xsIssueDate: '', xsPolicy: '',
    xsEffDate: '01/01/2026', xsExpDate: '01/01/2027', xsCancelDate: '', xsCurrency: '$ - [USD]',
    xsEnableAll: false, xsAddlInsured: false, xsFollowForm: false,
    xsRetainedLimit: false, xsSIRcb: false, xsWaiverSub: false, xsOtherReq: false,
    xsAgg: '', xsOcc: '', xsSir: '', xsRetention: '',
  };

  const [formData, setFormData] = useState(() => {
    if (!hasJson) {
      const empty = {};
      Object.keys(DEFAULTS).forEach(k => {
        empty[k] = typeof DEFAULTS[k] === 'boolean' ? false : '';
      });
      empty.insuredName = doc?.insured || '';
      empty.glCurrency = '$ - [USD]'; empty.alCurrency = '$ - [USD]';
      empty.wcCurrency = '$ - [USD]'; empty.xsCurrency = '$ - [USD]';
      return empty;
    }
    // Start from defaults, override with extracted field values
    const base = { ...DEFAULTS, insuredName: doc?.insured || DEFAULTS.insuredName };
    if (doc?.extractedData?.fields) {
      Object.entries(doc.extractedData.fields).forEach(([key, val]) => {
        if (key in base) base[key] = val.value;
      });
    }
    return base;
  });

  const upd = (f, v) => setFormData(prev => ({ ...prev, [f]: v }));

  /* ── PDF viewer field helper — shows extracted value when available ── */
  const pf = (field, fallback = '') => {
    if (doc?.extractedData?.fields?.[field]) return doc.extractedData.fields[field].value;
    return formData[field] || fallback;
  };

  const SectionCollapsible = ({ id, title, children }) => (
    <div style={{ border: '1px solid #bfdbfe', borderRadius: '4px', marginBottom: '10px', overflow: 'hidden' }}>
      <div style={{ backgroundColor: '#dbeafe', color: '#1e3a5f', padding: '8px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', userSelect: 'none' }}
        onClick={() => toggleSection(id)}>
        <span style={{ fontSize: '13px', fontWeight: '700', letterSpacing: '0.3px', textTransform: 'uppercase' }}>{title}</span>
        <span style={{ fontSize: '16px', color: '#1e3a5f', fontWeight: '700' }}>{openSections[id] ? '▲' : '▼'}</span>
      </div>
      {openSections[id] && (
        <div style={{ padding: '12px', backgroundColor: '#ffffff', borderTop: '1px solid #bfdbfe' }}>
          {children}
        </div>
      )}
    </div>
  );

  /* ── Shared style constants ── */
  const inp = (field, extra = {}) => ({
    height: '22px', padding: '1px 4px', border: '1px solid #adb5bd',
    borderRadius: '2px', fontSize: '12px', color: '#1a202c',
    backgroundColor: '#fff', outline: 'none', fontFamily: 'inherit',
    boxSizing: 'border-box', width: '100%',
    ...confStyle(field), ...extra,
  });
  const lbl = { fontSize: '11px', color: '#374151', whiteSpace: 'nowrap', display: 'block', marginBottom: '1px' };
  const fGrp = (extra = {}) => ({ display: 'flex', flexDirection: 'column', gap: '1px', ...extra });
  const cbLbl = (underline) => ({
    display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px',
    color: '#2d3748', cursor: 'pointer', whiteSpace: 'nowrap',
  });

  /* ── Reusable field helpers ── */
  const FI = ({ lbText, field, w, readOnly, type = 'text', placeholder }) => (
    <div style={fGrp({ width: w || '100%' })}>
      {lbText && <span style={lbl}>{lbText}</span>}
      <input type={type} readOnly={readOnly}
        value={formData[field] || ''}
        onChange={e => !readOnly && upd(field, e.target.value)}
        placeholder={placeholder || ''}
        style={inp(field, readOnly ? { backgroundColor: '#e9ecef', color: '#6b7280' } : {})}
      />
    </div>
  );

  const FS = ({ lbText, field, w, options = [] }) => (
    <div style={fGrp({ width: w || '100%' })}>
      {lbText && <span style={lbl}>{lbText}</span>}
      <select value={formData[field] || ''} onChange={e => upd(field, e.target.value)}
        style={{ ...inp(field), cursor: 'pointer' }}>
        <option value=""></option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );

  const CB = ({ lbText, field, underline }) => (
    <label style={cbLbl()}>
      <input type="checkbox" checked={!!formData[field]} onChange={e => upd(field, e.target.checked)} style={{ cursor: 'pointer' }} />
      {underline ? <u style={{ fontSize: '12px' }}>{lbText}</u> : <span style={{ fontSize: '12px' }}>{lbText}</span>}
    </label>
  );

  const SectionTitle = ({ title }) => (
    <div style={{ fontSize: '12px', fontWeight: '700', color: '#0e7490', borderBottom: '1px solid #a5f3fc', paddingBottom: '3px', marginBottom: '8px', marginTop: '10px', textTransform: 'uppercase', letterSpacing: '0.3px' }}>
      {title}
    </div>
  );

  /* ── Coverage section helpers ── */
  const CovHeader = ({ title }) => (
    <div style={{ backgroundColor: '#1e3a5f', color: '#fff', padding: '5px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderRadius: '3px 3px 0 0' }}>
      <span style={{ fontWeight: '700', fontSize: '13px' }}>{title}</span>
      <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: '#e2e8f0', cursor: 'pointer' }}>
        <input type="checkbox" style={{ cursor: 'pointer' }} />
        Validate
      </label>
    </div>
  );

  const topInp = (field, w, extra = {}) => ({
    height: '22px', padding: '1px 4px', border: '1px solid #adb5bd',
    borderRadius: '2px', fontSize: '12px', width: w || '100%',
    backgroundColor: '#fff', outline: 'none', fontFamily: 'inherit',
    ...confStyle(field), ...extra,
  });

  const CovTopRow = ({ prefix }) => (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '6px', padding: '6px 8px', backgroundColor: '#f1f3f5', borderBottom: '1px solid #dee2e6', flexWrap: 'wrap' }}>
      <button style={ODS.btnBlue} type="button">Get</button>
      <div style={fGrp({ flex: 1, minWidth: '80px' })}>
        <span style={lbl}>ProducerID</span>
        <input style={topInp(`${prefix}ProducerId`)} value={formData[`${prefix}ProducerId`] || ''} onChange={e => upd(`${prefix}ProducerId`, e.target.value)} />
      </div>
      <div style={fGrp({ width: '90px' })}>
        <span style={lbl}>Issue Date</span>
        <input style={topInp(`${prefix}IssueDate`, '90px')} placeholder="__/__/____" value={formData[`${prefix}IssueDate`] || ''} onChange={e => upd(`${prefix}IssueDate`, e.target.value)} />
      </div>
      <div style={fGrp({ flex: 2, minWidth: '120px' })}>
        <span style={lbl}>Policy</span>
        <select style={{ ...topInp(`${prefix}Policy`), cursor: 'pointer' }} value={formData[`${prefix}Policy`] || ''} onChange={e => upd(`${prefix}Policy`, e.target.value)}>
          <option value=""></option>
          <option>LHA115517</option><option>8103P71076</option>
          <option>UB3P68281</option><option>LHN610387</option>
        </select>
      </div>
      <div style={fGrp({ width: '82px' })}>
        <span style={lbl}>Eff Date</span>
        <input style={topInp(`${prefix}EffDate`, '82px')} value={formData[`${prefix}EffDate`] || ''} onChange={e => upd(`${prefix}EffDate`, e.target.value)} />
      </div>
      <div style={fGrp({ width: '82px' })}>
        <span style={lbl}>Exp Date</span>
        <input style={topInp(`${prefix}ExpDate`, '82px')} value={formData[`${prefix}ExpDate`] || ''} onChange={e => upd(`${prefix}ExpDate`, e.target.value)} />
      </div>
      <div style={fGrp({ width: '82px' })}>
        <span style={lbl}>Cancel Date</span>
        <input style={topInp(`${prefix}CancelDate`, '82px')} value={formData[`${prefix}CancelDate`] || ''} onChange={e => upd(`${prefix}CancelDate`, e.target.value)} />
      </div>
      <div style={fGrp({ width: '100px' })}>
        <span style={lbl}>Currency</span>
        <select style={{ ...topInp(`${prefix}Currency`, '100px'), cursor: 'pointer' }} value={formData[`${prefix}Currency`] || '$ - [USD]'} onChange={e => upd(`${prefix}Currency`, e.target.value)}>
          <option>$ - [USD]</option><option>€ - [EUR]</option><option>£ - [GBP]</option>
        </select>
      </div>
    </div>
  );

  const CovBtns = ({ endorsement, review, fax }) => (
    <div style={{ display: 'flex', gap: '4px', padding: '8px', borderTop: '1px solid #dee2e6', backgroundColor: '#f8f9fa', flexWrap: 'wrap' }}>
      <button style={ODS.btnGreen} type="button">Site Spec</button>
      <button style={ODS.btnRed} type="button">Add</button>
      <button style={ODS.btnDarkRed} type="button">Delete</button>
      <button style={ODS.btnDarkRed} type="button">Delete All</button>
      <button style={ODS.btnGray} type="button">Reset</button>
      {endorsement && <button style={ODS.btnBlue} type="button">Endorsement</button>}
      {review && <button style={{ ...ODS.btnGreen, marginLeft: 'auto' }} type="button">Review</button>}
      {fax && <button style={ODS.btnLightBlue} type="button">Fax</button>}
    </div>
  );

  /* ── OdsPro button styles ── */
  const ODS = {
    btnBlue:     { height: '24px', padding: '0 10px', backgroundColor: '#1d4ed8', color: '#fff', border: 'none', borderRadius: '3px', fontSize: '12px', fontWeight: '600', cursor: 'pointer' },
    btnGreen:    { height: '24px', padding: '0 10px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '3px', fontSize: '12px', fontWeight: '600', cursor: 'pointer' },
    btnRed:      { height: '24px', padding: '0 10px', backgroundColor: '#dc2626', color: '#fff', border: 'none', borderRadius: '3px', fontSize: '12px', fontWeight: '600', cursor: 'pointer' },
    btnDarkRed:  { height: '24px', padding: '0 10px', backgroundColor: '#b91c1c', color: '#fff', border: 'none', borderRadius: '3px', fontSize: '12px', fontWeight: '600', cursor: 'pointer' },
    btnGray:     { height: '24px', padding: '0 10px', backgroundColor: '#6b7280', color: '#fff', border: 'none', borderRadius: '3px', fontSize: '12px', fontWeight: '600', cursor: 'pointer' },
    btnLightBlue:{ height: '24px', padding: '0 10px', backgroundColor: '#0ea5e9', color: '#fff', border: 'none', borderRadius: '3px', fontSize: '12px', fontWeight: '600', cursor: 'pointer' },
  };

  const valInp = (field, w) => (
    <input style={{ height: '20px', padding: '1px 4px', border: '1px solid #adb5bd', borderRadius: '2px', fontSize: '12px', width: w || '90px', backgroundColor: hasJson ? (confStyle(field).backgroundColor || '#fef9c3') : '#fef9c3', ...confStyle(field), outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }}
      value={formData[field] || ''}
      onChange={e => upd(field, e.target.value)}
    />
  );

  const valRow = (label, field, w) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '3px' }}>
      <span style={{ fontSize: '12px', color: '#374151', minWidth: '80px', textAlign: 'right' }}>{label}</span>
      {valInp(field, w)}
    </div>
  );

  /* ══════════════════════════════════════════════════════
     SECTION RENDERERS
  ══════════════════════════════════════════════════════ */

  const renderInsuredDetails = () => (
    <div style={{ fontSize: '11px' }}>
      {/* Main grid layout - compact */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: '6px', marginBottom: '8px' }}>
        <FI lbText="VendorNum" field="vendorNum" readOnly />
        <FI lbText="Class" field="classCode" />
        <FI lbText="Tax ID" field="taxId" />
        <FI lbText="Contr #" field="contrNum" />
        <FI lbText="Contract Rep" field="contractRep" />
        <FI lbText="Status Reason" field="statusReason" />
        <FI lbText="Lot #" field="lotNum" />
        <FS lbText="Pref" field="pref" options={['A','B','C']} />
      </div>

      {/* Row 2 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: '6px', marginBottom: '8px' }}>
        <div style={{ gridColumn: 'span 2' }}><FI lbText="File #" field="fileNum" /></div>
        <div style={{ gridColumn: 'span 3' }}><FI lbText="Insured" field="insuredName" /></div>
        <div style={{ gridColumn: 'span 2' }}><FS lbText="Store Loc" field="storeLoc" options={['Main','Branch A','Branch B']} /></div>
        <div style={{ gridColumn: 'span 1' }}><FI lbText="NLDB" field="nldb" placeholder="__/__" /></div>
      </div>

      {/* Row 3 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: '6px', marginBottom: '6px' }}>
        <div style={{ gridColumn: 'span 3' }}><FS lbText="RiskType" field="riskType" options={['V14 | Class 14 | National Account','V12 | Class 12']} /></div>
        <FI lbText="E S" field="es" />
        <div style={{ gridColumn: 'span 2' }}><FS lbText="Empl ID" field="empId" options={['498 :Harper :Ann','500 :Smith :John']} /></div>
        <FS lbText="CovStat" field="covStat" options={['Standard','Premium','Basic']} />
        <FI lbText="PAOK" field="paok" placeholder="__/__" />
      </div>

      {/* Checkboxes - compact */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '8px', padding: '6px', backgroundColor: '#f9fafb', borderRadius: '3px' }}>
        <CB lbText="Rush PA" field="rushPA" />
        <CB lbText="PreApproval" field="preApproval" />
        <CB lbText="COINC" field="coinc" />
        <CB lbText="Ethical S" field="ethicalS" />
        <CB lbText="Contract OnFile" field="contractOnFile" />
        <CB lbText="USDTWaiver" field="usdtWaiver" />
        <CB lbText="Safety Form II" field="safetyFormII" />
        <CB lbText="Indemnif Agmt" field="indemnAgreement" />
      </div>

      {/* Status field */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
        <FI lbText="Status" field="statusField" w="80px" />
      </div>

      {/* Address Details + Other Address Details */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 200px', gap: '6px', marginTop: '4px' }}>
        {/* Left: Address Details */}
        <div style={{ border: '1px solid #dee2e6', borderRadius: '3px', padding: '8px' }}>
          <SectionTitle title="Address Details" />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '4px' }}>
            <div style={{ gridColumn: 'span 2' }}><FI lbText="Address 1" field="address1" /></div>
            <FI lbText="Contact" field="contact" />
            <div style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: '2px' }}><CB lbText="Addr Updated" field="addressUpdated" /></div>
            <div style={{ gridColumn: 'span 2' }}><FI lbText="Address 2" field="address2" /></div>
            <FI lbText="Phone" field="phone" placeholder="(___) ___-____" />
            <FI lbText="Alt Phone" field="altPhone" />
            <FI lbText="City" field="addrCity" />
            <FI lbText="State" field="addrState" />
            <FI lbText="Fax" field="fax" placeholder="(___) ___-____" />
            <FS lbText="C Dep" field="cDep" options={['Dept A','Dept B','Dept C']} />
            <FI lbText="ZIP" field="addrZip" />
            <FI lbText="Start Date" field="startDate" />
            <div style={{ gridColumn: 'span 2' }}><FI lbText="Email" field="email" type="email" /></div>
            <FS lbText="Country" field="country" options={['USA','Canada','Mexico']} />
            <FI lbText="End Date" field="endDate" />
            <div style={{ gridColumn: 'span 2' }}><FI lbText="Desc. of Services" field="descOfServices" /></div>
          </div>
        </div>

        {/* Right: Other Address Details */}
        <div style={{ border: '1px solid #dee2e6', borderRadius: '3px', padding: '8px' }}>
          <SectionTitle title="Other Address Details" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <FI lbText="Insured" field="otherInsured" />
            <FI lbText="Address 1" field="otherAddr1" />
            <FI lbText="Address 2" field="otherAddr2" />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 50px', gap: '4px' }}>
              <FI lbText="City" field="otherCity" />
              <FI lbText="State" field="otherState" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
              <FI lbText="ZIP" field="otherZip" />
              <FS lbText="Country" field="otherCountry" options={['USA','Canada','Mexico']} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderCertDetails = () => (
    <div style={{ fontSize: '11px' }}>
      {/* Main grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '6px', marginBottom: '8px' }}>
        <FI lbText="Producer ID" field="producerId" />
        <div style={{ gridColumn: 'span 2' }}><FI lbText="Producer Name" field="producerName" /></div>
        <FI lbText="Issue Date" field="issueDate" placeholder="__/__" />
        <FI lbText="Cancel Days" field="cancelDays" />
        <FI lbText="Trk Company" field="trkCompany" />
      </div>

      {/* Cert holder address */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '6px', marginBottom: '8px' }}>
        <div style={{ gridColumn: 'span 2' }}><FI lbText="Cert Add 1" field="certAdd1" /></div>
        <div style={{ gridColumn: 'span 2' }}><FI lbText="Cert Add 2" field="certAdd2" /></div>
        <FS lbText="Country" field="certCountry" options={['USA','Canada','Mexico']} />
        <FI lbText="State" field="certState" />
      </div>

      {/* Contact info */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '6px', marginBottom: '8px' }}>
        <FI lbText="City" field="certCity" />
        <FI lbText="ZIP" field="certZip" />
        <FI lbText="Phone" field="certPhone" placeholder="(___) ___" />
        <FI lbText="Fax" field="certFax" placeholder="(___) ___" />
        <div style={{ gridColumn: 'span 2' }}><FI lbText="Email" field="certEmail" /></div>
      </div>

      {/* Checkboxes */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', padding: '6px', backgroundColor: '#f9fafb', borderRadius: '3px', marginBottom: '6px' }}>
        <CB lbText="Location Specific" field="locationSpecific" underline />
        <CB lbText="CancelMod" field="cancelMod" />
        <CB lbText="SS Received" field="ssReceived" />
        <CB lbText="DocSigned" field="docSigned" />
        <CB lbText="Cert Wording" field="certWordingCb" />
        <CB lbText="Immunity" field="immunityCb" />
        <CB lbText="Doc S Comp" field="docSComp" />
        <CB lbText="Form" field="formCb" />
      </div>

      {/* Attention field */}
      <FI lbText="Attention" field="certAttention" />
    </div>
  );

  const renderCompanies = () => (
    <div style={{ fontSize: '11px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '6px', marginBottom: '8px' }}>
        <div style={{ gridColumn: 'span 2' }}><FI lbText="Company" field="company" /></div>
        <FS lbText="Problem" field="problem" options={['','Non-Admitted','Low Rating','Expired']} />
        <FI lbText="AMBest" field="amBest" />
        <FI lbText="NAIC" field="naic" />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '6px' }}>
        <FI lbText="OR Eff" field="orEff" placeholder="__/__" />
        <FI lbText="OR Exp" field="orExp" placeholder="__/__" />
        <button style={{ ...ODS.btnBlue, height: '22px', padding: '0 8px', fontSize: '11px', gridColumn: 'span 3', cursor: 'pointer' }} type="button">Get / Search</button>
      </div>
    </div>
  );

  const renderWording = () => (
    <div style={{ fontSize: '11px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
      <div>
        <div style={{ fontSize: '10px', fontWeight: '700', color: '#6b7280', marginBottom: '2px', textTransform: 'uppercase' }}>AI Wording</div>
        <textarea rows={3} value={formData.aiWording || ''} onChange={e => upd('aiWording', e.target.value)}
          style={{ width: '100%', padding: '4px', border: '1px solid #adb5bd', borderRadius: '2px', fontSize: '11px', resize: 'vertical', fontFamily: 'inherit', boxSizing: 'border-box' }} />
      </div>
      <div>
        <div style={{ fontSize: '10px', fontWeight: '700', color: '#6b7280', marginBottom: '2px', textTransform: 'uppercase' }}>Cert Wording</div>
        <textarea rows={3} value={formData.certWordingText || ''} onChange={e => upd('certWordingText', e.target.value)}
          style={{ width: '100%', padding: '4px', border: '1px solid #adb5bd', borderRadius: '2px', fontSize: '11px', resize: 'vertical', fontFamily: 'inherit', boxSizing: 'border-box' }} />
      </div>
      <div>
        <div style={{ fontSize: '10px', fontWeight: '700', color: '#6b7280', marginBottom: '2px', textTransform: 'uppercase' }}>Notes</div>
        <textarea rows={2} value={formData.notes || ''} onChange={e => upd('notes', e.target.value)}
          style={{ width: '100%', padding: '4px', border: '1px solid #adb5bd', borderRadius: '2px', fontSize: '11px', resize: 'vertical', fontFamily: 'inherit', boxSizing: 'border-box' }} />
      </div>
      <div>
        <div style={{ fontSize: '10px', fontWeight: '700', color: '#6b7280', marginBottom: '2px', textTransform: 'uppercase' }}>Sponsor Notes</div>
        <textarea rows={2} value={formData.sponsorNotes || ''} onChange={e => upd('sponsorNotes', e.target.value)}
          style={{ width: '100%', padding: '4px', border: '1px solid #adb5bd', borderRadius: '2px', fontSize: '11px', resize: 'vertical', fontFamily: 'inherit', boxSizing: 'border-box' }} />
      </div>
    </div>
  );

  const renderGL = () => (
    <div style={{ fontSize: '11px' }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '6px' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#374151', cursor: 'pointer' }}>
          <input type="checkbox" style={{ cursor: 'pointer' }} /> Validate
        </label>
      </div>
      <div style={{ padding: '0', fontSize: '11px' }}>
        {/* Top row: key details */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '4px', marginBottom: '8px' }}>
          <FI field="glProducerId" lbText="ProducerID" />
          <FI field="glPolicy" lbText="Policy" />
          <FI field="glEffDate" lbText="Eff" />
          <FI field="glExpDate" lbText="Exp" />
          <FS field="glCurrency" lbText="Currency" options={['$ - [USD]','€ - [EUR]']} />
        </div>

        {/* Limits grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', marginBottom: '8px', padding: '6px', backgroundColor: '#f9fafb', borderRadius: '2px' }}>
          {valRow('EO:', 'glEo', '65px')}
          {valRow('PCOA:', 'glPcoa', '65px')}
          {valRow('FD:', 'glFd', '65px')}
          {valRow('TL:', 'glTl', '65px')}
          {valRow('Med:', 'glMed', '65px')}
          {valRow('PAI:', 'glPai', '65px')}
          {valRow('Fire S:', 'glFireS', '65px')}
          {valRow('SIR:', 'glSir', '65px')}
          {valRow('Agg:', 'glAgg', '65px')}
          {valRow('DTRP:', 'glDtrp', '65px')}
          {valRow('Loggers:', 'glLoggersBfpd', '65px')}
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '3px' }}>
            <FS field="glOccurrenceOrClaimsMade" options={['','Occurrence','Claims Made']} />
          </div>
        </div>

        {/* Additional coverages collapsible menu */}
        <div style={{ cursor: 'pointer', padding: '4px 8px', backgroundColor: '#f0f2f5', borderRadius: '2px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '4px' }}
          onClick={() => toggleAdditional('gl')}>
          <span style={{ fontSize: '11px', fontWeight: '600', color: '#374151' }}>Additional Coverages</span>
          <span style={{ color: '#6b7280' }}>{openAdditional.gl ? '▲' : '▼'}</span>
        </div>
        {openAdditional.gl && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', padding: '6px', marginTop: '4px', backgroundColor: '#fafbfc', borderRadius: '2px' }}>
            {[
              ['Addl Insured','glAddlInsured'], ['Defense Cost','glDefenseCost'], ['AOC','glAoc'],
              ['A/W Death','glAwDeath'], ['Prop Damage','glPropDamage'], ['CG 2503','glCg2503'],
              ['XCU Blanket','glXcuBlanket'], ['Mold Remed','glMoldRemediation'], ['Immunity','glImmunity'],
              ['Sex/Mol','glSexMolAbuse'], ['Sever Cross','glSeverCross'], ['S & A Poll','glSAPoll'],
              ['Continuous','glContinuousPolicy'], ['Punitive','glPunitiveDamages'], ['CEL','glCel'],
              ['Ind Contract','glIndContract'], ['Exclusions','glExclusions'], ['Waiver Sub','glWaiverSub'],
              ['Primary','glPrimary'], ['Non Owned Auto','glNonOwnedAuto'], ['LBFPD','glLbfpd'],
              ['DWE','glDwe'], ['FELA','glFela'], ['RR 50ft','glRr50ftExclus'],
            ].map(([lb, f]) => <CB key={f} lbText={lb} field={f} />)}
            <CB lbText="Premises" field="glPremises" />
            <CB lbText="BFHH" field="glBfhh" />
            <CB lbText="EL" field="glEl" />
            <CB lbText="Products Only" field="glProductsOnly" />
            <CB lbText="Blanket Contr" field="glBlanketContractual" />
            <CB lbText="CGL" field="glCgl" />
            <CB lbText="No Excl Res" field="glNoExclRes" />
            <CB lbText="Other Req" field="glOtherReq" />
            <CB lbText="Claims Made Ok" field="glClaimsMadeOk" />
            <CB lbText="BFVAI" field="glBfvai" />
          </div>
        )}
      </div>
    </div>
  );

  const renderAL = () => (
    <div style={{ fontSize: '11px' }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '6px' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#374151', cursor: 'pointer' }}>
          <input type="checkbox" style={{ cursor: 'pointer' }} /> Validate
        </label>
      </div>
      <div style={{ padding: '0', fontSize: '11px' }}>
        {/* Top row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '4px', marginBottom: '8px' }}>
          <FI field="alProducerId" lbText="ProducerID" />
          <FI field="alPolicy" lbText="Policy" />
          <FI field="alEffDate" lbText="Eff" />
          <FI field="alExpDate" lbText="Exp" />
          <FS field="alCurrency" lbText="Currency" options={['$ - [USD]','€ - [EUR]']} />
        </div>

        {/* Limits */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', marginBottom: '8px', padding: '6px', backgroundColor: '#f9fafb', borderRadius: '2px' }}>
          {valRow('CSL:', 'alCsl', '65px')}
          {valRow('On Hook:', 'alOnHook', '65px')}
          {valRow('BIPP:', 'alBipp', '65px')}
          {valRow('Loan Amt:', 'alLoanAmount', '65px')}
          {valRow('BIA:', 'alBia', '65px')}
          {valRow('PD:', 'alPd', '65px')}
          {valRow('TI:', 'alTi', '65px')}
          {valRow('SIR:', 'alSir', '65px')}
        </div>

        {/* Additional coverages collapsible */}
        <div style={{ cursor: 'pointer', padding: '4px 8px', backgroundColor: '#f0f2f5', borderRadius: '2px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '4px' }}
          onClick={() => toggleAdditional('al')}>
          <span style={{ fontSize: '11px', fontWeight: '600', color: '#374151' }}>Additional Coverages</span>
          <span style={{ color: '#6b7280' }}>{openAdditional.al ? '▲' : '▼'}</span>
        </div>
        {openAdditional.al && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', padding: '6px', marginTop: '4px', backgroundColor: '#fafbfc', borderRadius: '2px' }}>
            {[
              ['A Insured','alAInsured'], ['Any Autos','alAnyAutos'], ['Scheduled Autos','alScheduledAutos'],
              ['Waiver Sub','alWaiverSub'], ['S & A Poll','alSAPoll'], ['CA9948','alCa9948'],
              ['C. Policy','alCPolicy'], ['All Owned','alAllOwnedAutos'], ['Non Owned','alNonOwnedAutos'],
              ['Bob Tail','alBobTail'], ['Immunity','alImmunity'], ['MCS90','alMcs90'],
              ['Primary','alPrimary'], ['Hired Autos','alHiredAutos'], ['No Owned','alNoOwnedAutos'],
              ['W. VIN','alWVin'], ['Loss Payee','alLossPayee'], ['CA2070','alCa2070'],
            ].map(([lb, f]) => <CB key={f} lbText={lb} field={f} />)}
            <CB lbText="Vin #" field="alVinNum" />
            <CB lbText="Other Req" field="alOtherReq" />
          </div>
        )}
      </div>
    </div>
  );

  const renderWC = () => (
    <div style={{ fontSize: '11px' }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '6px' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#374151', cursor: 'pointer' }}>
          <input type="checkbox" style={{ cursor: 'pointer' }} /> Validate
        </label>
      </div>
      <div style={{ padding: '0', fontSize: '11px' }}>
        {/* Top row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '4px', marginBottom: '8px' }}>
          <FI field="wcProducerId" lbText="ProducerID" />
          <FI field="wcPolicy" lbText="Policy" />
          <FI field="wcEffDate" lbText="Eff" />
          <FI field="wcExpDate" lbText="Exp" />
          <FS field="wcCurrency" lbText="Currency" options={['$ - [USD]','€ - [EUR]']} />
        </div>

        {/* Limits */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', marginBottom: '8px', padding: '6px', backgroundColor: '#f9fafb', borderRadius: '2px' }}>
          {valRow('Each Accident:', 'wcEachAccident', '65px')}
          {valRow('Disease/Empl:', 'wcDiseaseEachEmpl', '65px')}
          {valRow('Disease/Pol:', 'wcDiseasePolicyLimit', '65px')}
          {valRow('State:', 'wcState', '65px')}
          {valRow('Leasing Co Appr:', 'wcLeasingCoApproval', '65px')}
          <div></div>
          <div></div>
          <div></div>
        </div>

        {/* Additional coverages collapsible */}
        <div style={{ cursor: 'pointer', padding: '4px 8px', backgroundColor: '#f0f2f5', borderRadius: '2px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '4px' }}
          onClick={() => toggleAdditional('wc')}>
          <span style={{ fontSize: '11px', fontWeight: '600', color: '#374151' }}>Additional Coverages</span>
          <span style={{ color: '#6b7280' }}>{openAdditional.wc ? '▲' : '▼'}</span>
        </div>
        {openAdditional.wc && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', padding: '6px', marginTop: '4px', backgroundColor: '#fafbfc', borderRadius: '2px' }}>
            {[
              ['Alt Emp Endor','wcAltEmpEndor'], ['C Policy','wcCPolicy'], ['WS Wording','wcWsWording'],
              ['Dec Page','wcDecPage'], ['WCB','wcWcb'], ['Other Req','wcOtherReq'],
              ['Leased Emp','wcLeasedEmp'], ['Primary','wcPrimary'], ['Prop Part Exec','wcPropPartExec'],
              ['Statutory','wcStatutory'], ['Stop Gap','wcStopGap'], ['COI Dec','wcCoiDec'],
              ['P Coverage','wcPCoverage'], ['USL&H','wcUslh'], ['Immunity','wcImmunity'],
              ['DWC83','wcDwc83'], ['Waiver Sub','wcWaiverSub'], ['Addl Insured','wcAddlInsured'],
              ['Jones Act','wcJonesAct'], ['Marit Cov B','wcMaritCovB'], ['TWCC5','wcTwcc5'],
            ].map(([lb, f]) => <CB key={f} lbText={lb} field={f} />)}
            <CB lbText="FELA" field="wcFela" />
            <CB lbText="Lease Co Appr" field="wcLeaseCoApproval" />
          </div>
        )}
      </div>
    </div>
  );

  const renderXS = () => (
    <div style={{ fontSize: '11px' }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '6px' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#374151', cursor: 'pointer' }}>
          <input type="checkbox" style={{ cursor: 'pointer' }} /> Validate
        </label>
      </div>
      <div style={{ padding: '0', fontSize: '11px' }}>
        {/* Top row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '4px', marginBottom: '8px' }}>
          <FI field="xsProducerId" lbText="ProducerID" />
          <FI field="xsPolicy" lbText="Policy" />
          <FI field="xsEffDate" lbText="Eff" />
          <FI field="xsExpDate" lbText="Exp" />
          <FS field="xsCurrency" lbText="Currency" options={['$ - [USD]','€ - [EUR]']} />
        </div>

        {/* Limits */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', marginBottom: '8px', padding: '6px', backgroundColor: '#f9fafb', borderRadius: '2px' }}>
          {valRow('Agg:', 'xsAgg', '65px')}
          {valRow('Occ:', 'xsOcc', '65px')}
          {valRow('SIR:', 'xsSir', '65px')}
          {valRow('Retention:', 'xsRetention', '65px')}
        </div>

        {/* Additional coverages collapsible */}
        <div style={{ cursor: 'pointer', padding: '4px 8px', backgroundColor: '#f0f2f5', borderRadius: '2px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '4px' }}
          onClick={() => toggleAdditional('xs')}>
          <span style={{ fontSize: '11px', fontWeight: '600', color: '#374151' }}>Additional Coverages</span>
          <span style={{ color: '#6b7280' }}>{openAdditional.xs ? '▲' : '▼'}</span>
        </div>
        {openAdditional.xs && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', padding: '6px', marginTop: '4px', backgroundColor: '#fafbfc', borderRadius: '2px' }}>
            {[
              ['Addl Insured','xsAddlInsured'], ['Follow Form','xsFollowForm'],
              ['Retained Limit','xsRetainedLimit'], ['SIR','xsSIRcb'],
              ['Waiver Sub','xsWaiverSub'], ['Other Req','xsOtherReq'],
            ].map(([lb, f]) => <CB key={f} lbText={lb} field={f} />)}
          </div>
        )}
      </div>
    </div>
  );

  const renderSection = () => {
    switch (selectedNav) {
      case 'insuredDetails':   return renderInsuredDetails();
      case 'certDetails':      return renderCertDetails();
      case 'companies':        return renderCompanies();
      case 'wording':          return renderWording();
      case 'generalLiability': return renderGL();
      case 'autoLiability':    return renderAL();
      case 'workersComp':      return renderWC();
      case 'excessLiability':  return renderXS();
      default: return null;
    }
  };

  /* ── Styles ── */
  const styles = {
    container: {
      display: 'flex', height: '100vh', width: '100%',
      fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
      fontSize: '13px', backgroundColor: '#f8fafc', overflow: 'hidden',
    },
    leftPanel: {
      width: docVisible ? '40%' : '0%',
      minWidth: docVisible ? '40%' : '0',
      display: docVisible ? 'flex' : 'none',
      flexDirection: 'column', backgroundColor: '#ffffff',
      borderRight: '1px solid #d1d5db', overflow: 'hidden',
      transition: 'width 0.3s ease',
    },
    pdfHeader: {
      backgroundColor: '#2d3748', color: '#ffffff', padding: '10px 14px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0,
    },
    pdfToolbar: {
      backgroundColor: '#3a4556', padding: '6px 10px', display: 'flex',
      alignItems: 'center', gap: '4px', flexShrink: 0, flexWrap: 'wrap',
    },
    toolbarBtn: {
      backgroundColor: 'transparent', border: '1px solid #4a5568', color: '#cbd5e0',
      borderRadius: '4px', padding: '4px 7px', cursor: 'pointer', fontSize: '12px',
      display: 'flex', alignItems: 'center', gap: '3px', whiteSpace: 'nowrap',
    },
    toolbarDivider: { width: '1px', height: '20px', backgroundColor: '#4a5568', margin: '0 2px' },
    pdfBody: {
      flex: 1, backgroundColor: '#e2e8f0', overflow: 'auto',
      display: 'flex', justifyContent: 'center', alignItems: 'flex-start', padding: '16px',
    },
    pdfPage: {
      backgroundColor: '#ffffff', width: '100%', maxWidth: '560px', minHeight: '720px',
      boxShadow: '0 2px 12px rgba(0,0,0,0.18)', borderRadius: '2px', padding: '20px', boxSizing: 'border-box',
    },
    pdfSplit: { display: 'flex', width: '100%', height: '100%' },
    thumbRail: {
      width: '20%', minWidth: '78px', maxWidth: '120px', height: '100%',
      backgroundColor: '#3a4556', borderRight: '1px solid #2d3748',
      padding: '10px 8px', overflowY: 'auto', boxSizing: 'border-box',
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px',
    },
    thumbItem: {
      width: '100%', aspectRatio: '8.5 / 11', backgroundColor: '#ffffff',
      borderRadius: '2px', border: '2px solid #4299e1', overflow: 'hidden',
      position: 'relative', cursor: 'pointer', boxShadow: '0 1px 4px rgba(0,0,0,0.35)',
    },
    thumbLabel: {
      position: 'absolute', bottom: '2px', right: '2px',
      backgroundColor: 'rgba(0,0,0,0.65)', color: '#fff', fontSize: '9px',
      fontWeight: '600', padding: '1px 5px', borderRadius: '3px',
    },
    thumbMain: { flex: 1, height: '100%' },
    acordHeader: {
      borderBottom: '3px solid #1a365d', paddingBottom: '8px', marginBottom: '12px',
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    },
    acordTitle:    { fontSize: '14px', fontWeight: '800', color: '#1a365d', letterSpacing: '1px' },
    acordSubtitle: { fontSize: '9px', color: '#4a5568', fontWeight: '600' },
    acordLogo:     { fontSize: '22px', fontWeight: '900', color: '#1a365d', border: '2px solid #1a365d', padding: '2px 8px', borderRadius: '2px' },
    acordSection:  { border: '1px solid #cbd5e0', marginBottom: '8px', borderRadius: '2px', overflow: 'hidden' },
    acordSectionHeader: { backgroundColor: '#2b6cb0', color: '#ffffff', fontSize: '9px', fontWeight: '700', padding: '3px 6px', textTransform: 'uppercase', letterSpacing: '0.5px' },
    acordGrid:  { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0' },
    acordCell:  { padding: '4px 6px', borderRight: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0', fontSize: '9px', color: '#2d3748' },
    acordLabel: { fontSize: '8px', color: '#718096', textTransform: 'uppercase', fontWeight: '600' },
    acordValue: { fontSize: '10px', color: '#1a202c', fontWeight: '500' },
    rightPanel: {
      flex: 1, display: 'flex', flexDirection: 'column',
      overflow: 'hidden', backgroundColor: '#f8fafc',
    },
    rightHeader: {
      background: 'linear-gradient(135deg, #f0e8ff 0%, #fce7f3 100%)',
      borderBottom: '1px solid #bfdbfe',
      padding: '10px 16px', flexShrink: 0,
    },
    mainContent: { flex: 1, overflow: 'hidden' },
    sectionContent: { flex: 1, overflowY: 'auto', padding: '14px 16px', backgroundColor: '#f8fafc' },
  };

  /* ── Open in new tab (PDF side) ── */
  const handleOpenNewTab = () => {
    const nw = window.open('', '_blank');
    if (!nw) return;
    nw.document.write(`<html><head><title>Document – ${doc ? (doc.insured || '') : ''}</title></head><body style="font-family:sans-serif;padding:20px"><h2>Certificate of Insurance</h2><p>Insured: ${doc ? (doc.insured || 'N/A') : 'N/A'}</p><p>Doc ID: ${doc ? (doc.id || 'N/A') : 'N/A'}</p></body></html>`);
    nw.document.close();
  };

  return (
    <div style={styles.container}>
      {/* ── LEFT PANEL: PDF Viewer ── */}
      <div style={styles.leftPanel}>
        <div style={styles.pdfHeader}>
          <div>
            <div style={{ fontSize: '13px', fontWeight: '600', color: '#e2e8f0' }}>Document Viewer</div>
            <div style={{ fontSize: '11px', color: '#a0aec0', marginTop: '1px' }}>{doc ? (doc.fileName || doc.name || 'Certificate of Insurance') : 'Certificate of Insurance'}</div>
          </div>
        </div>
        <div style={styles.pdfToolbar}>
          <button style={styles.toolbarBtn}>&#9644;</button>
          <button style={styles.toolbarBtn}>&#9645;</button>
          <div style={styles.toolbarDivider}></div>
          <button style={styles.toolbarBtn}>&#128269;</button>
          <button style={{ ...styles.toolbarBtn, border: '1px solid #4a5568' }} onClick={() => doc?.pdfUrl ? window.open(doc.pdfUrl, '_blank') : handleOpenNewTab()}>&#10697; Open in New Tab</button>
          <div style={styles.toolbarDivider}></div>
          <button style={styles.toolbarBtn}>&#8659;</button>
          <div style={styles.toolbarDivider}></div>
          <button style={styles.toolbarBtn}>&#8249;</button>
          <button style={styles.toolbarBtn}>&#8250;</button>
          <div style={styles.toolbarDivider}></div>
          <button style={styles.toolbarBtn}>&#8722;</button>
          <button style={styles.toolbarBtn}>&#43;</button>
        </div>
        <div style={{ ...styles.pdfBody, padding: doc?.pdfUrl ? '0' : '16px', overflow: doc?.pdfUrl ? 'hidden' : 'auto' }}>
          {doc?.pdfUrl ? (
            <div style={styles.pdfSplit}>
              {/* Thumbnail rail (≈20%) */}
              <div style={styles.thumbRail}>
                <div style={styles.thumbItem} title="Page 1">
                  <embed src={`${doc.pdfUrl}#toolbar=0&navpanes=0&scrollbar=0&view=FitH&page=1`} type="application/pdf"
                    style={{ width: '100%', height: '100%', border: 'none', pointerEvents: 'none' }} />
                  <span style={styles.thumbLabel}>1</span>
                </div>
              </div>
              {/* Main PDF (≈80%) */}
              <div style={styles.thumbMain}>
                <embed src={doc.pdfUrl} type="application/pdf" width="100%" height="100%" style={{ display: 'block', border: 'none' }} />
              </div>
            </div>
          ) : (
          <div style={styles.pdfPage}>

            {/* ── ACORD 25 Header ── */}
            <div style={{ borderBottom: '2px solid #1a365d', paddingBottom: '6px', marginBottom: '6px', display: 'grid', gridTemplateColumns: '1fr auto', gap: '6px', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontSize: '11px', fontWeight: '800', color: '#1a365d', letterSpacing: '0.4px' }}>CERTIFICATE OF LIABILITY INSURANCE</div>
                <div style={{ fontSize: '7px', color: '#4a5568', marginTop: '2px', lineHeight: '1.4' }}>THIS CERTIFICATE IS ISSUED AS A MATTER OF INFORMATION ONLY AND CONFERS NO RIGHTS UPON THE CERTIFICATE HOLDER. THIS CERTIFICATE DOES NOT AFFIRMATIVELY OR NEGATIVELY AMEND, EXTEND OR ALTER THE COVERAGE AFFORDED BY THE POLICIES BELOW.</div>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ fontSize: '16px', fontWeight: '900', color: '#1a365d', border: '2px solid #1a365d', padding: '2px 8px', borderRadius: '2px', display: 'inline-block' }}>ACORD</div>
                <div style={{ fontSize: '7px', color: '#4a5568', marginTop: '2px' }}>{currentFormConfig.label} ({currentFormConfig.version})</div>
                <div style={{ fontSize: '7px', color: '#4a5568' }}>DATE: {pf('issueDate', '01/01/2026')}</div>
              </div>
            </div>

            {/* ── Producer + Insured ── */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', border: '1px solid #cbd5e0', marginBottom: '4px' }}>
              <div style={{ borderRight: '1px solid #cbd5e0', padding: '4px 6px' }}>
                <div style={{ fontSize: '7px', fontWeight: '700', color: '#2b6cb0', textTransform: 'uppercase', marginBottom: '3px' }}>Producer</div>
                <div style={{ fontSize: '9px', fontWeight: '600', color: '#1a202c' }}>{pf('producerName', 'Producer Name')}</div>
                <div style={{ fontSize: '8px', color: '#4a5568' }}>{pf('producerAdd1', pf('certAdd1'))}</div>
                <div style={{ fontSize: '8px', color: '#4a5568' }}>{pf('producerCity', pf('certCity'))}{pf('producerState', pf('certState')) ? ', ' + pf('producerState', pf('certState')) : ''} {pf('producerZip', pf('certZip'))}</div>
                {pf('producerLicense') && <div style={{ fontSize: '7px', color: '#718096' }}>{pf('producerLicense')}</div>}
                {pf('contactName') && <div style={{ fontSize: '7px', color: '#718096', marginTop: '2px' }}>Contact: {pf('contactName')}</div>}
                {(pf('producerPhone') || pf('certPhone')) && <div style={{ fontSize: '7px', color: '#718096' }}>Phone: {pf('producerPhone', pf('certPhone'))}  {(pf('producerFax') || pf('certFax')) ? '| Fax: ' + pf('producerFax', pf('certFax')) : ''}</div>}
                {pf('certEmail') && <div style={{ fontSize: '7px', color: '#718096' }}>Email: {pf('certEmail')}</div>}
              </div>
              <div style={{ padding: '4px 6px' }}>
                <div style={{ fontSize: '7px', fontWeight: '700', color: '#2b6cb0', textTransform: 'uppercase', marginBottom: '3px' }}>Insured</div>
                <div style={{ fontSize: '9px', fontWeight: '600', color: '#1a202c' }}>{pf('insuredName', doc?.insured || '')}</div>
                {pf('insuredName2') && <div style={{ fontSize: '8px', fontWeight: '600', color: '#1a202c' }}>{pf('insuredName2')}</div>}
                <div style={{ fontSize: '8px', color: '#4a5568' }}>{pf('address1')}{pf('address2') ? ', ' + pf('address2') : ''}</div>
                <div style={{ fontSize: '8px', color: '#4a5568' }}>{pf('addrCity')}{pf('addrState') ? ', ' + pf('addrState') : ''} {pf('addrZip')}</div>
                {pf('phone') && <div style={{ fontSize: '7px', color: '#718096', marginTop: '2px' }}>Phone: {pf('phone')}</div>}
                {pf('descOfServices') && <div style={{ fontSize: '7px', color: '#718096', fontStyle: 'italic', marginTop: '2px' }}>{pf('descOfServices')}</div>}
              </div>
            </div>

            {/* ── Insurers ── */}
            <div style={{ border: '1px solid #cbd5e0', marginBottom: '4px' }}>
              <div style={{ backgroundColor: '#2b6cb0', color: '#fff', fontSize: '7px', fontWeight: '700', padding: '2px 6px', textTransform: 'uppercase' }}>Insurer(s) Affording Coverage</div>
              <div style={{ padding: '3px 6px', display: 'grid', gridTemplateColumns: '16px 1fr 60px', gap: '2px 8px', alignItems: 'center' }}>
                <span style={{ fontSize: '8px', fontWeight: '700', color: '#2b6cb0' }}>A</span>
                <span style={{ fontSize: '8px', color: '#2d3748' }}>{pf('company', '—')}</span>
                <span style={{ fontSize: '7px', color: '#718096' }}>NAIC: {pf('naic', '—')}</span>
                {pf('company2') && <><span style={{ fontSize: '8px', fontWeight: '700', color: '#2b6cb0' }}>B</span><span style={{ fontSize: '8px', color: '#2d3748' }}>{pf('company2')}</span><span style={{ fontSize: '7px', color: '#718096' }}>NAIC: {pf('naic2', '—')}</span></>}
                {pf('company3') && <><span style={{ fontSize: '8px', fontWeight: '700', color: '#2b6cb0' }}>C</span><span style={{ fontSize: '8px', color: '#2d3748' }}>{pf('company3')}</span><span style={{ fontSize: '7px', color: '#718096' }}>NAIC: {pf('naic3', '—')}</span></>}
                {pf('company4') && <><span style={{ fontSize: '8px', fontWeight: '700', color: '#2b6cb0' }}>D</span><span style={{ fontSize: '8px', color: '#2d3748' }}>{pf('company4')}</span><span style={{ fontSize: '7px', color: '#718096' }}>NAIC: {pf('naic4', '—')}</span></>}
              </div>
            </div>

            {/* ── Coverages header ── */}
            <div style={{ backgroundColor: '#2b6cb0', color: '#fff', fontSize: '7px', fontWeight: '700', padding: '2px 6px', textTransform: 'uppercase' }}>
              Coverages — Certificate No: {doc?.id ? String(doc.id).toUpperCase() : '—'}
            </div>

            {/* GL */}
            <div style={{ border: '1px solid #cbd5e0', borderTop: 'none', marginBottom: '2px' }}>
              <div style={{ backgroundColor: '#ebf4ff', padding: '2px 6px', fontSize: '7px', fontWeight: '700', color: '#2b6cb0', borderBottom: '1px solid #cbd5e0' }}>COMMERCIAL GENERAL LIABILITY</div>
              <div style={{ fontSize: '8px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr', borderBottom: '1px solid #e2e8f0' }}>
                  <div style={{ padding: '2px 6px', borderRight: '1px solid #e2e8f0' }}><span style={{ color: '#718096', fontSize: '7px' }}>Policy #: </span>{pf('glPolicy', '—')}</div>
                  <div style={{ padding: '2px 6px', borderRight: '1px solid #e2e8f0' }}><span style={{ color: '#718096', fontSize: '7px' }}>Eff: </span>{pf('glEffDate', '—')}</div>
                  <div style={{ padding: '2px 6px', borderRight: '1px solid #e2e8f0' }}><span style={{ color: '#718096', fontSize: '7px' }}>Exp: </span>{pf('glExpDate', '—')}</div>
                  <div style={{ padding: '2px 6px', borderRight: '1px solid #e2e8f0' }}><span style={{ color: '#718096', fontSize: '7px' }}>Ea Occ: </span>${pf('glEo', '—')}</div>
                  <div style={{ padding: '2px 6px' }}><span style={{ color: '#718096', fontSize: '7px' }}>Agg: </span>${pf('glAgg', '—')}</div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', padding: '2px 0' }}>
                  <div style={{ padding: '1px 6px', fontSize: '7px', color: '#4a5568' }}>Dmg Rntd Prem: ${pf('glFd', '—')}</div>
                  <div style={{ padding: '1px 6px', fontSize: '7px', color: '#4a5568' }}>Med Exp: ${pf('glMed', '—')}</div>
                  <div style={{ padding: '1px 6px', fontSize: '7px', color: '#4a5568' }}>Pers &amp; Adv Inj: ${pf('glPai', '—')}</div>
                  <div style={{ padding: '1px 6px', fontSize: '7px', color: '#4a5568' }}>Prod-Comp/Op: ${pf('glPcoa', '—')}</div>
                </div>
              </div>
            </div>

            {/* AL */}
            <div style={{ border: '1px solid #cbd5e0', borderTop: 'none', marginBottom: '2px' }}>
              <div style={{ backgroundColor: '#ebf4ff', padding: '2px 6px', fontSize: '7px', fontWeight: '700', color: '#2b6cb0', borderBottom: '1px solid #cbd5e0' }}>AUTOMOBILE LIABILITY</div>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 2fr', fontSize: '8px' }}>
                <div style={{ padding: '2px 6px', borderRight: '1px solid #e2e8f0' }}><span style={{ color: '#718096', fontSize: '7px' }}>Policy #: </span>{pf('alPolicy', '—')}</div>
                <div style={{ padding: '2px 6px', borderRight: '1px solid #e2e8f0' }}><span style={{ color: '#718096', fontSize: '7px' }}>Eff: </span>{pf('alEffDate', '—')}</div>
                <div style={{ padding: '2px 6px', borderRight: '1px solid #e2e8f0' }}><span style={{ color: '#718096', fontSize: '7px' }}>Exp: </span>{pf('alExpDate', '—')}</div>
                <div style={{ padding: '2px 6px' }}><span style={{ color: '#718096', fontSize: '7px' }}>CSL: </span>${pf('alCsl', '—')}</div>
              </div>
            </div>

            {/* WC */}
            <div style={{ border: '1px solid #cbd5e0', borderTop: 'none', marginBottom: '2px' }}>
              <div style={{ backgroundColor: '#ebf4ff', padding: '2px 6px', fontSize: '7px', fontWeight: '700', color: '#2b6cb0', borderBottom: '1px solid #cbd5e0' }}>WORKERS COMPENSATION AND EMPLOYERS' LIABILITY</div>
              <div style={{ fontSize: '8px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 2fr', borderBottom: '1px solid #e2e8f0' }}>
                  <div style={{ padding: '2px 6px', borderRight: '1px solid #e2e8f0' }}><span style={{ color: '#718096', fontSize: '7px' }}>Policy #: </span>{pf('wcPolicy', '—')}</div>
                  <div style={{ padding: '2px 6px', borderRight: '1px solid #e2e8f0' }}><span style={{ color: '#718096', fontSize: '7px' }}>Eff: </span>{pf('wcEffDate', '—')}</div>
                  <div style={{ padding: '2px 6px', borderRight: '1px solid #e2e8f0' }}><span style={{ color: '#718096', fontSize: '7px' }}>Exp: </span>{pf('wcExpDate', '—')}</div>
                  <div style={{ padding: '2px 6px' }}><span style={{ color: '#718096', fontSize: '7px' }}>EL Ea Accident: </span>${pf('wcEachAccident', '—')}</div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', padding: '2px 0' }}>
                  <div style={{ padding: '1px 6px', fontSize: '7px', color: '#4a5568' }}>Statutory Limits ✓</div>
                  <div style={{ padding: '1px 6px', fontSize: '7px', color: '#4a5568' }}>EL Disease-Ea Empl: ${pf('wcDiseaseEachEmpl', '—')}</div>
                  <div style={{ padding: '1px 6px', fontSize: '7px', color: '#4a5568' }}>EL Disease-Pol Limit: ${pf('wcDiseasePolicyLimit', '—')}</div>
                </div>
              </div>
            </div>

            {/* XS — only shown when data present */}
            {(pf('xsPolicy') || pf('xsAgg')) ? (
              <div style={{ border: '1px solid #cbd5e0', borderTop: 'none', marginBottom: '2px' }}>
                <div style={{ backgroundColor: '#ebf4ff', padding: '2px 6px', fontSize: '7px', fontWeight: '700', color: '#2b6cb0', borderBottom: '1px solid #cbd5e0' }}>UMBRELLA / EXCESS LIABILITY</div>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr', fontSize: '8px' }}>
                  <div style={{ padding: '2px 6px', borderRight: '1px solid #e2e8f0' }}><span style={{ color: '#718096', fontSize: '7px' }}>Policy #: </span>{pf('xsPolicy', '—')}</div>
                  <div style={{ padding: '2px 6px', borderRight: '1px solid #e2e8f0' }}><span style={{ color: '#718096', fontSize: '7px' }}>Eff: </span>{pf('xsEffDate', '—')}</div>
                  <div style={{ padding: '2px 6px', borderRight: '1px solid #e2e8f0' }}><span style={{ color: '#718096', fontSize: '7px' }}>Exp: </span>{pf('xsExpDate', '—')}</div>
                  <div style={{ padding: '2px 6px', borderRight: '1px solid #e2e8f0' }}><span style={{ color: '#718096', fontSize: '7px' }}>Ea Occ: </span>${pf('xsOcc', '—')}</div>
                  <div style={{ padding: '2px 6px' }}><span style={{ color: '#718096', fontSize: '7px' }}>Agg: </span>${pf('xsAgg', '—')}</div>
                </div>
              </div>
            ) : null}

            {/* Description of Operations */}
            <div style={{ border: '1px solid #cbd5e0', borderTop: 'none', marginBottom: '4px' }}>
              <div style={{ backgroundColor: '#ebf4ff', padding: '2px 6px', fontSize: '7px', fontWeight: '700', color: '#2b6cb0', borderBottom: '1px solid #cbd5e0' }}>Description of Operations / Locations / Vehicles</div>
              <div style={{ padding: '4px 6px', fontSize: '8px', color: '#2d3748', minHeight: '30px', lineHeight: '1.5' }}>
                {pf('aiWording', 'See attached for additional insured requirements.')}
              </div>
            </div>

            {/* Certificate Holder */}
            <div style={{ border: '1px solid #cbd5e0', marginBottom: '6px' }}>
              <div style={{ backgroundColor: '#2b6cb0', color: '#fff', fontSize: '7px', fontWeight: '700', padding: '2px 6px', textTransform: 'uppercase' }}>Certificate Holder</div>
              <div style={{ padding: '4px 6px', fontSize: '8px', color: '#2d3748' }}>
                <div style={{ fontWeight: '600' }}>{pf('certAttention', '—')}</div>
                {pf('certName2') && <div>{pf('certName2')}</div>}
                <div>{pf('certAdd1', '')}</div>
                <div>{pf('certCity', '')}{pf('certState') ? ', ' + pf('certState') : ''} {pf('certZip', '')}</div>
              </div>
            </div>

            {/* Footer */}
            <div style={{ borderTop: '1px solid #cbd5e0', paddingTop: '4px', display: 'flex', justifyContent: 'space-between', fontSize: '7px', color: '#9ca3af' }}>
              <span>{currentFormConfig.label} ({currentFormConfig.version})</span>
              <span>© 1988-2016 ACORD CORPORATION. All rights reserved.</span>
            </div>

          </div>
          )}
        </div>
      </div>

      {/* ── RIGHT PANEL ── */}
      <div style={styles.rightPanel}>
        {/* Header */}
        <div style={styles.rightHeader}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '15px', fontWeight: '700', color: '#1a202c' }}>Review Screen</span>
                <span style={{ fontSize: '11px', fontWeight: '600', padding: '2px 10px', borderRadius: '10px', backgroundColor: '#dbeafe', color: '#1e40af', border: '1px solid #bfdbfe', whiteSpace: 'nowrap' }}>
                  {currentFormConfig.label} — {currentFormConfig.description}
                </span>
              </div>
              <div style={{ fontSize: '11px', color: '#718096', marginTop: '3px', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <span style={{ fontWeight: '600', color: '#374151' }}>{doc ? (doc.insured || '') : ''}</span>
                <span style={{ color: '#d1d5db' }}>|</span>
                <span>Doc ID: {doc ? (String(doc.id).slice(0, 10).toUpperCase() || 'N/A') : 'N/A'}</span>
                {hasJson && <span style={{ background: '#dcfce7', color: '#166534', fontSize: '10px', fontWeight: '600', borderRadius: '10px', padding: '1px 8px' }}>✓ JSON Pre-filled</span>}
                {!hasJson && <span style={{ background: '#fef3c7', color: '#92400e', fontSize: '10px', fontWeight: '600', borderRadius: '10px', padding: '1px 8px' }}>⚠ Manual Entry</span>}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              {onBack && (
                <button style={{ height: '30px', padding: '0 12px', backgroundColor: 'transparent', border: '1px solid #d1d5db', color: '#6b7280', borderRadius: '5px', fontSize: '12px', cursor: 'pointer' }} onClick={onBack}>
                  &#8592; Back
                </button>
              )}
              <button style={{ height: '30px', padding: '0 12px', backgroundColor: 'transparent', border: '1px solid #d1d5db', color: '#4a5568', borderRadius: '5px', fontSize: '12px', cursor: 'pointer' }}
                onClick={() => setDocVisible(v => !v)}>
                {docVisible ? 'Hide Document' : 'Show Document'}
              </button>
              <button style={{ height: '30px', padding: '0 14px', backgroundColor: '#3b82f6', color: '#fff', border: 'none', borderRadius: '5px', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}>
                Save Changes
              </button>
              <button style={{ height: '30px', padding: '0 14px', backgroundColor: 'transparent', border: '1.5px solid #ef4444', color: '#ef4444', borderRadius: '5px', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}
                onClick={() => onReject && onReject(doc ? doc.id : null)}>
                Reject
              </button>
              <button style={{ height: '30px', padding: '0 14px', backgroundColor: '#22c55e', color: '#fff', border: 'none', borderRadius: '5px', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}
                onClick={() => onApprove && onApprove(doc)}>
                Approve
              </button>
            </div>
          </div>
          {hasJson && (
            <div style={{ marginTop: '8px', display: 'flex', gap: '12px', fontSize: '11px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <span style={{ width: '12px', height: '12px', borderRadius: '2px', backgroundColor: '#d1fae5', border: '1px solid #6ee7b7', display: 'inline-block' }}></span>
                95%+ Confidence
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <span style={{ width: '12px', height: '12px', borderRadius: '2px', backgroundColor: '#fef3c7', border: '1px solid #fcd34d', display: 'inline-block' }}></span>
                80–94%
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <span style={{ width: '12px', height: '12px', borderRadius: '2px', backgroundColor: '#fee2e2', border: '1px solid #fca5a5', display: 'inline-block' }}></span>
                Below 80%
              </span>
            </div>
          )}
        </div>

        {/* Full-width accordion sections */}
        <div style={styles.sectionContent}>
          <div style={{ marginBottom: '12px', display: 'flex', gap: '8px' }}>
            <button style={{ ...ODS.btnBlue, height: '28px', padding: '0 14px', fontSize: '12px' }} onClick={() => setAll(true)}>
              Expand All
            </button>
            <button style={{ ...ODS.btnGray, height: '28px', padding: '0 14px', fontSize: '12px' }} onClick={() => setAll(false)}>
              Collapse All
            </button>
          </div>

          <SectionCollapsible id="insuredDetails" title="Insured Details">
            {renderInsuredDetails()}
          </SectionCollapsible>

          <SectionCollapsible id="certDetails" title="Certificates Details">
            {renderCertDetails()}
          </SectionCollapsible>

          <SectionCollapsible id="companies" title="Companies Affording">
            {renderCompanies()}
          </SectionCollapsible>

          <SectionCollapsible id="wording" title="AI Wording / Notes">
            {renderWording()}
          </SectionCollapsible>

          <div style={{ marginTop: '16px', borderTop: '2px solid #bfdbfe', paddingTop: '12px' }}>
            <div style={{ fontSize: '12px', fontWeight: '700', color: '#1e40af', textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '0.5px' }}>COVERAGES</div>

            <SectionCollapsible id="generalLiability" title="General Liability (GL)">
              {renderGL()}
            </SectionCollapsible>

            <SectionCollapsible id="autoLiability" title="Auto Liability (AL)">
              {renderAL()}
            </SectionCollapsible>

            <SectionCollapsible id="workersComp" title="Workers Comp (WC)">
              {renderWC()}
            </SectionCollapsible>

            <SectionCollapsible id="excessLiability" title="Excess Liability (XS)">
              {renderXS()}
            </SectionCollapsible>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComplianceReview;
