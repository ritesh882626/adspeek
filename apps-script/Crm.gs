// AdsPeek CRM Engine (no sheet IDs, no secrets)

let CRM_ACTOR_ = '';
let CRM_INITED_ = false;

const CRM_NEW_TABS_ = {
  Team: { book: 'settings', head: ['Email', 'Name', 'Role', 'Status', 'Session version', 'Added on', 'Last active', 'Notes'] },
  Roles: { book: 'settings', head: ['Role', 'Area', 'See', 'Do', 'Scope'] },
  'Service steps': { book: 'settings', head: ['Service', 'Item ID', 'Match item name', 'Kind', 'No', 'Area', 'Text', 'Owner', 'Due step', 'Blocks launch', 'Client text', 'Active'] },
  Systems: { book: 'settings', head: ['Key', 'Name', 'Menu group', 'Route', 'Status', 'Roles', 'Version', 'Last OK', 'Notes'] },
  'Client access': { book: 'clients', head: ['Client ID', 'Email', 'Name', 'Level', 'Status', 'Session version', 'Added by', 'Added on', 'Last active'] },
  Contacts: { book: 'clients', head: ['Client ID', 'Email', 'Name', 'Phone', 'Role', 'Main approver', 'Status', 'Added on', 'Added by'] },
  Links: { book: 'quotes', head: ['Link hash', 'Kind', 'Quote No', 'Version', 'Expires on', 'Used on', 'Created by', 'Created on', 'Status'] },
  'Payment plan changes': { book: 'payments', head: ['Time', 'Quote No', 'Before', 'After', 'Reason', 'Approved by client on', 'By'] },
  'Credit notes': { book: 'payments', head: ['Credit No', 'Date', 'Quote No', 'Payment ID', 'Amount', 'Reason', 'By'] },
  'Design versions': { book: 'projects', head: ['Quote No', 'Version', 'Link', 'Sent on', 'Status', 'Client comment', 'Decided by', 'Decided on'] },
  'Client requests': { book: 'projects', head: ['Time', 'Quote No', 'Client ID', 'Type', 'Text', 'Status', 'Reply', 'Linked quote'] },
  Pauses: { book: 'projects', head: ['Time', 'Quote No', 'Who', 'Why', 'From', 'To', 'Days'] },
  Messages: { book: 'projects', head: ['Time', 'Quote No', 'Lead ID', 'From', 'Type', 'Text', 'File link', 'Checklist item', 'By'] },
  Events: { book: 'main', head: ['Event ID', 'Time', 'Type', 'Quote No', 'Client ID', 'Actor', 'Summary', 'Data', 'Handled by'] },
  Checklist: { book: 'delivery', head: ['Quote No', 'Business', 'No', 'Area', 'Item', 'Owner', 'Blocks launch', 'Status', 'Asked on', 'Days waiting', 'Notes or link', 'Done on', 'Done by'] },
  Changes: { book: 'delivery', head: ['Date', 'Quote No', 'Business', 'What was asked', 'Asked by', 'Type', 'What happens', 'Extra price (\u20B9)', 'Status', 'Notes'] }
};

function crmInit_() {
  if (CRM_INITED_) return;
  CRM_INITED_ = true;
  if (typeof FILES !== 'undefined' && !FILES.delivery) {
    try {
      const id = PropertiesService.getScriptProperties().getProperty('DELIVERY_SHEET_ID');
      if (id) FILES.delivery = id;
    } catch (e) {}
  }
  if (typeof SCHEMA !== 'undefined') {
    Object.keys(CRM_NEW_TABS_).forEach(function (k) {
      if (!SCHEMA[k]) SCHEMA[k] = CRM_NEW_TABS_[k];
    });
  }
}

function getRev_() {
  try {
    return Number(PropertiesService.getScriptProperties().getProperty('CRM_REV') || '1');
  } catch (e) {
    return 1;
  }
}

function bumpRev_() {
  try {
    const props = PropertiesService.getScriptProperties();
    const next = Number(props.getProperty('CRM_REV') || '1') + 1;
    if (typeof props.setProperty === 'function') props.setProperty('CRM_REV', String(next));
    return next;
  } catch (e) {
    return 1;
  }
}

function crmDateOnly_(d) {
  if (!d) return '';
  const x = d instanceof Date ? d : new Date(d);
  if (isNaN(x.getTime())) return String(d);
  return Utilities.formatDate(x, 'Asia/Kolkata', 'yyyy-MM-dd');
}

function crmNowIso_() {
  return Utilities.formatDate(new Date(), 'Asia/Kolkata', "yyyy-MM-dd'T'HH:mm:ss'+05:30'");
}

function crmErr_(code, msg) {
  return json_({ ok: false, code: code, error: msg, rev: getRev_() });
}

function crmHash_(str) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(str));
  return bytes.map(function (b) {
    const v = b < 0 ? b + 256 : b;
    return (v < 16 ? '0' : '') + v.toString(16);
  }).join('');
}

function crmIsWrite_(action) {
  const reads = [
    'crm.pulse', 'crm.bundle', 'crm.me', 'crm.overview', 'crm.leads.list', 'crm.lead.get',
    'crm.quotes.list', 'crm.quote.get', 'crm.clients.list', 'crm.client.get',
    'crm.payments.list', 'crm.projects.list', 'crm.project.get',
    'crm.expenses.list', 'crm.reports.get', 'crm.monthly.list',
    'crm.settings.get', 'crm.team.list', 'crm.services.list', 'crm.systems.list',
    'client.home', 'link.quote.get'
  ];
  return reads.indexOf(action) < 0;
}

function crmActionArea_(action) {
  if (action.indexOf('crm.lead') === 0) return { area: 'Leads', op: action.match(/list|get/) ? 'See' : 'Do' };
  if (action.indexOf('crm.quote') === 0 || action === 'crm.plan.change') return { area: 'Quotes', op: action.match(/list|get/) ? 'See' : 'Do' };
  if (action.indexOf('crm.clientAccess') === 0) return { area: 'Clients', op: 'Do' };
  if (action.indexOf('crm.client') === 0) return { area: 'Clients', op: action.match(/list|get/) ? 'See' : 'Do' };
  if (action.indexOf('crm.payment') === 0) return { area: 'Payments', op: action.match(/list|get/) ? 'See' : 'Do' };
  if (action.indexOf('crm.project') === 0 || action.indexOf('crm.checklist') === 0 || action.indexOf('crm.change') === 0 || action.indexOf('crm.missing') === 0 || action.indexOf('crm.design') === 0) {
    return { area: 'Projects', op: action.match(/list|get/) ? 'See' : 'Do' };
  }
  if (action.indexOf('crm.expense') === 0 || action.indexOf('crm.reports') === 0 || action.indexOf('crm.monthly') === 0) {
    return { area: 'Expenses', op: action.match(/list|get/) ? 'See' : 'Do' };
  }
  if (action.indexOf('crm.settings') === 0 || action.indexOf('crm.team') === 0 || action.indexOf('crm.services') === 0 || action.indexOf('crm.systems') === 0) {
    return { area: 'Settings', op: action.match(/list|get/) ? 'See' : 'Do' };
  }
  if (action === 'crm.overview') return { area: 'Overview', op: 'See' };
  return { area: '', op: 'See' };
}

function crmDefaultRoles_() {
  return [
    { Role: 'Owner', Area: 'Overview', See: 'Yes', Do: 'Yes', Scope: 'All' },
    { Role: 'Owner', Area: 'Leads', See: 'Yes', Do: 'Yes', Scope: 'All' },
    { Role: 'Owner', Area: 'Quotes', See: 'Yes', Do: 'Yes', Scope: 'All' },
    { Role: 'Owner', Area: 'Clients', See: 'Yes', Do: 'Yes', Scope: 'All' },
    { Role: 'Owner', Area: 'Projects', See: 'Yes', Do: 'Yes', Scope: 'All' },
    { Role: 'Owner', Area: 'Payments', See: 'Yes', Do: 'Yes', Scope: 'All' },
    { Role: 'Owner', Area: 'Expenses', See: 'Yes', Do: 'Yes', Scope: 'All' },
    { Role: 'Owner', Area: 'Settings', See: 'Yes', Do: 'Yes', Scope: 'All' },
    { Role: 'Project lead', Area: 'Overview', See: 'Yes', Do: 'No', Scope: 'Assigned' },
    { Role: 'Project lead', Area: 'Quotes', See: 'Yes', Do: 'No', Scope: 'Assigned' },
    { Role: 'Project lead', Area: 'Clients', See: 'Yes', Do: 'Yes', Scope: 'Assigned' },
    { Role: 'Project lead', Area: 'Projects', See: 'Yes', Do: 'Yes', Scope: 'Assigned' },
    { Role: 'Project lead', Area: 'Payments', See: 'Yes', Do: 'No', Scope: 'Assigned' },
    { Role: 'Sales', Area: 'Overview', See: 'Yes', Do: 'No', Scope: 'Own' },
    { Role: 'Sales', Area: 'Leads', See: 'Yes', Do: 'Yes', Scope: 'Own' },
    { Role: 'Sales', Area: 'Quotes', See: 'Yes', Do: 'Yes', Scope: 'Own' },
    { Role: 'Sales', Area: 'Clients', See: 'Yes', Do: 'No', Scope: 'Own' },
    { Role: 'Sales', Area: 'Projects', See: 'Yes', Do: 'No', Scope: 'Own' },
    { Role: 'Sales', Area: 'Payments', See: 'Yes', Do: 'No', Scope: 'Own' },
    { Role: 'Accounts', Area: 'Overview', See: 'Yes', Do: 'No', Scope: 'All' },
    { Role: 'Accounts', Area: 'Quotes', See: 'Yes', Do: 'No', Scope: 'All' },
    { Role: 'Accounts', Area: 'Clients', See: 'Yes', Do: 'No', Scope: 'All' },
    { Role: 'Accounts', Area: 'Projects', See: 'Yes', Do: 'No', Scope: 'All' },
    { Role: 'Accounts', Area: 'Payments', See: 'Yes', Do: 'Yes', Scope: 'All' },
    { Role: 'Accounts', Area: 'Expenses', See: 'Yes', Do: 'Yes', Scope: 'All' },
    { Role: 'Developer', Area: 'Projects', See: 'Yes', Do: 'Yes', Scope: 'Assigned' },
    { Role: 'Developer', Area: 'Clients', See: 'Yes', Do: 'No', Scope: 'Assigned' }
  ];
}

function crmDefaultSystems_() {
  return [
    { Key: 'overview', Name: 'Overview', 'Menu group': 'Work', Route: '/crm', Status: 'On', Roles: 'Owner,Project lead,Sales,Accounts', Version: '1', 'Last OK': '', Notes: '' },
    { Key: 'leads', Name: 'Leads', 'Menu group': 'Work', Route: '/crm/leads', Status: 'On', Roles: 'Owner,Sales', Version: '1', 'Last OK': '', Notes: '' },
    { Key: 'quotes', Name: 'Quotes', 'Menu group': 'Work', Route: '/crm/quotes', Status: 'On', Roles: 'Owner,Project lead,Sales,Accounts', Version: '1', 'Last OK': '', Notes: '' },
    { Key: 'clients', Name: 'Clients', 'Menu group': 'Work', Route: '/crm/clients', Status: 'On', Roles: 'Owner,Project lead,Sales,Accounts,Developer', Version: '1', 'Last OK': '', Notes: '' },
    { Key: 'projects', Name: 'Projects', 'Menu group': 'Work', Route: '/crm/projects', Status: 'On', Roles: 'Owner,Project lead,Sales,Accounts,Developer', Version: '1', 'Last OK': '', Notes: '' },
    { Key: 'payments', Name: 'Payments', 'Menu group': 'Money', Route: '/crm/payments', Status: 'On', Roles: 'Owner,Project lead,Sales,Accounts', Version: '1', 'Last OK': '', Notes: '' },
    { Key: 'monthly', Name: 'Monthly', 'Menu group': 'Money', Route: '/crm/monthly', Status: 'On', Roles: 'Owner,Accounts', Version: '1', 'Last OK': '', Notes: '' },
    { Key: 'expenses', Name: 'Expenses', 'Menu group': 'Money', Route: '/crm/expenses', Status: 'On', Roles: 'Owner,Accounts', Version: '1', 'Last OK': '', Notes: '' },
    { Key: 'reports', Name: 'Reports', 'Menu group': 'Money', Route: '/crm/reports', Status: 'On', Roles: 'Owner,Accounts', Version: '1', 'Last OK': '', Notes: '' },
    { Key: 'settings', Name: 'Settings', 'Menu group': 'Setup', Route: '/crm/settings', Status: 'On', Roles: 'Owner', Version: '1', 'Last OK': '', Notes: '' }
  ];
}

function crmDefaultServiceSteps_() {
  return [
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "",
    "Kind": "Client input",
    "No": "1",
    "Area": "Client details",
    "Text": "Business details: legal name, GSTIN, registered address",
    "Owner": "Client",
    "Due step": "Content",
    "Blocks launch": "Yes",
    "Client text": "Your legal business name, GSTIN and registered address",
    "Active": "Yes"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "",
    "Kind": "Client input",
    "No": "2",
    "Area": "Client details",
    "Text": "Logo, brand colours and photos",
    "Owner": "Client",
    "Due step": "Content",
    "Blocks launch": "Yes",
    "Client text": "Your logo, brand colours and photos",
    "Active": "Yes"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "",
    "Kind": "Client input",
    "No": "3",
    "Area": "Client details",
    "Text": "Product list: names, prices, stock, weights, photos",
    "Owner": "Client",
    "Due step": "Content",
    "Blocks launch": "Yes",
    "Client text": "Your product list with names, prices, stock, weights and photos",
    "Active": "Yes"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "",
    "Kind": "Task",
    "No": "4",
    "Area": "Client details",
    "Text": "WhatsApp chat and files exported to the client's Drive folder",
    "Owner": "Project lead",
    "Due step": "Content",
    "Blocks launch": "No",
    "Client text": "",
    "Active": "Yes"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "",
    "Kind": "Task",
    "No": "5",
    "Area": "Client details",
    "Text": "Client data sheet and list of missing items",
    "Owner": "Claude",
    "Due step": "Content",
    "Blocks launch": "No",
    "Client text": "",
    "Active": "Yes"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "",
    "Kind": "Client input",
    "No": "6",
    "Area": "Policies",
    "Text": "Policy answers: returns, delivery time, COD, contact details",
    "Owner": "Client",
    "Due step": "Content",
    "Blocks launch": "Yes",
    "Client text": "Your return days, delivery time, COD rules and contact details",
    "Active": "Yes"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "",
    "Kind": "Task",
    "No": "7",
    "Area": "Policies",
    "Text": "Policies drafted: refund, shipping, privacy, terms",
    "Owner": "Claude",
    "Due step": "Design",
    "Blocks launch": "Yes",
    "Client text": "",
    "Active": "Yes"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "",
    "Kind": "Client input",
    "No": "8",
    "Area": "Policies",
    "Text": "Policies approved in writing",
    "Owner": "Client",
    "Due step": "Build",
    "Blocks launch": "Yes",
    "Client text": "Read your store policies and approve them",
    "Active": "Yes"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "",
    "Kind": "Task",
    "No": "9",
    "Area": "Policies",
    "Text": "Policies published and linked in the footer",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Blocks launch": "Yes",
    "Client text": "",
    "Active": "Yes"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "",
    "Kind": "Client input",
    "No": "10",
    "Area": "Payments",
    "Text": "Gateway account created and KYC submitted",
    "Owner": "Client",
    "Due step": "Content",
    "Blocks launch": "Yes",
    "Client text": "Create your payment gateway account and send your papers to them",
    "Active": "Yes"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "",
    "Kind": "Client input",
    "No": "11",
    "Area": "Payments",
    "Text": "KYC approved by the gateway",
    "Owner": "Client",
    "Due step": "Launch",
    "Blocks launch": "Yes",
    "Client text": "Tell us when the payment gateway approves you",
    "Active": "Yes"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "",
    "Kind": "Task",
    "No": "12",
    "Area": "Payments",
    "Text": "Gateway connected and live, test mode off",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Blocks launch": "Yes",
    "Client text": "",
    "Active": "Yes"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "",
    "Kind": "Task",
    "No": "13",
    "Area": "Payments",
    "Text": "COD and prepaid rules set",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Blocks launch": "Yes",
    "Client text": "",
    "Active": "Yes"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "",
    "Kind": "Task",
    "No": "14",
    "Area": "Shipping and tax",
    "Text": "Courier account, pickup address and delivery rates",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Blocks launch": "Yes",
    "Client text": "",
    "Active": "Yes"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "",
    "Kind": "Task",
    "No": "15",
    "Area": "Shipping and tax",
    "Text": "GST and tax settings",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Blocks launch": "Yes",
    "Client text": "",
    "Active": "Yes"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "",
    "Kind": "Client input",
    "No": "16",
    "Area": "Tracking",
    "Text": "Access given to Meta Business and Google Analytics",
    "Owner": "Client",
    "Due step": "Content",
    "Blocks launch": "No",
    "Client text": "Give us access to Meta Business and Google Analytics",
    "Active": "Yes"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "",
    "Kind": "Task",
    "No": "17",
    "Area": "Tracking",
    "Text": "Meta pixel connected",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Blocks launch": "No",
    "Client text": "",
    "Active": "Yes"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "",
    "Kind": "Task",
    "No": "18",
    "Area": "Tracking",
    "Text": "Google Analytics connected",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Blocks launch": "No",
    "Client text": "",
    "Active": "Yes"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "",
    "Kind": "Task",
    "No": "19",
    "Area": "Tracking",
    "Text": "Purchase event checked with a test order",
    "Owner": "Claude",
    "Due step": "Launch",
    "Blocks launch": "No",
    "Client text": "",
    "Active": "Yes"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "",
    "Kind": "Client input",
    "No": "20",
    "Area": "Design and build",
    "Text": "Design approved in writing",
    "Owner": "Client",
    "Due step": "Design",
    "Blocks launch": "Yes",
    "Client text": "Look at your design and approve it",
    "Active": "Yes"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "",
    "Kind": "Task",
    "No": "21",
    "Area": "Design and build",
    "Text": "Store built from the approved design",
    "Owner": "Antigravity",
    "Due step": "Build",
    "Blocks launch": "Yes",
    "Client text": "",
    "Active": "Yes"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "",
    "Kind": "Task",
    "No": "22",
    "Area": "Testing",
    "Text": "Store tested on mobile and desktop",
    "Owner": "Claude",
    "Due step": "Approve",
    "Blocks launch": "Yes",
    "Client text": "",
    "Active": "Yes"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "",
    "Kind": "Task",
    "No": "23",
    "Area": "Testing",
    "Text": "Launch-blocking bugs fixed",
    "Owner": "Antigravity",
    "Due step": "Approve",
    "Blocks launch": "Yes",
    "Client text": "",
    "Active": "Yes"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "",
    "Kind": "Task",
    "No": "24",
    "Area": "Testing",
    "Text": "Real order placed, paid and refunded",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Blocks launch": "Yes",
    "Client text": "",
    "Active": "Yes"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "",
    "Kind": "Task",
    "No": "25",
    "Area": "Launch",
    "Text": "Domain connected",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Blocks launch": "Yes",
    "Client text": "",
    "Active": "Yes"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "",
    "Kind": "Task",
    "No": "26",
    "Area": "Launch",
    "Text": "Final payment received",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Blocks launch": "Yes",
    "Client text": "",
    "Active": "Yes"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "",
    "Kind": "Client input",
    "No": "27",
    "Area": "Launch",
    "Text": "Store ownership and Shopify plan moved to the client",
    "Owner": "Client",
    "Due step": "Handover",
    "Blocks launch": "Yes",
    "Client text": "Accept the store transfer and set up your Shopify plan",
    "Active": "Yes"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "",
    "Kind": "Task",
    "No": "28",
    "Area": "Launch",
    "Text": "Handover guide sent and support end date agreed",
    "Owner": "Claude",
    "Due step": "Handover",
    "Blocks launch": "No",
    "Client text": "",
    "Active": "Yes"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Mega menu",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Client input",
    "No": "A1a",
    "Text": "Mega menu: client details",
    "Owner": "Client",
    "Due step": "Content",
    "Client text": "For Mega menu: category list and images"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Mega menu",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Check",
    "No": "A1b",
    "Text": "Mega menu: Every category and image opens the right collection on mobile and desktop",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Client text": ""
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Filters & search",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Client input",
    "No": "A2a",
    "Text": "Filters & search: client details",
    "Owner": "Client",
    "Due step": "Content",
    "Client text": "For Filters & search: filter values for each product"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Filters & search",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Check",
    "No": "A2b",
    "Text": "Filters & search: Each filter returns the right products and search finds a product by name",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Client text": ""
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Product reviews (Judge.me)",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Client input",
    "No": "A3a",
    "Text": "Product reviews (Judge.me): client details",
    "Owner": "Client",
    "Due step": "Content",
    "Client text": "For Product reviews (Judge.me): real past reviews, app fee"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Product reviews (Judge.me)",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Check",
    "No": "A3b",
    "Text": "Product reviews (Judge.me): A test review can be submitted and shows on the product",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Client text": ""
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Related products",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Check",
    "No": "A4b",
    "Text": "Related products: Related products appear and open correctly",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Client text": ""
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Recently viewed products",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Check",
    "No": "A5b",
    "Text": "Recently viewed products: The last products opened appear",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Client text": ""
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Quick view / quick add",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Check",
    "No": "A6b",
    "Text": "Quick view / quick add: A product can be added to the cart from a collection",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Client text": ""
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Sticky add-to-cart bar",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Check",
    "No": "A7b",
    "Text": "Sticky add-to-cart bar: The bar stays visible and adds the chosen option",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Client text": ""
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Product badges",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Client input",
    "No": "A8a",
    "Text": "Product badges: client details",
    "Owner": "Client",
    "Due step": "Content",
    "Client text": "For Product badges: rules for each badge"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Product badges",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Check",
    "No": "A8b",
    "Text": "Product badges: Badges show only on the products that qualify",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Client text": ""
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Size chart / product info tabs",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Client input",
    "No": "A9a",
    "Text": "Size chart / product info tabs: client details",
    "Owner": "Client",
    "Due step": "Content",
    "Client text": "For Size chart / product info tabs: charts, care or ingredient details"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Size chart / product info tabs",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Check",
    "No": "A9b",
    "Text": "Size chart / product info tabs: The right chart or details show for each product type",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Client text": ""
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Countdown timers",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Client input",
    "No": "A10a",
    "Text": "Countdown timers: client details",
    "Owner": "Client",
    "Due step": "Content",
    "Client text": "For Countdown timers: offer end date"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Countdown timers",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Check",
    "No": "A10b",
    "Text": "Countdown timers: The timer shows a real end date and disappears after it",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Client text": ""
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Product personalisation",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Client input",
    "No": "A11a",
    "Text": "Product personalisation: client details",
    "Owner": "Client",
    "Due step": "Content",
    "Client text": "For Product personalisation: rules, character limit, fonts"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Product personalisation",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Check",
    "No": "A11b",
    "Text": "Product personalisation: The customer's text shows in the cart and in the order",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Client text": ""
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Pincode / delivery date checker",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Client input",
    "No": "A12a",
    "Text": "Pincode / delivery date checker: client details",
    "Owner": "Client",
    "Due step": "Content",
    "Client text": "For Pincode / delivery date checker: delivery days by area"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Pincode / delivery date checker",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Check",
    "No": "A12b",
    "Text": "Pincode / delivery date checker: Test pincodes show the right delivery estimate",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Client text": ""
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Wishlist",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Check",
    "No": "A13b",
    "Text": "Wishlist: Products can be saved and removed",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Client text": ""
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Cart drawer with upsells",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Client input",
    "No": "A14a",
    "Text": "Cart drawer with upsells: client details",
    "Owner": "Client",
    "Due step": "Content",
    "Client text": "For Cart drawer with upsells: products to suggest"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Cart drawer with upsells",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Check",
    "No": "A14b",
    "Text": "Cart drawer with upsells: The drawer opens, suggested products can be added and checkout works",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Client text": ""
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Free-shipping progress bar",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Client input",
    "No": "A15a",
    "Text": "Free-shipping progress bar: client details",
    "Owner": "Client",
    "Due step": "Content",
    "Client text": "For Free-shipping progress bar: free delivery limit"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Free-shipping progress bar",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Check",
    "No": "A15b",
    "Text": "Free-shipping progress bar: The amount matches the real shipping rule",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Client text": ""
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Product bundles",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Client input",
    "No": "A16a",
    "Text": "Product bundles: client details",
    "Owner": "Client",
    "Due step": "Content",
    "Client text": "For Product bundles: bundle contents and prices"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Product bundles",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Check",
    "No": "A16b",
    "Text": "Product bundles: Bundle price and stock are right in a test order",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Client text": ""
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Trust badges",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Client input",
    "No": "A17a",
    "Text": "Trust badges: client details",
    "Owner": "Client",
    "Due step": "Content",
    "Client text": "For Trust badges: confirmed claims"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Trust badges",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Check",
    "No": "A17b",
    "Text": "Trust badges: Badges make only claims the client has confirmed",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Client text": ""
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Newsletter popup",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Client input",
    "No": "A18a",
    "Text": "Newsletter popup: client details",
    "Owner": "Client",
    "Due step": "Content",
    "Client text": "For Newsletter popup: offer and code"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Newsletter popup",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Check",
    "No": "A18b",
    "Text": "Newsletter popup: A test sign-up is saved and the code works",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Client text": ""
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Subscriptions",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Client input",
    "No": "A19a",
    "Text": "Subscriptions: client details",
    "Owner": "Client",
    "Due step": "Content",
    "Client text": "For Subscriptions: plans, discount, app fee"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Subscriptions",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Check",
    "No": "A19b",
    "Text": "Subscriptions: A test subscription can be placed and cancelled",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Client text": ""
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "1-click checkout (GoKwik / Shopflo)",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Client input",
    "No": "A20a",
    "Text": "1-click checkout (GoKwik / Shopflo): client details",
    "Owner": "Client",
    "Due step": "Content",
    "Client text": "For 1-click checkout (GoKwik / Shopflo): provider account and approval"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "1-click checkout (GoKwik / Shopflo)",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Check",
    "No": "A20b",
    "Text": "1-click checkout (GoKwik / Shopflo): A real order completes through the provider",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Client text": ""
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Shiprocket shipping",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Client input",
    "No": "A21a",
    "Text": "Shiprocket shipping: client details",
    "Owner": "Client",
    "Due step": "Content",
    "Client text": "For Shiprocket shipping: Shiprocket account and pickup address"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Shiprocket shipping",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Check",
    "No": "A21b",
    "Text": "Shiprocket shipping: A test order reaches Shiprocket and a label can be made",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Client text": ""
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Order tracking page",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Client input",
    "No": "A22a",
    "Text": "Order tracking page: client details",
    "Owner": "Client",
    "Due step": "Content",
    "Client text": "For Order tracking page: courier account"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Order tracking page",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Check",
    "No": "A22b",
    "Text": "Order tracking page: A real order number shows its status",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Client text": ""
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Multi-currency",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Client input",
    "No": "A23a",
    "Text": "Multi-currency: client details",
    "Owner": "Client",
    "Due step": "Content",
    "Client text": "For Multi-currency: countries and pricing rules"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Multi-currency",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Check",
    "No": "A23b",
    "Text": "Multi-currency: Prices show correctly for each agreed country",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Client text": ""
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Multi-language",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Client input",
    "No": "A24a",
    "Text": "Multi-language: client details",
    "Owner": "Client",
    "Due step": "Content",
    "Client text": "For Multi-language: approved translations"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Multi-language",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Check",
    "No": "A24b",
    "Text": "Multi-language: Main pages show in each agreed language",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Client text": ""
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "WhatsApp chat button",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Client input",
    "No": "A25a",
    "Text": "WhatsApp chat button: client details",
    "Owner": "Client",
    "Due step": "Content",
    "Client text": "For WhatsApp chat button: WhatsApp number"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "WhatsApp chat button",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Check",
    "No": "A25b",
    "Text": "WhatsApp chat button: The button opens a chat with the client's number",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Client text": ""
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "WhatsApp Business App",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Client input",
    "No": "A26a",
    "Text": "WhatsApp Business App: client details",
    "Owner": "Client",
    "Due step": "Content",
    "Client text": "For WhatsApp Business App: business number, hours"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "WhatsApp Business App",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Check",
    "No": "A26b",
    "Text": "WhatsApp Business App: The profile, hours and quick replies are set",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Client text": ""
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Abandoned cart recovery (email)",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Client input",
    "No": "A27a",
    "Text": "Abandoned cart recovery (email): client details",
    "Owner": "Client",
    "Due step": "Content",
    "Client text": "For Abandoned cart recovery (email): approved email text"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Abandoned cart recovery (email)",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Check",
    "No": "A27b",
    "Text": "Abandoned cart recovery (email): A test cart left unpaid receives the email",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Client text": ""
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Tracking: Meta Pixel + CAPI, GA4, Google Ads",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Client input",
    "No": "A28a",
    "Text": "Tracking: Meta Pixel + CAPI, GA4, Google Ads: client details",
    "Owner": "Client",
    "Due step": "Content",
    "Client text": "For Tracking: Meta Pixel + CAPI, GA4, Google Ads: access to Meta Business, Analytics and Google Ads"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Tracking: Meta Pixel + CAPI, GA4, Google Ads",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Check",
    "No": "A28b",
    "Text": "Tracking: Meta Pixel + CAPI, GA4, Google Ads: One test purchase appears once in each account",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Client text": ""
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Sales channel",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Client input",
    "No": "A29a",
    "Text": "Sales channel: client details",
    "Owner": "Client",
    "Due step": "Content",
    "Client text": "For Sales channel: channel account access"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Sales channel",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Check",
    "No": "A29b",
    "Text": "Sales channel: Products are approved in each channel bought",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Client text": ""
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Make automations",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Client input",
    "No": "A30a",
    "Text": "Make automations: client details",
    "Owner": "Client",
    "Due step": "Content",
    "Client text": "For Make automations: list of automations, app accounts"
  },
  {
    "Service": "Shopify store",
    "Item ID": "",
    "Match item name": "Make automations",
    "Area": "Add-ons",
    "Blocks launch": "Yes",
    "Active": "Yes",
    "Kind": "Check",
    "No": "A30b",
    "Text": "Make automations: Each agreed automation runs from start to end with test data",
    "Owner": "Project lead",
    "Due step": "Launch",
    "Client text": ""
  }
];
}

function crmLookupMember_(email) {
  crmInit_();
  let rows = [];
  try { rows = table_('Team').rows; } catch (e) { return null; }
  const m = rows.find(function (r) { return same_(r.Email, email); });
  if (!m || !same_(m.Status, 'Active')) return null;
  return { email: m.Email, name: m.Name, role: m.Role, sessionVersion: Number(m['Session version'] || 1) };
}

function crmRoleRule_(role, area) {
  let rows = [];
  try { rows = table_('Roles').rows; } catch (e) {}
  if (!rows.length) rows = crmDefaultRoles_();
  return rows.find(function (r) { return same_(r.Role, role) && same_(r.Area, area); }) || null;
}

function crmCan_(role, action) {
  if (action === 'crm.pulse' || action === 'crm.me' || action === 'crm.bundle') return { allowed: true, scope: 'All' };
  if (same_(role, 'Owner')) return { allowed: true, scope: 'All' };
  const info = crmActionArea_(action);
  if (!info.area) return { allowed: false, scope: 'None' };
  if (action === 'crm.quote.approveDiscount' || action === 'crm.project.override' || action === 'crm.project.cancel' || action === 'crm.project.refund' || action === 'crm.client.setup' || action === 'crm.plan.change') {
    if (action === 'crm.plan.change' && same_(role, 'Accounts')) return { allowed: true, scope: 'All' };
    return { allowed: false, scope: 'None' };
  }
  if (same_(role, 'Developer') && ['crm.projects.list', 'crm.project.get', 'crm.checklist.set', 'crm.clients.list', 'crm.client.get'].indexOf(action) < 0) {
    return { allowed: false, scope: 'None' };
  }
  const rule = crmRoleRule_(role, info.area);
  if (!rule) return { allowed: false, scope: 'None' };
  const ok = info.op === 'See' ? yes_(rule.See) : yes_(rule.Do);
  return { allowed: ok, scope: rule.Scope || 'None' };
}

function crmOwnedQuoteNos_(member, scope) {
  if (scope === 'All') return null;
  const quotes = table_('Quotes').rows;
  const projects = table_('Projects').rows;
  const matchPerson = function (val) {
    if (!val) return false;
    const s = String(val).toLowerCase();
    return s.indexOf(member.email.toLowerCase()) >= 0 || (member.name && s.indexOf(member.name.toLowerCase()) >= 0);
  };
  if (scope === 'Own') {
    return quotes.filter(function (q) { return matchPerson(q['Created by']); }).map(function (q) { return root_(q['Quote No']); });
  }
  if (scope === 'Assigned') {
    return projects.filter(function (p) { return matchPerson(p.Owner) || matchPerson(p['Backup owner']); }).map(function (p) { return root_(p['Quote No']); });
  }
  return [];
}

function crmAssertScope_(member, scope, kind, row) {
  if (same_(member.role, 'Owner') || scope === 'All') return;
  if (scope === 'None') throw { code: 'FORBIDDEN', message: 'Your role cannot change this' };
  const matchPerson = function (val) {
    if (!val) return false;
    const s = String(val).toLowerCase();
    return s.indexOf(member.email.toLowerCase()) >= 0 || (member.name && s.indexOf(member.name.toLowerCase()) >= 0);
  };
  if (kind === 'lead') {
    if (row.Owner && !matchPerson(row.Owner)) throw { code: 'FORBIDDEN', message: 'This lead belongs to another person' };
    return;
  }
  if (kind === 'quote') {
    if (!matchPerson(row['Created by'])) throw { code: 'FORBIDDEN', message: 'This quote belongs to another person' };
    return;
  }
  if (kind === 'project') {
    if (!matchPerson(row.Owner) && !matchPerson(row['Backup owner'])) {
      throw { code: 'FORBIDDEN', message: 'This project is not assigned to you' };
    }
    return;
  }
  if (kind === 'client') {
    const owned = crmOwnedQuoteNos_(member, scope) || [];
    const cProjs = String(row.Projects || '').split(',').map(function (x) { return root_(x.trim()); }).filter(Boolean);
    if (!cProjs.some(function (p) { return owned.indexOf(p) >= 0; })) {
      throw { code: 'FORBIDDEN', message: 'This client is not in your scope' };
    }
  }
}

function crmNextClientId_() {
  crmInit_();
  let maxNo = num_('Next Client counter', 0);
  table_('Clients').rows.forEach(function (c) {
    const m = String(c['Client ID'] || '').match(/^C(\d+)$/i);
    if (m) {
      const val = Number(m[1]);
      if (val > maxNo) maxNo = val;
    }
  });
  const next = maxNo + 1;
  setRule_('Next Client counter', next);
  return 'C' + String(next).padStart(4, '0');
}

function crmClearTests_(testClientIds, testLeadIds) {
  crmInit_();
  const cSet = {};
  (testClientIds || []).forEach(function (id) { if (id) cSet[String(id)] = true; });
  const lSet = {};
  (testLeadIds || []).forEach(function (id) { if (id) lSet[String(id)] = true; });
  const hasCid = function (r) { return Boolean(r['Client ID'] && cSet[String(r['Client ID'])]); };
  const hasLid = function (r) { return Boolean(r['Lead ID'] && lSet[String(r['Lead ID'])]); };
  const tabs = [
    ['Checklist', function (r) { return isTest_(r['Quote No']); }],
    ['Changes', function (r) { return isTest_(r['Quote No']); }],
    ['Client access', hasCid],
    ['Contacts', hasCid],
    ['Links', function (r) { return isTest_(r['Quote No']); }],
    ['Design versions', function (r) { return isTest_(r['Quote No']); }],
    ['Client requests', function (r) { return isTest_(r['Quote No']) || hasCid(r); }],
    ['Pauses', function (r) { return isTest_(r['Quote No']); }],
    ['Messages', function (r) { return isTest_(r['Quote No']) || hasLid(r); }],
    ['Credit notes', function (r) { return isTest_(r['Quote No']); }],
    ['Payment plan changes', function (r) { return isTest_(r['Quote No']); }],
    ['Events', function (r) { return isTest_(r['Quote No']) || hasCid(r); }]
  ];
  let n = 0;
  tabs.forEach(function (pair) {
    try {
      const t = table_(pair[0]);
      t.rows.filter(pair[1]).map(function (r) { return r._row; }).sort(function (a, b) { return b - a; }).forEach(function (rn) {
        t.sh.deleteRow(rn);
        n++;
      });
    } catch (e) {}
  });
  return n;
}

function crmNormStr_(v) {
  return String(v == null ? '' : v).trim().replace(/\s+/g, ' ').toLowerCase();
}

function crmOpenLaunchSteps_(no) {
  const rootNo = root_(no);
  const steps = crmSafeTable_('Service steps');
  return crmSafeTable_('Checklist')
    .filter(function (c) {
      if (!same_(c['Quote No'], rootNo)) return false;
      if (!yes_(c['Blocks launch'])) return false;
      if (crmStepFinished_(c.Status)) return false;
      const def = steps.find(function (s) { return String(s.No) === String(c.No) && crmNormStr_(s.Text) === crmNormStr_(c.Item); });
      if (def && (same_(def['Due step'], 'Handover') || same_(def['Due step'], 'Support'))) return false;
      return true;
    })
    .map(function (c) { return String(c.Item || ('#' + c.No)); });
}

// ---------- checklist words. The sheet says "Not needed" and "Waiting"; older CRM rows say "N/A" and "Pending".
function crmStepStatus_(v) {
  const map = { 'done': 'Done', 'not needed': 'Not needed', 'n/a': 'Not needed', 'sent by client': 'Sent by client', 'waiting': 'Waiting', 'not started': 'Not started', 'pending': 'Not started', 'not checked': 'Not checked' };
  return map[crmNormStr_(v)] || 'Not checked';
}
function crmStepFinished_(v) {
  const s = crmStepStatus_(v);
  return s === 'Done' || s === 'Not needed';
}
/** Days waiting is worked out here. In the sheet it is a formula and can be empty. */
function crmStepOut_(c) {
  const st = crmStepStatus_(c.Status), asked = c['Asked on'] ? day_(c['Asked on']) : null;
  const days = st === 'Waiting' && asked && !isNaN(asked.getTime()) ? Math.max(0, Math.round((today_() - asked) / 864e5)) : 0;
  return Object.assign({}, c, { Status: st, 'Asked on': crmDateOnly_(c['Asked on']), 'Days waiting': days });
}

function crmTickStep_(no, stepNo) {
  const rootNo = root_(no);
  crmSafeTable_('Checklist').filter(function (c) {
    return same_(c['Quote No'], rootNo) && String(c.No) === String(stepNo) && !crmStepFinished_(c.Status);
  }).forEach(function (c) {
    update_('Checklist', c._row, { Status: 'Done', 'Done on': crmDateOnly_(new Date()), 'Done by': CRM_ACTOR_ || 'System' });
  });
}

function crmSeedChecklistForQuote_(no) {
  crmInit_();
  const q = quote_(no);
  const rootNo = root_(no);
  const items = items_(no);
  const steps = crmSafeTable_('Service steps').filter(function (s) { return !same_(s.Active, 'No'); });
  const existing = crmSafeTable_('Checklist').filter(function (c) { return same_(c['Quote No'], rootNo); });
  const existingItems = {};
  existing.forEach(function (c) {
    existingItems[crmNormStr_(c.Item)] = true;
  });
  const seenKeys = {};
  const toAdd = [];
  steps.forEach(function (s) {
    const stepId = crmNormStr_(s['Item ID']);
    const matchName = crmNormStr_(s['Match item name']);
    const matchesItem = items.some(function (it) {
      if (!same_(s.Service, it.Service)) return false;
      if (stepId) return crmNormStr_(it['Item ID']) === stepId;
      if (matchName) return crmNormStr_(it.Item) === matchName;
      return true;
    });
    if (!matchesItem) return;
    const stepKey = crmNormStr_(s.Service) + '::' + String(s.No);
    const itemText = String(s.Text || s['Client text'] || '');
    if (seenKeys[stepKey] || existingItems[crmNormStr_(itemText)]) return;
    seenKeys[stepKey] = true;
    existingItems[crmNormStr_(itemText)] = true;
    toAdd.push({
      'Quote No': rootNo,
      Business: q.Business || '',
      No: s.No,
      Area: s.Area || 'Content',
      Item: itemText,
      Owner: s.Owner || 'Client',
      'Blocks launch': s['Blocks launch'] || 'Yes',
      Status: same_(s.Owner || 'Client', 'Client') ? 'Waiting' : 'Not started',
      'Asked on': same_(s.Owner || 'Client', 'Client') ? crmDateOnly_(new Date()) : '',
      'Days waiting': '',
      'Notes or link': '',
      'Done on': '',
      'Done by': ''
    });
  });
  if (toAdd.length) appendMany_('Checklist', toAdd);
}

function crmOnProjectOpen_(no) {
  crmInit_();
  const q = quote_(no);
  const c = client_(no);
  const p = project_(no);
  if (p && !p['Backup owner']) {
    const backup = rules_()['Backup email'] || 'Owner';
    update_('Projects', p._row, { 'Backup owner': backup });
  }
  crmSeedChecklistForQuote_(no);
  crmSetupPeople_(c, q);
}

/** Adds the person on the quote as main approver, with access. Sends nothing. Safe to run twice. */
function crmSetupPeople_(c, q) {
  if (c && q.Email) {
    const cid = c['Client ID'];
    const email = String(q.Email).trim().toLowerCase();
    const contacts = crmSafeTable_('Contacts');
    if (!contacts.some(function (ct) { return same_(ct['Client ID'], cid) && same_(ct.Email, email); })) {
      append_('Contacts', {
        'Client ID': cid,
        Email: email,
        Name: q['Client name'] || c['Client name'] || '',
        Phone: q.WhatsApp || c.WhatsApp || '',
        Role: 'Main approver',
        'Main approver': 'Yes',
        Status: 'Active',
        'Added on': crmDateOnly_(new Date()),
        'Added by': 'System'
      });
    }
    const access = crmSafeTable_('Client access');
    if (!access.some(function (a) { return same_(a['Client ID'], cid) && same_(a.Email, email); })) {
      append_('Client access', {
        'Client ID': cid,
        Email: email,
        Name: q['Client name'] || c['Client name'] || '',
        Level: 'Approver',
        Status: 'Active',
        'Session version': 1,
        'Added by': 'System',
        'Added on': crmDateOnly_(new Date()),
        'Last active': ''
      });
    }
  }
}

function crmLogPause_(no, who, why) {
  crmInit_();
  append_('Pauses', {
    Time: crmNowIso_(),
    'Quote No': no,
    Who: who || 'Client',
    Why: why || 'Waiting on client',
    From: crmDateOnly_(new Date()),
    To: '',
    Days: 0
  });
}

function crmClosePause_(no, days) {
  crmInit_();
  const rows = crmSafeTable_('Pauses').filter(function (r) { return same_(r['Quote No'], no) && !r.To; });
  const last = rows[rows.length - 1];
  if (last) {
    update_('Pauses', last._row, { To: crmDateOnly_(new Date()), Days: Number(days || 0) });
  }
}

function crmHasExtraDesignQuote_(no) {
  const rootNo = root_(no);
  const p = project_(rootNo);
  if (p && Number(p['Revision limit'] || 2) > Number(p['Revisions used'] || 0)) return true;
  return table_('Quotes').rows.some(function (q) {
    return same_(q['Parent No'], rootNo) && isAgreed_(q) && (q.Type === 'Extra' || q.Type === 'Upgrade');
  });
}

function crmLogEvent_(type, quoteNo, clientId, summary, dataObj) {
  try {
    append_('Events', {
      'Event ID': 'EV-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      Time: crmNowIso_(),
      Type: type,
      'Quote No': quoteNo || '',
      'Client ID': clientId || '',
      Actor: CRM_ACTOR_ || user_(),
      Summary: summary || '',
      Data: dataObj ? JSON.stringify(dataObj) : '',
      'Handled by': ''
    });
  } catch (e) {}
}

function crmCheckExpect_(row, expect) {
  if (!expect || typeof expect !== 'object') return true;
  return Object.keys(expect).every(function (k) {
    return String(row[k] == null ? '' : row[k]).trim() === String(expect[k] == null ? '' : expect[k]).trim();
  });
}

function crmTestGuardLead_(leadId) {
  if (mode_() === 'Test' && !/^TL/.test(String(leadId || ''))) {
    throw { code: 'TEST_ONLY', message: 'Test mode works only on TL test leads' };
  }
}

function crmTestGuardQuote_(no) {
  if (mode_() === 'Test' && !isTest_(no)) {
    throw { code: 'TEST_ONLY', message: 'Test mode works only on TEST projects' };
  }
}

function crmSafeTable_(tab) {
  try { return table_(tab).rows; } catch (e) { return []; }
}

function crmPost_(b) {
  crmInit_();
  RULES_ = null;
  const action = String(b.action || '');
  const isWrite = crmIsWrite_(action);
  const actor = b.actor || {};

  if (action === 'crm.pulse') {
    return json_({
      ok: true,
      rev: getRev_(),
      at: crmNowIso_(),
      mode: mode_(),
      copiedAt: mode_() === 'Copy' ? crmNowIso_() : null,
      data: { rev: getRev_(), mode: mode_() }
    });
  }

  if (isWrite && mode_() === 'Copy' && action.indexOf('client.code.') !== 0) {
    return crmErr_('COPY_MODE', 'Workspace is in Copy mode');
  }

  let lock = null;
  if (isWrite) {
    lock = LockService.getScriptLock();
    lock.waitLock(45000);
  }

  try {
    const cache = CacheService.getScriptCache();
    const reqKey = isWrite && b.requestId ? 'crm_req_' + b.requestId : '';
    if (reqKey) {
      const prev = cache.get(reqKey);
      if (prev) return ContentService.createTextOutput(prev).setMimeType(ContentService.MimeType.JSON);
    }

    let resultObj = null;
    if (action.indexOf('crm.') === 0) {
      const member = crmLookupMember_(actor.email || '');
      if (!member) return crmErr_('UNAUTHORISED', 'Ask the owner for access');
      CRM_ACTOR_ = member.email;
      const perm = crmCan_(member.role, action);
      if (!perm.allowed) return crmErr_('FORBIDDEN', 'Your role cannot do this');
      resultObj = crmHandleTeam_(action, b, member, perm.scope);
    } else if (action.indexOf('client.') === 0) {
      CRM_ACTOR_ = actor.email || 'client';
      resultObj = crmHandleClient_(action, b, actor);
    } else if (action.indexOf('link.') === 0) {
      CRM_ACTOR_ = actor.email || 'link';
      resultObj = crmHandleLink_(action, b);
    } else {
      return crmErr_('BAD_INPUT', 'Unknown action');
    }

    const resText = JSON.stringify({
      ok: true,
      rev: getRev_(),
      at: crmNowIso_(),
      mode: mode_(),
      copiedAt: mode_() === 'Copy' ? crmNowIso_() : null,
      data: resultObj || {}
    });
    if (reqKey) cache.put(reqKey, resText, 21600);
    return ContentService.createTextOutput(resText).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    if (err && err.code) return crmErr_(err.code, err.message || 'Action failed');
    log_('CRM error', action, err && err.stack ? err.stack : String(err));
    return crmErr_('INTERNAL', String(err && err.message ? err.message : err));
  } finally {
    CRM_ACTOR_ = '';
    if (lock) lock.releaseLock();
  }
}

/** A lead typed in by the team. Same record as a website enquiry, but the client gets no "we received your enquiry" email. */
function crmAddLead_(data) {
  const name = String(data.name || '').trim(), business = String(data.business || '').trim();
  if (!name && !business) throw { code: 'BAD_INPUT', message: 'Add a name or a business' };
  const email = String(data.email || '').trim(), phone = data.whatsapp || data.phone || '';
  const same = findLead_(email, phone);
  const open = same.find(function (l) { return ['Won', 'Lost'].indexOf(l.Status) < 0 && !l['Quote No']; });
  if (mode_() === 'Test' && open && !/^TL/.test(String(open['Lead ID']))) {
    throw { code: 'TEST_ONLY', message: 'This email or phone belongs to a real lead. Use pretend details in Test mode.' };
  }
  const input = { name: name || business, business: business, whatsapp: phone, services: data.services || data.needs || '', note: data.notes || data.note || '', source: data.source || 'Manual', website: data.website || '', budget: data.budget || '' };
  if (open) return saveLead_(Object.assign(input, { email: email })); // adds to the lead that is already open, sends nothing
  const id = saveLead_(input);
  const row = table_('Leads').rows.find(function (r) { return r['Lead ID'] === id; });
  if (row) update_('Leads', row._row, { Email: email, 'Possible duplicate of': same.length ? same[0]['Lead ID'] : '' });
  return id;
}

// ---------- everything for the CRM in one trip
const CRM_BUNDLE_PARTS_ = ['crm.me', 'crm.overview', 'crm.leads.list', 'crm.quotes.list', 'crm.clients.list', 'crm.projects.list', 'crm.payments.list', 'crm.expenses.list'];

/** While fn runs, each tab is read from Google once. Every caller gets its own copy of the rows. For reading only. */
function crmReadOnce_(fn) {
  const readTab = table_, seen = {};
  table_ = function (tab) {
    const t = seen[tab] || (seen[tab] = readTab(tab));
    return { sh: t.sh, head: t.head.slice(), rows: t.rows.map(function (r) { return Object.assign({}, r); }) };
  };
  try { return fn(); } finally { table_ = readTab; }
}

/** Each part follows the same access rules as when it is asked for alone. One failing part does not stop the others. */
function crmBundle_(member) {
  const started = Date.now(), parts = {};
  CRM_BUNDLE_PARTS_.forEach(function (action) {
    const perm = crmCan_(member.role, action);
    if (!perm.allowed) { parts[action] = { ok: false, error: 'Your role cannot do this' }; return; }
    try {
      parts[action] = { ok: true, data: crmHandleTeam_(action, { action: action, data: {} }, member, perm.scope) || {} };
    } catch (e) {
      parts[action] = { ok: false, error: String(e && e.message ? e.message : e) };
    }
  });
  return { parts: parts, ms: Date.now() - started };
}

function crmHandleTeam_(action, b, member, scope) {
  const data = b.data || {};
  if (action === 'crm.bundle') return crmReadOnce_(function () { return crmBundle_(member); });
  if (action === 'crm.pulse') return { rev: getRev_(), mode: mode_() };

  if (action === 'crm.me') {
    let sysRows = crmSafeTable_('Systems');
    if (!sysRows.length) sysRows = crmDefaultSystems_();
    const systems = sysRows.filter(function (s) {
      if (same_(s.Status, 'Off')) return false;
      const roles = String(s.Roles || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean);
      return same_(member.role, 'Owner') || !roles.length || roles.some(function (r) { return same_(r, member.role); });
    }).map(function (s) {
      return {
        key: String(s.Key || ''),
        name: String(s.Name || ''),
        menuGroup: String(s['Menu group'] || 'Work'),
        route: String(s.Route || '/crm'),
        status: String(s.Status || 'On') === 'Test' ? 'Test' : 'On',
        roles: String(s.Roles || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean)
      };
    });
    return {
      email: member.email,
      name: member.name,
      role: member.role,
      status: 'Active',
      sessionVersion: member.sessionVersion,
      systems: systems
    };
  }

  if (action === 'crm.overview') {
    const owned = crmOwnedQuoteNos_(member, scope);
    const leads = table_('Leads').rows.filter(function (r) { return mode_() !== 'Test' || /^TL/.test(r['Lead ID']); });
    const projects = table_('Projects').rows.filter(function (p) { return (mode_() !== 'Test' || isTest_(p['Quote No'])) && (!owned || owned.indexOf(root_(p['Quote No'])) >= 0); });
    const payments = table_('Payments').rows.filter(function (p) { return (mode_() !== 'Test' || isTest_(p['Quote No'])) && (!owned || owned.indexOf(root_(p['Quote No'])) >= 0); });
    const requests = crmSafeTable_('Client requests').filter(function (r) { return same_(r.Status, 'Open') && (!owned || owned.indexOf(root_(r['Quote No'])) >= 0); });

    const todos = [];
    const today = today_();
    const tStr = crmDateOnly_(new Date());

    const closedSet = {};
    projects.filter(function (p) { return p.Stage === 'Closed'; }).forEach(function (p) { closedSet[root_(p['Quote No'])] = true; });

    payments.filter(function (p) {
      return yes_(p.Agreed) && p.Status !== 'Cancelled' && !closedSet[root_(p['Quote No'])] && Number(p.Amount || 0) - Number(p.Received || 0) > 0;
    }).forEach(function (p) {
      const bal = Number(p.Amount || 0) - Number(p.Received || 0);
      const due = p['Due date'] ? day_(p['Due date']) : null;
      const isOverdue = p.Status === 'Overdue' || (due && due < today);
      if (isOverdue || p.Status === 'Due now' || p.Status === 'Part received') {
        todos.push({
          id: 'pay-' + p['Payment ID'],
          title: (isOverdue ? 'Payment overdue: ' : 'Payment due: ') + (p.Business || p['Quote No']),
          subtitle: p.Payment + (same_(member.role, 'Project lead') ? '' : ' — ' + rs_(bal)),
          href: '/crm/payments',
          urgency: isOverdue ? 'high' : 'normal'
        });
      }
    });

    requests.forEach(function (r) {
      const isClaim = same_(r.Type, 'Payment claim');
      todos.push({
        id: 'req-' + r['Quote No'] + '-' + r.Time + '-' + r.Text,
        title: (isClaim ? 'Client says paid: ' : 'Client request: ') + (r['Quote No'] || r['Client ID']),
        subtitle: String(r.Text || ''),
        href: isClaim ? '/crm/payments' : ('/crm/projects/' + (r['Quote No'] || '')),
        urgency: 'high'
      });
    });

    const silentDays = num_('Silent client alert (days)', 10);
    projects.filter(function (p) { return p.Stage !== 'Closed' && p.Stage !== 'Support'; }).forEach(function (p) {
      const waitDays = p['Stage since'] ? workBetween_(p['Stage since'], today) : 0;
      const pauseDays = p['Paused since'] ? workBetween_(p['Paused since'], today) : 0;
      const isSilent = p.Stage === 'Content' && !yes_(p['Content complete']) && waitDays >= silentDays;
      const pauseCheck = waitDays >= 15 || pauseDays >= 15;
      if (pauseCheck && !isSilent) {
        todos.push({
          id: 'pause15-' + p['Quote No'],
          title: 'Pause check: ' + p.Business,
          subtitle: 'Paused or silent 15+ working days — ' + (p.Owner || member.name),
          href: '/crm/projects/' + p['Quote No'],
          urgency: 'high'
        });
      }
      if (isSilent) {
        todos.push({
          id: 'silent-' + p['Quote No'],
          title: 'Silent client: ' + p.Business,
          subtitle: 'No content for ' + waitDays + ' working days. ' + (pauseCheck ? 'Check the pause message' : 'Call the client') + ' — ' + (p.Owner || member.name),
          href: '/crm/projects/' + p['Quote No'],
          urgency: 'high'
        });
      } else if (!pauseCheck && same_(p['Waiting on'], 'Us')) {
        todos.push({
          id: 'proj-' + p['Quote No'],
          title: p.Business + ': ' + (p['Next step'] || p.Stage),
          subtitle: p['Quote No'] + ' · ' + p.Stage + ' · ' + (p.Owner || member.name),
          href: '/crm/projects/' + p['Quote No'],
          urgency: 'normal'
        });
      }
    });

    if (same_(member.role, 'Owner') || same_(member.role, 'Sales')) {
      leads.filter(function (l) {
        if (['Won', 'Lost', 'Junk', 'Replaced'].indexOf(l.Status) >= 0) return false;
        if (scope === 'Own' && l.Owner && !same_(l.Owner, member.email) && !same_(l.Owner, member.name)) return false;
        return l['Next follow-up'] && crmDateOnly_(l['Next follow-up']) <= tStr;
      }).forEach(function (l) {
        todos.push({
          id: 'lead-' + l['Lead ID'],
          title: 'Follow up: ' + (l.Business || l.Name),
          subtitle: l['Lead ID'] + ' · ' + (l.Needs || l.Source),
          href: '/crm/leads/' + l['Lead ID'],
          urgency: 'normal'
        });
      });
    }

    const metrics = [
      { label: 'Active projects', value: String(projects.filter(function (p) { return p.Stage !== 'Closed' && p.Stage !== 'Support'; }).length) },
      { label: 'Open leads', value: String(leads.filter(function (l) { return ['Won', 'Lost', 'Junk', 'Replaced'].indexOf(l.Status) < 0; }).length) }
    ];
    if (!same_(member.role, 'Project lead')) {
      const agreed = payments.filter(function (p) { return yes_(p.Agreed) && p.Status !== 'Cancelled'; });
      const dueBal = agreed.reduce(function (a, p) { return a + Math.max(0, Number(p.Amount || 0) - Number(p.Received || 0)); }, 0);
      const got = agreed.reduce(function (a, p) { return a + Number(p.Received || 0); }, 0);
      metrics.push({ label: 'Received', value: rs_(got) });
      metrics.push({ label: 'Balance to collect', value: rs_(dueBal) });
    }
    return { todos: todos, metrics: metrics };
  }

  if (action === 'crm.leads.list' || action === 'crm.lead.get') {
    let rows = table_('Leads').rows;
    if (mode_() === 'Test') rows = rows.filter(function (r) { return /^TL/.test(r['Lead ID']); });
    if (scope === 'Own') rows = rows.filter(function (r) { return !r.Owner || same_(r.Owner, member.email) || same_(r.Owner, member.name); });
    const acts = crmSafeTable_('Activity');
    const out = rows.map(function (r) {
      const history = acts.filter(function (a) { return same_(a['Lead ID'], r['Lead ID']); }).map(function (a) {
        return { time: crmDateOnly_(a.Time) || String(a.Time || ''), type: String(a.Type || 'Note'), text: String(a.Text || a.Outcome || ''), by: String(a.By || '') };
      });
      return Object.assign({}, r, { Date: crmDateOnly_(r.Date), 'Next follow-up': crmDateOnly_(r['Next follow-up']), history: history });
    });
    if (action === 'crm.lead.get') {
      const one = out.find(function (r) { return same_(r['Lead ID'], data.leadId); });
      if (!one) throw { code: 'NOT_FOUND', message: 'Lead not found' };
      return { lead: one };
    }
    return { leads: out };
  }

  if (action === 'crm.lead.save') {
    if (data.leadId) {
      crmTestGuardLead_(data.leadId);
      const row = table_('Leads').rows.find(function (r) { return same_(r['Lead ID'], data.leadId); });
      if (!row) throw { code: 'NOT_FOUND', message: 'Lead not found' };
      crmAssertScope_(member, scope, 'lead', row);
      if (!crmCheckExpect_(row, b.expect)) throw { code: 'CHANGED', message: 'This changed. Refresh and try again.' };
      const statusVal = data.Status !== undefined ? data.Status : data.status;
      const lostVal = data['Lost reason'] !== undefined ? data['Lost reason'] : data.lostReason;
      if ((statusVal === 'Lost' || statusVal === 'Junk') && !String(lostVal || '').trim()) {
        throw { code: 'BAD_INPUT', message: 'Lost or Junk needs a reason' };
      }
      const fieldMap = {
        Name: data.Name !== undefined ? data.Name : data.name,
        Business: data.Business !== undefined ? data.Business : data.business,
        Email: data.Email !== undefined ? data.Email : data.email,
        WhatsApp: data.WhatsApp !== undefined ? data.WhatsApp : data.whatsapp,
        Needs: data.Needs !== undefined ? data.Needs : data.needs,
        Budget: data.Budget !== undefined ? data.Budget : data.budget,
        Status: statusVal,
        'Lost reason': lostVal,
        Notes: data.Notes !== undefined ? data.Notes : data.notes,
        Owner: data.Owner !== undefined ? data.Owner : data.owner,
        'Next follow-up': data['Next follow-up'] !== undefined ? data['Next follow-up'] : data.nextFollowUp,
        Website: data.Website !== undefined ? data.Website : data.website,
        'Possible duplicate of': data['Possible duplicate of'] !== undefined ? data['Possible duplicate of'] : data.possibleDuplicateOf
      };
      const patch = {};
      Object.keys(fieldMap).forEach(function (k) {
        if (fieldMap[k] !== undefined) patch[k] = fieldMap[k];
      });
      patch['Updated on'] = crmNowIso_();
      update_('Leads', row._row, patch);
      crmLogEvent_('lead.updated', row['Quote No'] || '', '', 'Lead updated: ' + data.leadId, patch);
      return { leadId: data.leadId };
    }
    const id = crmAddLead_(data);
    crmLogEvent_('lead.created', '', '', 'Lead created: ' + id, { name: data.name });
    return { leadId: id };
  }

  if (action === 'crm.lead.log' || action === 'crm.lead.status') {
    crmTestGuardLead_(data.leadId);
    const row = table_('Leads').rows.find(function (r) { return same_(r['Lead ID'], data.leadId); });
    if (!row) throw { code: 'NOT_FOUND', message: 'Lead not found' };
    crmAssertScope_(member, scope, 'lead', row);
    if (action === 'crm.lead.status') {
      const st = String(data.status || '');
      if ((st === 'Lost' || st === 'Junk') && !String(data.lostReason || '').trim()) {
        throw { code: 'BAD_INPUT', message: 'Lost or Junk needs a reason' };
      }
      update_('Leads', row._row, { Status: st, 'Lost reason': data.lostReason || '', 'Updated on': crmNowIso_() });
    }
    append_('Activity', {
      Time: new Date(),
      'Lead ID': data.leadId,
      'Quote No': row['Quote No'] || '',
      Type: data.type || (action === 'crm.lead.status' ? 'Status' : 'Note'),
      Outcome: data.status || '',
      Text: data.text || data.lostReason || data.status || '',
      By: member.email
    });
    crmLogEvent_('lead.logged', row['Quote No'] || '', '', 'Lead activity: ' + data.leadId, {});
    return { ok: true };
  }

  if (action === 'crm.quotes.list' || action === 'crm.quote.get') {
    const owned = crmOwnedQuoteNos_(member, scope);
    let rows = table_('Quotes').rows.filter(function (q) {
      return (mode_() !== 'Test' || isTest_(q['Quote No'])) && (!owned || owned.indexOf(root_(q['Quote No'])) >= 0);
    });
    const allItems = table_('Quote Items').rows;
    const allPays = table_('Payments').rows;
    const hidePrices = same_(member.role, 'Project lead');
    const outList = rows.map(function (q) {
      const qItems = allItems.filter(function (i) { return same_(i['Quote No'], q['Quote No']); }).map(function (i) {
        const obj = Object.assign({}, i);
        if (hidePrices) { delete obj.Amount; delete obj['List price']; }
        return obj;
      });
      const qPays = allPays.filter(function (p) { return same_(p['Quote No'], q['Quote No']); }).map(function (p) {
        return {
          payment: p.Payment,
          share: Number(p['Share %'] || 0),
          amount: hidePrices ? 0 : Number(p.Amount || 0),
          when: p['Due when'] || '',
          waits: yes_(p['Work waits']) ? 'Yes' : 'No'
        };
      });
      const out = Object.assign({}, q, {
        Date: crmDateOnly_(q.Date),
        'Valid until': crmDateOnly_(q['Valid until']),
        'Signed on': crmDateOnly_(q['Signed on']),
        items: qItems,
        payments: qPays
      });
      if (hidePrices) {
        ['List price', 'Discount', 'One-time', 'Setup', 'Monthly', 'GST amount', 'Total', 'Discount %', 'Discount note'].forEach(function (f) { delete out[f]; });
      }
      return out;
    });
    if (action === 'crm.quote.get') {
      const one = outList.filter(function (q) { return same_(q['Quote No'], data.quoteNo); }).pop();
      if (!one) throw { code: 'NOT_FOUND', message: 'Quote not found' };
      return { quote: one };
    }
    return { quotes: outList };
  }

  if (action === 'crm.quote.create' || action === 'crm.quote.revise') {
    const rawOpts = data.opts || {};
    const opts = Object.assign({}, rawOpts, {
      createdBy: member.email,
      discount: rawOpts.discount !== undefined ? rawOpts.discount : (data.discountPct !== undefined ? data.discountPct : 0),
      discountNote: rawOpts.discountNote !== undefined ? rawOpts.discountNote : (data.discountNote || ''),
      gst: rawOpts.gst !== undefined ? rawOpts.gst : data.gstPct,
      currency: rawOpts.currency !== undefined ? rawOpts.currency : (data.currency || 'INR'),
      plan: rawOpts.plan !== undefined ? rawOpts.plan : data.paymentPlan,
      payments: rawOpts.payments !== undefined ? rawOpts.payments : data.payments,
      workingDays: rawOpts.workingDays !== undefined ? rawOpts.workingDays : data.workingDays,
      extraDays: rawOpts.extraDays !== undefined ? rawOpts.extraDays : data.extraDays,
      clientRequest: rawOpts.clientRequest !== undefined ? rawOpts.clientRequest : (data.clientRequest || ''),
      revise: rawOpts.revise !== undefined ? rawOpts.revise : data.reviseQuoteNo,
      parent: rawOpts.parent !== undefined ? rawOpts.parent : data.parentQuoteNo,
      type: rawOpts.type !== undefined ? rawOpts.type : data.type,
      leadId: rawOpts.leadId !== undefined ? rawOpts.leadId : data.leadId
    });
    if (action === 'crm.quote.revise' && data.quoteNo) opts.revise = data.quoteNo;
    if (opts.revise) {
      crmTestGuardQuote_(opts.revise);
      crmAssertScope_(member, scope, 'quote', quote_(opts.revise));
    }
    if (opts.parent) {
      crmTestGuardQuote_(opts.parent);
      crmAssertScope_(member, scope, 'quote', quote_(opts.parent));
    }

    const disc = Number(opts.discount || 0);
    if (!same_(member.role, 'Owner')) {
      const maxDisc = num_('Largest discount %', 30);
      const freeDisc = num_('Discount needs a reason above %', 10);
      if (disc > maxDisc) throw { code: 'FORBIDDEN', message: 'Discount exceeds maximum allowed (' + maxDisc + '%)' };
      if (disc > freeDisc && !String(opts.discountNote || '').trim()) {
        throw { code: 'BAD_INPUT', message: 'Discount above ' + freeDisc + '% needs a reason' };
      }
    }

    const clientObj = data.client ? Object.assign({}, data.client, { notes: data.client.notes || data.internalNotes || '' }) : null;
    // A line is saved with its full amount, and the quantity in Detail ("2 × batch of 25"), like the older quotes.
    const normItems = (data.items || []).map(function (i) {
      const qty = Math.max(1, Math.floor(Number(i.quantity) || 1));
      const listOne = i.listAmount !== undefined ? Number(i.listAmount) : (i.listPrice !== undefined ? Number(i.listPrice) : Number(i.amount || 0));
      return {
        service: i.service,
        item: i.item,
        detail: qty > 1 ? qty + ' × ' + (i.detail || i.item) : (i.detail || ''),
        billing: i.billing || 'One-time',
        amount: Number(i.amount || 0) * qty,
        listAmount: listOne * qty,
        itemId: i.itemId || ''
      };
    });
    check_({ client: clientObj, items: normItems, opts: opts });
    const no = createQuote_(clientObj, normItems, opts);
    const created = quote_(no);
    crmLogEvent_('quote.created', no, '', 'Quote created: ' + no, { version: created.Version });
    return { quoteNo: no, total: Number(created.Total || 0) };
  }

  if (action === 'crm.quote.approveDiscount') {
    crmTestGuardQuote_(data.quoteNo);
    const q = quote_(data.quoteNo);
    update_('Quotes', q._row, { 'Discount note': String(q['Discount note'] || '') + ' [Approved by ' + member.email + ']' });
    crmLogEvent_('quote.discountApproved', data.quoteNo, '', 'Discount approved by owner', {});
    return { ok: true };
  }

  if (action === 'crm.quote.link') {
    crmTestGuardQuote_(data.quoteNo);
    const q = quote_(data.quoteNo);
    crmAssertScope_(member, scope, 'quote', q);
    const rawToken = crmHash_(data.quoteNo + ':' + Date.now() + ':' + Math.random()) + crmHash_(Math.random());
    const hash = crmHash_(rawToken);
    append_('Links', {
      'Link hash': hash,
      Kind: 'quote',
      'Quote No': q['Quote No'],
      Version: Number(q.Version || 1),
      'Expires on': crmDateOnly_(q['Valid until'] || plus_(today_(), 14)),
      'Used on': '',
      'Created by': member.email,
      'Created on': crmNowIso_(),
      Status: 'Active'
    });
    crmLogEvent_('quote.link', q['Quote No'], '', 'Private link created', { version: q.Version });
    return { token: rawToken, quoteNo: q['Quote No'], version: Number(q.Version || 1) };
  }

  if (action === 'crm.plan.change') {
    crmTestGuardQuote_(data.quoteNo);
    if (!String(data.reason || '').trim()) throw { code: 'BAD_INPUT', message: 'Reason is required to change a payment plan' };
    const tok = String(data.approvalToken || '').trim();
    if (!tok) throw { code: 'BAD_INPUT', message: 'Client must accept the new payment plan via private link first' };
    const tokHash = crmHash_(tok);
    const linkRow = crmSafeTable_('Links').find(function (r) {
      return r['Link hash'] === tokHash && same_(r.Kind, 'plan_change') && same_(r['Quote No'], data.quoteNo) && same_(r.Status, 'Used');
    });
    if (!linkRow) throw { code: 'FORBIDDEN', message: 'Client acceptance link is missing or not yet signed' };
    const q = quote_(data.quoteNo);
    const unpaid = table_('Payments').rows.filter(function (p) { return same_(p['Quote No'], data.quoteNo) && Number(p.Received || 0) === 0 && p.Status !== 'Cancelled'; });
    buildPayments_(data.quoteNo, data.payments || null);
    append_('Payment plan changes', {
      Time: crmNowIso_(),
      'Quote No': data.quoteNo,
      Before: unpaid.map(function (p) { return p.Payment + ':' + p.Amount; }).join(', '),
      After: JSON.stringify(data.payments || []),
      Reason: data.reason,
      'Approved by client on': linkRow['Used on'] || crmDateOnly_(new Date()),
      By: member.email
    });
    crmLogEvent_('plan.changed', data.quoteNo, '', 'Payment plan updated', { reason: data.reason });
    return { ok: true };
  }

  if (action === 'crm.payments.list') {
    const owned = crmOwnedQuoteNos_(member, scope);
    const rows = table_('Payments').rows.filter(function (p) {
      return (mode_() !== 'Test' || isTest_(p['Quote No'])) && (!owned || owned.indexOf(root_(p['Quote No'])) >= 0);
    });
    const claims = crmSafeTable_('Client requests').filter(function (r) { return same_(r.Type, 'Payment claim') && same_(r.Status, 'Open'); });
    const hideAmounts = same_(member.role, 'Project lead');
    return {
      payments: rows.map(function (p) {
        const claim = claims.find(function (c) { return String(c.Text || '').indexOf(p['Payment ID']) === 0; });
        const rawSt = p.Status === 'Received' ? 'Paid' : p.Status;
        const out = Object.assign({}, p, {
          'Due date': crmDateOnly_(p['Due date']),
          'Last received on': crmDateOnly_(p['Last received on']),
          Status: claim ? 'Client says paid' : rawSt,
          clientClaimRef: claim ? String(claim.Text || '').split('|').slice(1).join('|').trim() : ''
        });
        if (hideAmounts) {
          delete out.Amount; delete out.Received; delete out.Balance;
        }
        return out;
      })
    };
  }

  if (action === 'crm.payment.record') {
    const parts = Array.isArray(data.parts) ? data.parts : [{ paymentId: data.paymentId, amount: data.amount }];
    if (!parts.length) throw { code: 'BAD_INPUT', message: 'No payment parts specified' };
    const ref = String(data.reference || '').trim();
    const recRows = table_('Receipts').rows;
    const payDate = data.date ? new Date(data.date) : new Date();
    const method = data.method || 'UPI';

    const seenIds = {};
    parts.forEach(function (part) {
      const k = String(part.paymentId || '').trim().toLowerCase();
      if (!k || seenIds[k]) throw { code: 'BAD_INPUT', message: 'Duplicate payment part in transfer: ' + part.paymentId };
      seenIds[k] = true;
    });

    const resolved = parts.map(function (part) {
      const pRow = table_('Payments').rows.find(function (x) { return same_(x['Payment ID'], part.paymentId); });
      if (!pRow) throw { code: 'NOT_FOUND', message: 'Payment not found: ' + part.paymentId };
      crmTestGuardQuote_(pRow['Quote No']);
      if (b.expect && parts.length === 1 && !crmCheckExpect_(pRow, b.expect)) {
        throw { code: 'CHANGED', message: 'This changed. Refresh and try again.' };
      }
      const amt = Number(part.amount);
      if (amt > 0 && amt > Number(pRow.Amount) - Number(pRow.Received || 0)) {
        throw { code: 'BAD_INPUT', message: 'Amount exceeds balance for ' + part.paymentId };
      }
      if (ref && recRows.some(function (r) { return same_(r.Reference, ref) && same_(r['Payment ID'], part.paymentId); })) {
        throw { code: 'DUPLICATE', message: 'This payment reference is already recorded' };
      }
      return { part: part, row: pRow, amt: amt };
    });

    const negParts = resolved.filter(function (x) { return x.amt < 0; });
    const posParts = resolved.filter(function (x) { return x.amt > 0; });
    if (negParts.length > 0 && !same_(member.role, 'Owner')) {
      throw { code: 'FORBIDDEN', message: 'Only the Owner can issue refunds' };
    }
    const creditRows = crmSafeTable_('Credit notes');
    negParts.forEach(function (x) {
      const refundedSoFar = creditRows
        .filter(function (c) { return same_(c['Payment ID'], x.part.paymentId); })
        .reduce(function (a, c) { return a + Number(c.Amount || 0); }, 0);
      const maxRefund = Number(x.row.Received || 0) - refundedSoFar;
      if (Math.abs(x.amt) > maxRefund) {
        throw { code: 'BAD_INPUT', message: 'Refund exceeds net amount received (' + rs_(maxRefund) + ')' };
      }
    });
    const results = [];
    let lastInvNo = '';

    negParts.forEach(function (x) {
      append_('Credit notes', {
        'Credit No': 'CN-' + Date.now(),
        Date: crmDateOnly_(payDate),
        'Quote No': x.row['Quote No'],
        'Payment ID': x.part.paymentId,
        Amount: Math.abs(x.amt),
        Reason: data.reason || 'Refund',
        By: member.email
      });
      crmLogEvent_('payment.refund', x.row['Quote No'], '', 'Credit note issued', { amount: Math.abs(x.amt), paymentId: x.part.paymentId });
      results.push({ paymentId: x.part.paymentId, refunded: Math.abs(x.amt) });
    });

    if (posParts.length === 1) {
      const x = posParts[0];
      const got = receive_(x.part.paymentId, x.amt, payDate, method, ref);
      const updated = table_('Payments').rows.find(function (r) { return same_(r['Payment ID'], x.part.paymentId); });
      lastInvNo = (updated && updated['Invoice No']) || ref || 'REC';
      results.push({ paymentId: x.part.paymentId, received: got });
    } else if (posParts.length > 1) {
      // Multi-part transfer: 1 receipt row per part, 1 combined invoice
      const recRowNums = [];
      let totalAmt = 0;
      const labels = [];
      posParts.forEach(function (x) {
        const p = x.row;
        const got = Number(p.Received || 0) + x.amt;
        totalAmt += x.amt;
        labels.push(p.Payment);
        const recRow = append_('Receipts', {
          Date: payDate,
          'Payment ID': x.part.paymentId,
          'Quote No': p['Quote No'],
          Amount: x.amt,
          Method: method,
          Reference: ref,
          'Recorded by': user_(),
          'Recorded on': new Date()
        });
        recRowNums.push(recRow);
        update_('Payments', p._row, {
          Received: got,
          Balance: Number(p.Amount) - got,
          'Last received on': payDate,
          'Amount received now': '',
          'Date received': '',
          Method: method,
          Reference: ref,
          Confirm: false
        });
        results.push({ paymentId: x.part.paymentId, received: got });
      });
      const firstRow = posParts[0].row;
      refreshPayments_(firstRow['Quote No']);
      syncClient_(firstRow['Quote No']);
      rebuildMain_();
      const inv = invoice_(Object.assign({}, firstRow, { Payment: labels.join(' + ') }), totalAmt, payDate, method, ref);
      lastInvNo = inv.no;
      posParts.forEach(function (x) {
        update_('Payments', x.row._row, { 'Invoice No': inv.no, 'Invoice PDF': inv.url });
      });
      recRowNums.forEach(function (rn) {
        update_('Receipts', rn, { 'Invoice No': inv.no });
      });
      sendMail_('payment_received', firstRow['Quote No'], { payment_name: labels.join(' + '), amount: rs_(totalAmt), invoice_no: inv.no }, inv.pdf);
      tryOpen_(firstRow['Quote No']);
      if (projectPaid_(firstRow['Quote No'])) sendMail_('all_paid', firstRow['Quote No'], {});
      log_('Payment received', posParts.map(function (x) { return x.part.paymentId; }).join(','), rs_(totalAmt) + ' ' + method + ' ' + ref);
    }

    // Mark matching payment claim requests done
    crmSafeTable_('Client requests').filter(function (r) { return same_(r.Type, 'Payment claim') && same_(r.Status, 'Open'); }).forEach(function (r) {
      if (posParts.some(function (x) { return String(r.Text || '').indexOf(x.part.paymentId) === 0; })) {
        update_('Client requests', r._row, { Status: 'Done', Reply: 'Recorded ' + lastInvNo });
      }
    });

    return { receiptNo: lastInvNo, results: results };
  }

  if (action === 'crm.payment.request') {
    const pRow = table_('Payments').rows.find(function (x) { return same_(x['Payment ID'], data.paymentId); });
    if (!pRow) throw { code: 'NOT_FOUND', message: 'Payment not found' };
    crmTestGuardQuote_(pRow['Quote No']);
    sendMail_('payment_due', pRow['Quote No'], { payment_name: pRow.Payment, amount: rs_(Number(pRow.Amount) - Number(pRow.Received || 0)) });
    crmLogEvent_('payment.requested', pRow['Quote No'], '', 'Payment reminder sent: ' + pRow['Payment ID'], {});
    return { ok: true };
  }

  if (action === 'crm.projects.list' || action === 'crm.project.get') {
    const owned = crmOwnedQuoteNos_(member, scope);
    let rows = table_('Projects').rows.filter(function (p) {
      return (mode_() !== 'Test' || isTest_(p['Quote No'])) && (!owned || owned.indexOf(root_(p['Quote No'])) >= 0);
    });
    const allChecklist = crmSafeTable_('Checklist');
    const allChanges = crmSafeTable_('Changes');
    const allDesigns = crmSafeTable_('Design versions');
    const allMessages = crmSafeTable_('Messages');
    const allRequests = crmSafeTable_('Client requests');

    const enriched = rows.map(function (p) {
      const qNo = p['Quote No'];
      return Object.assign({}, p, {
        'Backup owner': p['Backup owner'] || rules_()['Backup email'] || 'Owner',
        'Current launch date': crmDateOnly_(p['Current launch date']),
        'Support ends': crmDateOnly_(p['Support ends']),
        checklist: allChecklist.filter(function (c) { return same_(c['Quote No'], qNo); }).map(crmStepOut_),
        changes: allChanges.filter(function (c) { return same_(c['Quote No'], qNo); }),
        designs: allDesigns.filter(function (d) { return same_(d['Quote No'], qNo); }),
        messages: allMessages.filter(function (m) { return same_(m['Quote No'], qNo); }),
        requests: allRequests.filter(function (r) { return same_(r['Quote No'], qNo); })
      });
    });
    if (action === 'crm.project.get') {
      const one = enriched.find(function (p) { return same_(p['Quote No'], data.quoteNo); });
      if (!one) throw { code: 'NOT_FOUND', message: 'Project not found' };
      return { project: one };
    }
    return { projects: enriched };
  }

  if (action === 'crm.project.step' || action === 'crm.project.message') {
    crmTestGuardQuote_(data.quoteNo);
    const p = project_(data.quoteNo);
    if (!p) throw { code: 'NOT_FOUND', message: 'Project not found' };
    crmAssertScope_(member, scope, 'project', p);
    if (data.msg || action === 'crm.project.message') {
      const m = data.msg || data;
      append_('Messages', {
        Time: crmNowIso_(),
        'Quote No': data.quoteNo,
        'Lead ID': '',
        From: m.from || member.name,
        Type: m.type || 'Information',
        Text: m.text || '',
        'File link': m.fileLink || '',
        'Checklist item': m.checklistItem || '',
        By: member.email
      });
      crmLogEvent_('project.message', data.quoteNo, '', 'Message logged', {});
      return { message: 'Message logged' };
    }
    if (!crmCheckExpect_(p, b.expect)) throw { code: 'CHANGED', message: 'This changed. Refresh and try again.' };
    const msg = act_(data.quoteNo, data.step);
    // The clock was stopped while we waited for the build payment. Once the build starts it must run again.
    if (data.step === 'Start build') { const now = project_(data.quoteNo); if (now && yes_(now.Pause)) resume_(data.quoteNo); }
    crmLogEvent_('project.step', data.quoteNo, '', data.step + ': ' + msg, { step: data.step });
    return { message: msg };
  }

  if (action === 'crm.project.override') {
    crmTestGuardQuote_(data.quoteNo);
    if (!String(data.reason || '').trim()) throw { code: 'BAD_INPUT', message: 'Reason is required to override' };
    const p = project_(data.quoteNo);
    if (!p) throw { code: 'NOT_FOUND', message: 'Project not found' };
    stage_(data.quoteNo, data.toStage || 'Build', data.nextStep || 'Override by owner', 'Us', member.email);
    crmLogEvent_('project.override', data.quoteNo, '', 'Owner override: ' + data.reason, { toStage: data.toStage });
    return { ok: true };
  }

  if (action === 'crm.project.cancel' || action === 'crm.project.refund') {
    crmTestGuardQuote_(data.quoteNo);
    if (!String(data.reason || '').trim()) throw { code: 'BAD_INPUT', message: 'Reason is required to cancel' };
    const p = project_(data.quoteNo);
    if (!p) throw { code: 'NOT_FOUND', message: 'Project not found' };
    const rootNo = root_(data.quoteNo);
    const pays = table_('Payments').rows.filter(function (x) { return same_(root_(x['Quote No']), rootNo); });
    pays.filter(function (x) { return Number(x.Amount) - Number(x.Received || 0) > 0; }).forEach(function (x) {
      update_('Payments', x._row, { Status: 'Cancelled' });
    });

    const rule = data.refundRule || 'client_cancel';
    if (rule === 'adspeek_fail') {
      pays.filter(function (x) { return Number(x.Received || 0) > 0; }).forEach(function (x) {
        append_('Credit notes', {
          'Credit No': 'CN-' + Date.now() + '-' + x['Payment ID'],
          Date: crmDateOnly_(new Date()),
          'Quote No': x['Quote No'],
          'Payment ID': x['Payment ID'],
          Amount: Number(x.Received || 0),
          Reason: data.reason,
          By: member.email
        });
      });
    } else if (rule === 'dispute' && Number(data.refundAmount || 0) > 0) {
      append_('Credit notes', {
        'Credit No': 'CN-' + Date.now(),
        Date: crmDateOnly_(new Date()),
        'Quote No': data.quoteNo,
        'Payment ID': (pays[0] && pays[0]['Payment ID']) || '',
        Amount: Number(data.refundAmount || 0),
        Reason: data.reason,
        By: member.email
      });
    }

    stage_(data.quoteNo, 'Closed', 'Cancelled: ' + data.reason, 'Nobody', member.email);
    crmLogEvent_('project.cancelled', data.quoteNo, '', 'Project cancelled: ' + data.reason, { refundRule: rule });
    return { status: 'Closed' };
  }

  if (action === 'crm.checklist.set') {
    crmTestGuardQuote_(data.quoteNo);
    const p = project_(data.quoteNo);
    if (p) crmAssertScope_(member, scope, 'project', p);
    const rows = table_('Checklist').rows;
    const item = rows.find(function (r) { return same_(r['Quote No'], data.quoteNo) && String(r.No) === String(data.no); });
    if (!item) throw { code: 'NOT_FOUND', message: 'Checklist item not found' };
    if (same_(member.role, 'Developer') && !same_(item.Owner, 'Developer') && !same_(item.Owner, 'Antigravity') && !same_(item.Area, 'Build')) {
      throw { code: 'FORBIDDEN', message: 'Developers can only update build checklist items' };
    }
    const newStatus = crmStepStatus_(data.status);
    const stepPatch = { Status: newStatus, 'Done on': newStatus === 'Done' ? crmDateOnly_(new Date()) : '', 'Done by': newStatus === 'Done' ? member.email : '' };
    if (newStatus === 'Waiting' && !item['Asked on']) stepPatch['Asked on'] = crmDateOnly_(new Date());
    update_('Checklist', item._row, stepPatch);
    crmLogEvent_('checklist.updated', data.quoteNo, '', 'Checklist #' + data.no + ' -> ' + data.status, {});
    return { ok: true };
  }

  if (action === 'crm.change.add') {
    crmTestGuardQuote_(data.quoteNo);
    const p = project_(data.quoteNo);
    if (!p) throw { code: 'NOT_FOUND', message: 'Project not found' };
    crmAssertScope_(member, scope, 'project', p);
    const row = {
      Date: crmDateOnly_(new Date()),
      'Quote No': data.quoteNo,
      Business: p.Business || '',
      'What was asked': data.whatWasAsked || '',
      'Asked by': data.askedBy || member.name,
      Type: { 'Included round': 'Revision', 'Small fix': 'Small change', 'Paid extra': 'New work' }[data.type || 'Small fix'] || data.type,
      'What happens': data.type === 'Paid extra' ? 'Quote required' : 'Included',
      'Extra price (\u20B9)': Number(data.extraPrice || 0),
      Status: data.type === 'Paid extra' ? 'Quote pending' : 'Open',
      Notes: data.notes || ''
    };
    append_('Changes', row);
    crmLogEvent_('change.added', data.quoteNo, '', 'Change logged: ' + row['What was asked'], {});
    return { ok: true };
  }

  if (action === 'crm.change.decide') {
    crmTestGuardQuote_(data.quoteNo);
    const p = project_(data.quoteNo);
    if (p) crmAssertScope_(member, scope, 'project', p);
    const rows = table_('Changes').rows.filter(function (r) { return same_(r['Quote No'], data.quoteNo); });
    const target = rows[Number(data.index || 0)] || rows[rows.length - 1];
    if (!target) throw { code: 'NOT_FOUND', message: 'Change not found' };
    update_('Changes', target._row, { Status: data.status || 'Approved', Notes: data.notes || target.Notes || '' });
    return { ok: true };
  }

  if (action === 'crm.request.reply') {
    crmTestGuardQuote_(data.quoteNo);
    const p = project_(data.quoteNo);
    if (p) crmAssertScope_(member, scope, 'project', p);
    const reqs = crmSafeTable_('Client requests').filter(function (r) { return same_(r['Quote No'], data.quoteNo); });
    const target = reqs[Number(data.index || 0)] || reqs.find(function (r) { return same_(r.Status, 'Open'); });
    if (!target) throw { code: 'NOT_FOUND', message: 'Client request not found' };
    update_('Client requests', target._row, { Reply: String(data.reply || ''), Status: 'Done' });
    crmLogEvent_('request.replied', data.quoteNo, target['Client ID'] || '', 'Replied to client request', {});
    return { ok: true };
  }

  if (action === 'crm.design.send') {
    crmTestGuardQuote_(data.quoteNo);
    const p = project_(data.quoteNo);
    if (!p) throw { code: 'NOT_FOUND', message: 'Project not found' };
    crmAssertScope_(member, scope, 'project', p);
    if (!yes_(p['Content complete'])) throw { code: 'BAD_INPUT', message: 'Complete content first' };
    const existing = crmSafeTable_('Design versions').filter(function (d) { return same_(d['Quote No'], data.quoteNo); });
    existing.filter(function (d) { return same_(d.Status, 'Waiting'); }).forEach(function (d) {
      update_('Design versions', d._row, { Status: 'Replaced' });
    });
    const nextV = existing.length + 1;
    append_('Design versions', {
      'Quote No': data.quoteNo,
      Version: nextV,
      Link: data.link || '',
      'Sent on': crmDateOnly_(new Date()),
      Status: 'Waiting',
      'Client comment': '',
      'Decided by': '',
      'Decided on': ''
    });
    const msg = act_(data.quoteNo, 'Send design');
    crmLogEvent_('design.sent', data.quoteNo, '', 'Design v' + nextV + ' sent', { link: data.link });
    return { version: nextV, message: msg };
  }

  if (action === 'crm.missing.draft' || action === 'crm.missing.send') {
    crmTestGuardQuote_(data.quoteNo);
    const p = project_(data.quoteNo);
    if (!p) throw { code: 'NOT_FOUND', message: 'Project not found' };
    crmAssertScope_(member, scope, 'project', p);
    const missing = crmSafeTable_('Checklist').filter(function (c) { return same_(c['Quote No'], data.quoteNo) && same_(c.Owner, 'Client') && ['Waiting', 'Not started'].indexOf(crmStepStatus_(c.Status)) >= 0; });
    const draft = 'Pending items for ' + data.quoteNo + ': ' + (missing.map(function (m) { return m.Item; }).join(', ') || 'None');
    if (action === 'crm.missing.send') {
      sendMail_('missing_content', data.quoteNo, { missing_items: missing.map(function (m) { return m.Item; }).join(', ') });
      crmLogEvent_('missing.sent', data.quoteNo, '', 'Missing content reminder sent', {});
    }
    return { draft: draft, count: missing.length };
  }

  if (action === 'crm.clients.list' || action === 'crm.client.get') {
    const owned = crmOwnedQuoteNos_(member, scope);
    let rows = table_('Clients').rows.filter(function (c) {
      if (mode_() === 'Test' && !isTest_(c.Projects)) return false;
      if (owned) {
        const cProjs = String(c.Projects || '').split(',').map(function (x) { return root_(x.trim()); }).filter(Boolean);
        return cProjs.some(function (p) { return owned.indexOf(p) >= 0; });
      }
      return true;
    });
    const contacts = crmSafeTable_('Contacts');
    const out = rows.map(function (c) {
      return Object.assign({}, c, {
        'Client since': crmDateOnly_(c['Client since']),
        contacts: contacts.filter(function (ct) { return same_(ct['Client ID'], c['Client ID']); })
      });
    });
    if (action === 'crm.client.get') {
      const one = out.find(function (c) { return same_(c['Client ID'], data.clientId); });
      if (!one) throw { code: 'NOT_FOUND', message: 'Client not found' };
      return { client: one };
    }
    return { clients: out };
  }

  if (action === 'crm.client.save') {
    const cRow = table_('Clients').rows.find(function (c) { return same_(c['Client ID'], data.clientId); });
    if (!cRow) throw { code: 'NOT_FOUND', message: 'Client not found' };
    crmAssertScope_(member, scope, 'client', cRow);
    if (data.contact) {
      const ct = data.contact;
      const email = String(ct.email || '').trim().toLowerCase();
      const makeApprover = Boolean(ct.mainApprover);
      const allContacts = crmSafeTable_('Contacts');
      const existingContact = allContacts.find(function (x) { return same_(x['Client ID'], data.clientId) && same_(x.Email, email); });
      if (makeApprover) {
        allContacts.filter(function (x) { return same_(x['Client ID'], data.clientId) && !same_(x.Email, email) && yes_(x['Main approver']); }).forEach(function (x) {
          update_('Contacts', x._row, { 'Main approver': 'No' });
        });
        update_('Clients', cRow._row, { Approver: ct.name || cRow.Approver, Email: email || cRow.Email });
      }
      if (existingContact) {
        update_('Contacts', existingContact._row, {
          Name: ct.name || existingContact.Name,
          Phone: ct.phone !== undefined ? ct.phone : existingContact.Phone,
          Role: ct.role || existingContact.Role,
          'Main approver': makeApprover ? 'Yes' : 'No',
          Status: ct.status || existingContact.Status
        });
      } else {
        append_('Contacts', {
          'Client ID': data.clientId,
          Email: email,
          Name: ct.name || '',
          Phone: ct.phone || '',
          Role: ct.role || 'Colleague',
          'Main approver': makeApprover ? 'Yes' : 'No',
          Status: ct.status || 'Active',
          'Added on': crmDateOnly_(new Date()),
          'Added by': member.email
        });
      }
      // Sync Client access: only Main approver gets Approver; everyone else gets Viewer
      const allAccess = crmSafeTable_('Client access');
      if (makeApprover) {
        allAccess.filter(function (a) { return same_(a['Client ID'], data.clientId) && !same_(a.Email, email) && same_(a.Level, 'Approver'); }).forEach(function (a) {
          update_('Client access', a._row, { Level: 'Viewer' });
        });
      }
      const existingAccess = allAccess.find(function (a) { return same_(a['Client ID'], data.clientId) && same_(a.Email, email); });
      if (existingAccess) {
        update_('Client access', existingAccess._row, {
          Name: ct.name || existingAccess.Name,
          Level: makeApprover ? 'Approver' : (existingAccess.Level === 'Approver' ? 'Viewer' : existingAccess.Level),
          Status: ct.status === 'Off' ? 'Off' : 'Active'
        });
      } else if (email) {
        append_('Client access', {
          'Client ID': data.clientId,
          Email: email,
          Name: ct.name || '',
          Level: makeApprover ? 'Approver' : 'Viewer',
          Status: ct.status === 'Off' ? 'Off' : 'Active',
          'Session version': 1,
          'Added by': member.email,
          'Added on': crmDateOnly_(new Date()),
          'Last active': ''
        });
      }
      crmLogEvent_('client.contactSaved', '', data.clientId, 'Contact saved: ' + (ct.name || email), { mainApprover: makeApprover });
    }
    return { ok: true };
  }

  if (action === 'crm.client.setup') {
    const cRow = table_('Clients').rows.find(function (c) { return same_(c['Client ID'], data.clientId); });
    if (!cRow) throw { code: 'NOT_FOUND', message: 'Client not found' };
    const firstNo = String(cRow.Projects || '').split(',')[0].trim();
    crmTestGuardQuote_(firstNo);
    if (!cRow.Email) throw { code: 'BAD_INPUT', message: 'Add an email for this client first' };
    crmSetupPeople_(cRow, { Email: cRow.Email, 'Client name': cRow['Client name'], WhatsApp: cRow.WhatsApp });
    crmLogEvent_('client.setup', firstNo, data.clientId, 'Contacts and access set up', {});
    return { ok: true };
  }

  if (action === 'crm.clientAccess.add' || action === 'crm.clientAccess.off') {
    const cRow = table_('Clients').rows.find(function (c) { return same_(c['Client ID'], data.clientId); });
    if (!cRow) throw { code: 'NOT_FOUND', message: 'Client not found' };
    crmAssertScope_(member, scope, 'client', cRow);
    if (action === 'crm.clientAccess.add') {
      append_('Client access', {
        'Client ID': data.clientId,
        Email: String(data.email || '').toLowerCase(),
        Name: data.name || '',
        Level: data.level || 'Viewer',
        Status: 'Active',
        'Session version': 1,
        'Added by': member.email,
        'Added on': crmDateOnly_(new Date()),
        'Last active': ''
      });
    } else {
      const row = table_('Client access').rows.find(function (r) { return same_(r['Client ID'], data.clientId) && same_(r.Email, data.email); });
      if (!row) throw { code: 'NOT_FOUND', message: 'Access entry not found' };
      update_('Client access', row._row, { Status: 'Off', 'Session version': Number(row['Session version'] || 1) + 1 });
    }
    return { ok: true };
  }

  if (action === 'crm.expenses.list') {
    const rows = crmSafeTable_('Expenses').map(function (e, idx) {
      return Object.assign({}, e, { id: e.ID || e['Expense ID'] || ('EXP-' + (idx + 1)), Date: crmDateOnly_(e.Date) });
    });
    return { expenses: rows };
  }

  if (action === 'crm.expenses.add') {
    const id = 'EXP-' + (crmSafeTable_('Expenses').length + 1);
    append_('Expenses', {
      ID: id,
      Date: data.date || crmDateOnly_(new Date()),
      Item: data.item || '',
      Category: data.category || 'Other',
      Amount: Number(data.amount || 0),
      'Quote No': data.quoteNo || '',
      Vendor: data.vendor || '',
      'Paid from': data.paidFrom || '',
      'Repeats monthly': data.repeatsMonthly ? 'Yes' : 'No',
      'GST claimable': data.gstClaimable ? 'Yes' : 'No'
    });
    return { id: id };
  }

  if (action === 'crm.reports.get' || action === 'crm.monthly.list') {
    const payments = table_('Payments').rows.filter(function (p) { return mode_() !== 'Test' || isTest_(p['Quote No']); });
    const expenses = crmSafeTable_('Expenses');
    return { payments: payments, expenses: expenses };
  }

  if (action === 'crm.settings.get') {
    const s = rules_();
    const plans = uniq_(table_('Payment plans').rows.map(function (r) { return r.Plan; })).map(function (n) {
      return {
        name: n,
        payments: planRows_(n).map(function (r) {
          return {
            payment: r.Payment,
            share: Number(r['Share %'] || 0),
            amount: Number(r['Fixed amount'] || 0),
            when: r['Due when'] || '',
            waits: yes_(r['Work waits']) ? 'Yes' : 'No'
          };
        })
      };
    });
    const services = table_('Prices').rows.filter(function (r) { return r['Item ID']; }).map(function (r) {
      return {
        service: r.Service,
        itemId: r['Item ID'],
        name: r.Item,
        billing: r.Billing || 'One-time',
        price: Number(r.Price || 0),
        active: !same_(r.Active, 'No')
      };
    });
    const team = table_('Team').rows.map(function (t) {
      return {
        email: t.Email,
        name: t.Name,
        role: t.Role,
        status: same_(t.Status, 'Active') ? 'Active' : 'Off',
        sessionVersion: Number(t['Session version'] || 1)
      };
    });
    let sysRows = crmSafeTable_('Systems');
    if (!sysRows.length) sysRows = crmDefaultSystems_();
    const systems = sysRows.map(function (sy) {
      return {
        key: String(sy.Key || ''),
        name: String(sy.Name || ''),
        menuGroup: String(sy['Menu group'] || 'Work'),
        route: String(sy.Route || '/crm'),
        status: sy.Status === 'Off' ? 'Off' : (sy.Status === 'Test' ? 'Test' : 'On'),
        roles: String(sy.Roles || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean)
      };
    });
    return {
      mode: mode_(),
      normalPlan: s['Normal payment plan'] || 'Standard',
      defaultGst: num_('Default GST %', 0),
      freeDiscount: num_('Discount needs a reason above %', 10),
      largestDiscount: num_('Largest discount %', 30),
      silentDaysAlert: num_('Silent client alert (days)', 10),
      backupEmail: String(s['Backup email'] || ''),
      paymentPlans: plans,
      services: services,
      team: team,
      systems: systems
    };
  }

  if (action === 'crm.settings.save') {
    const allowedKeys = ['normalPlan', 'defaultGst', 'freeDiscount', 'largestDiscount', 'silentDaysAlert', 'backupEmail', 'team', 'services', 'systems', 'paymentPlans'];
    Object.keys(data).forEach(function (k) {
      if (allowedKeys.indexOf(k) < 0) {
        throw { code: 'BAD_INPUT', message: 'Setting field cannot be changed here: ' + k };
      }
    });
    // Validate paymentPlans before modifying any rows
    if (data.paymentPlans !== undefined) {
      if (!Array.isArray(data.paymentPlans) || data.paymentPlans.length === 0) {
        throw { code: 'BAD_INPUT', message: 'At least one payment plan is required' };
      }
      data.paymentPlans.forEach(function (pl) {
        const parts = Array.isArray(pl.payments) ? pl.payments : [];
        if (!pl.name || parts.length === 0) throw { code: 'BAD_INPUT', message: 'Each payment plan needs a name and parts' };
        let shareSum = 0;
        let fixedSum = 0;
        parts.forEach(function (pt) {
          const sh = Number(pt.share || 0);
          const am = Number(pt.amount || 0);
          if (sh < 0 || am < 0 || (sh === 0 && am === 0)) throw { code: 'BAD_INPUT', message: 'Invalid part in plan ' + pl.name };
          shareSum += sh;
          fixedSum += am;
        });
        if (shareSum > 0 && Math.abs(shareSum - 100) > 0.01) {
          throw { code: 'BAD_INPUT', message: 'Shares in ' + pl.name + ' must add up to 100%' };
        }
        if (shareSum === 0 && fixedSum <= 0) {
          throw { code: 'BAD_INPUT', message: 'Fixed amounts in ' + pl.name + ' must be greater than 0' };
        }
      });
    }
    if (data.normalPlan !== undefined) setRule_('Normal payment plan', data.normalPlan);
    if (data.defaultGst !== undefined) setRule_('Default GST %', data.defaultGst);
    if (data.freeDiscount !== undefined) setRule_('Discount needs a reason above %', data.freeDiscount);
    if (data.largestDiscount !== undefined) setRule_('Largest discount %', data.largestDiscount);
    if (data.silentDaysAlert !== undefined) setRule_('Silent client alert (days)', data.silentDaysAlert);
    if (data.backupEmail !== undefined) setRule_('Backup email', data.backupEmail);

    if (Array.isArray(data.team)) {
      const activeOwners = data.team.filter(function (t) { return same_(t.role, 'Owner') && same_(t.status || 'Active', 'Active'); });
      if (activeOwners.length === 0) throw { code: 'BAD_INPUT', message: 'At least one active Owner is required' };
      const existingTeam = table_('Team').rows;
      data.team.forEach(function (t) {
        const hit = existingTeam.find(function (r) { return same_(r.Email, t.email); });
        if (hit) {
          const bump = (!same_(t.status, hit.Status) && same_(t.status, 'Off')) || (t.role && !same_(t.role, hit.Role));
          update_('Team', hit._row, {
            Name: t.name || hit.Name,
            Role: t.role || hit.Role,
            Status: t.status || hit.Status,
            'Session version': bump ? Number(hit['Session version'] || 1) + 1 : Number(hit['Session version'] || 1)
          });
        } else {
          append_('Team', {
            Email: t.email,
            Name: t.name || t.email,
            Role: t.role || 'Sales',
            Status: t.status || 'Active',
            'Session version': 1,
            'Added on': crmDateOnly_(new Date()),
            'Last active': '',
            Notes: ''
          });
        }
      });
    }

    if (Array.isArray(data.services)) {
      const existingPrices = table_('Prices').rows;
      data.services.forEach(function (sv) {
        const hit = existingPrices.find(function (r) { return same_(r['Item ID'], sv.itemId); });
        if (hit) {
          update_('Prices', hit._row, {
            Service: sv.service || hit.Service,
            Item: sv.name || hit.Item,
            Billing: sv.billing || hit.Billing,
            Price: Number(sv.price || 0),
            Active: sv.active === false ? 'No' : 'Yes'
          });
        } else {
          append_('Prices', {
            Service: sv.service || '',
            'Item ID': sv.itemId || '',
            Item: sv.name || '',
            Description: '',
            Price: Number(sv.price || 0),
            Billing: sv.billing || 'One-time',
            Unit: '',
            Includes: '',
            Active: sv.active === false ? 'No' : 'Yes'
          });
        }
      });
    }

    if (Array.isArray(data.systems)) {
      const existingSys = crmSafeTable_('Systems');
      data.systems.forEach(function (sy) {
        const hit = existingSys.find(function (r) { return same_(r.Key, sy.key); });
        const rolesStr = Array.isArray(sy.roles) ? sy.roles.join(',') : String(sy.roles || '');
        if (hit) {
          update_('Systems', hit._row, {
            Name: sy.name || hit.Name,
            'Menu group': sy.menuGroup || hit['Menu group'],
            Route: sy.route || hit.Route,
            Status: sy.status || hit.Status,
            Roles: rolesStr
          });
        } else {
          append_('Systems', {
            Key: sy.key,
            Name: sy.name,
            'Menu group': sy.menuGroup || 'Work',
            Route: sy.route || '/crm',
            Status: sy.status || 'On',
            Roles: rolesStr,
            Version: '1',
            'Last OK': '',
            Notes: ''
          });
        }
      });
    }

    if (Array.isArray(data.paymentPlans)) {
      const sh = book_('Payment plans').getSheetByName('Payment plans');
      const existingPlans = table_('Payment plans').rows;
      const toDelete = existingPlans.map(function (r) { return r._row; }).sort(function (a, b) { return b - a; });
      toDelete.forEach(function (rn) { if (typeof sh.deleteRow === 'function') sh.deleteRow(rn); });
      const flat = [];
      data.paymentPlans.forEach(function (pl) {
        (pl.payments || []).forEach(function (part) {
          flat.push({
            Plan: pl.name,
            Payment: part.payment,
            'Share %': Number(part.share || 0),
            'Fixed amount': Number(part.amount || 0),
            'Due when': part.when || '',
            'Work waits': part.waits || 'Yes'
          });
        });
      });
      if (flat.length) appendMany_('Payment plans', flat);
    }

    crmLogEvent_('settings.saved', '', '', 'Settings updated', { keys: Object.keys(data) });
    return { ok: true };
  }

  if (action === 'crm.team.list') return { team: table_('Team').rows };
  if (action === 'crm.team.save') {
    const existing = table_('Team').rows.find(function (t) { return same_(t.Email, data.email); });
    if (existing) {
      const nextVer = (data.status === 'Off' || (data.role && !same_(data.role, existing.Role)))
        ? Number(existing['Session version'] || 1) + 1
        : Number(existing['Session version'] || 1);
      update_('Team', existing._row, {
        Name: data.name !== undefined ? data.name : existing.Name,
        Role: data.role !== undefined ? data.role : existing.Role,
        Status: data.status !== undefined ? data.status : existing.Status,
        'Session version': nextVer
      });
    } else {
      append_('Team', { Email: data.email, Name: data.name || data.email, Role: data.role || 'Sales', Status: data.status || 'Active', 'Session version': 1, 'Added on': crmDateOnly_(new Date()), 'Last active': '', Notes: '' });
    }
    return { ok: true };
  }

  if (action === 'crm.services.list') return { services: table_('Prices').rows };
  if (action === 'crm.systems.list') return { systems: crmSafeTable_('Systems') };

  throw { code: 'BAD_INPUT', message: 'Unknown action: ' + action };
}

function crmHandleClient_(action, b, actor) {
  const data = b.data || {};
  const cache = CacheService.getScriptCache();

  if (action === 'client.code.request') {
    const email = String(data.email || '').trim().toLowerCase();
    const ip = String(data.ip || 'unknown');
    const eKey = 'otp_lim_e_' + crmHash_(email);
    const iKey = 'otp_lim_i_' + crmHash_(ip);
    const eCnt = Number(cache.get(eKey) || '0');
    const iCnt = Number(cache.get(iKey) || '0');
    if (eCnt >= 5 || iCnt >= 20) throw { code: 'LIMIT', message: 'Too many code requests. Please wait an hour.' };
    cache.put(eKey, String(eCnt + 1), 3600);
    cache.put(iKey, String(iCnt + 1), 3600);

    try {
      if (typeof MailApp !== 'undefined' && typeof MailApp.getRemainingDailyQuota === 'function' && MailApp.getRemainingDailyQuota() < 20) {
        throw { code: 'LIMIT', message: 'Daily email quota is low. Ask the owner for a sign-in link.' };
      }
    } catch (e) {
      if (e && e.code === 'LIMIT') throw e;
    }

    let accessRows = crmSafeTable_('Client access');
    const match = accessRows.find(function (r) { return same_(r.Email, email) && same_(r.Status, 'Active'); });
    if (match) {
      const code = String(Math.floor(100000 + Math.random() * 900000));
      const payload = JSON.stringify({ hash: crmHash_(email + ':' + code), exp: Date.now() + 600000, tries: 0, clientId: match['Client ID'], name: match.Name });
      cache.put('otp_' + crmHash_(email), payload, 600);
      const m = mode_();
      if (m === 'Live') {
        GmailApp.sendEmail(email, 'Your AdsPeek sign-in code: ' + code, 'Your 6-digit code is ' + code + '. Valid for 10 minutes.');
      } else if (m === 'Test') {
        const ownerEmail = PropertiesService.getScriptProperties().getProperty('CRM_OWNER_EMAIL') || user_();
        if (ownerEmail) {
          GmailApp.sendEmail(ownerEmail, '[TEST for ' + email + '] Your AdsPeek sign-in code: ' + code, 'Your 6-digit code is ' + code + '. Valid for 10 minutes.');
        }
      }
      // Copy mode: never send any email
    }
    return { message: 'If this email is registered, a code is on its way.' };
  }

  if (action === 'client.code.verify') {
    const email = String(data.email || '').trim().toLowerCase();
    const code = String(data.code || '').trim();
    const key = 'otp_' + crmHash_(email);
    const raw = cache.get(key);
    if (!raw) throw { code: 'EXPIRED', message: 'Code expired or invalid. Request a new code.' };
    const rec = JSON.parse(raw);
    if (Date.now() > rec.exp) { cache.remove && cache.remove(key); throw { code: 'EXPIRED', message: 'Code expired.' }; }
    if (rec.tries >= 5) throw { code: 'LIMIT', message: 'Too many wrong tries. Request a new code.' };
    if (crmHash_(email + ':' + code) !== rec.hash) {
      rec.tries += 1;
      cache.put(key, JSON.stringify(rec), 600);
      throw { code: 'UNAUTHORISED', message: 'Invalid code' };
    }
    cache.put(key, '', 1);
    return { email: email, clientId: rec.clientId, name: rec.name };
  }

  // Authenticated client actions: clientId comes ONLY from session actor, never data.clientId
  const sessionClientId = String(actor.clientId || '');
  if (!sessionClientId) throw { code: 'UNAUTHORISED', message: 'Sign in required' };
  if (actor.email) {
    const accessRow = crmSafeTable_('Client access').find(function (r) {
      return same_(r['Client ID'], sessionClientId) && same_(r.Email, actor.email);
    });
    if (!accessRow || !same_(accessRow.Status, 'Active')) {
      throw { code: 'UNAUTHORISED', message: 'Your access was turned off' };
    }
  }
  const cRow = table_('Clients').rows.find(function (c) { return same_(c['Client ID'], sessionClientId); });
  if (!cRow) throw { code: 'NOT_FOUND', message: 'Client not found' };
  const myProjects = String(cRow.Projects || '').split(',').map(function (s) { return root_(s.trim()); }).filter(Boolean);

  if (action === 'client.home') {
    const allChecklist = crmSafeTable_('Checklist');
    const stepDefs = crmSafeTable_('Service steps');
    const allDesigns = crmSafeTable_('Design versions');
    const allChanges = crmSafeTable_('Changes');
    const allMessages = crmSafeTable_('Messages');
    const projects = table_('Projects').rows.filter(function (p) { return myProjects.indexOf(root_(p['Quote No'])) >= 0; }).map(function (p) {
      const qNo = p['Quote No'];
      const clientChecklist = allChecklist.filter(function (c) { return same_(c['Quote No'], qNo); }).map(function (c) {
        const def = stepDefs.find(function (s) { return String(s.No) === String(c.No) && crmNormStr_(s.Text) === crmNormStr_(c.Item); });
        return Object.assign(crmStepOut_(c), { Item: (def && def['Client text']) ? def['Client text'] : c.Item });
      });
      return Object.assign({}, p, {
        'Backup owner': p['Backup owner'] || rules_()['Backup email'] || 'Owner',
        'Current launch date': crmDateOnly_(p['Current launch date']),
        'Support ends': crmDateOnly_(p['Support ends']),
        checklist: clientChecklist,
        designs: allDesigns.filter(function (d) { return same_(d['Quote No'], qNo); }),
        changes: allChanges.filter(function (c) { return same_(c['Quote No'], qNo); }),
        messages: allMessages.filter(function (m) { return same_(m['Quote No'], qNo); })
      });
    });
    const payments = table_('Payments').rows.filter(function (p) { return myProjects.indexOf(root_(p['Quote No'])) >= 0 && yes_(p.Agreed); });
    const quotes = table_('Quotes').rows.filter(function (q) { return myProjects.indexOf(root_(q['Quote No'])) >= 0; });
    const contacts = crmSafeTable_('Contacts').filter(function (ct) { return same_(ct['Client ID'], sessionClientId); });
    const clientObj = Object.assign({}, cRow, { clientId: cRow['Client ID'], 'Client since': crmDateOnly_(cRow['Client since']), contacts: contacts });
    return { client: clientObj, projects: projects, payments: payments, quotes: quotes };
  }

  if (action === 'client.todo.sent') {
    const qNo = String(data.quoteNo || '');
    if (myProjects.indexOf(root_(qNo)) < 0) throw { code: 'FORBIDDEN', message: 'Not your project' };
    const item = table_('Checklist').rows.find(function (r) { return same_(r['Quote No'], qNo) && String(r.No) === String(data.no); });
    if (!item) throw { code: 'NOT_FOUND', message: 'Checklist item not found' };
    update_('Checklist', item._row, { Status: 'Sent by client' });
    crmLogEvent_('client.todo.sent', qNo, sessionClientId, 'Client marked #' + data.no + ' sent', {});
    return { status: 'Sent by client' };
  }

  if (action === 'client.design.decide') {
    const qNo = String(data.quoteNo || '');
    if (myProjects.indexOf(root_(qNo)) < 0) throw { code: 'FORBIDDEN', message: 'Not your project' };
    const access = table_('Client access').rows.find(function (r) { return same_(r['Client ID'], sessionClientId) && same_(r.Email, actor.email); });
    if (!access || !same_(access.Level, 'Approver')) throw { code: 'FORBIDDEN', message: 'Only the main approver can approve' };
    const designs = crmSafeTable_('Design versions').filter(function (d) { return same_(d['Quote No'], qNo); });
    const latest = designs[designs.length - 1];
    if (latest) {
      update_('Design versions', latest._row, {
        Status: data.decision === 'approve' ? 'Approved' : 'Changes requested',
        'Client comment': data.comment || '',
        'Decided by': actor.email || '',
        'Decided on': crmDateOnly_(new Date())
      });
    }
    if (data.decision === 'approve') act_(qNo, 'Design approved');
    else act_(qNo, 'Change requested');
    return { ok: true };
  }

  if (action === 'client.request.add') {
    if (data.type === 'Payment claim') {
      const pRow = table_('Payments').rows.find(function (p) { return same_(p['Payment ID'], data.paymentId); });
      if (!pRow || myProjects.indexOf(root_(pRow['Quote No'])) < 0) {
        throw { code: 'FORBIDDEN', message: 'Not your payment' };
      }
      append_('Client requests', {
        Time: crmNowIso_(),
        'Quote No': pRow['Quote No'],
        'Client ID': sessionClientId,
        Type: 'Payment claim',
        Text: String(data.paymentId || '') + ' | ' + String(data.reference || ''),
        Status: 'Open',
        Reply: '',
        'Linked quote': ''
      });
      crmLogEvent_('client.paymentClaim', pRow['Quote No'], sessionClientId, 'Client reported payment ' + data.paymentId, {});
      return { ok: true };
    }
    const qNo = String(data.quoteNo || myProjects[0] || '');
    if (qNo && myProjects.indexOf(root_(qNo)) < 0) throw { code: 'FORBIDDEN', message: 'Not your project' };
    append_('Client requests', {
      Time: crmNowIso_(),
      'Quote No': qNo,
      'Client ID': sessionClientId,
      Type: data.type || 'Request',
      Text: String(data.text || ''),
      Status: 'Open',
      Reply: '',
      'Linked quote': ''
    });
    crmLogEvent_('client.requestAdded', qNo, sessionClientId, 'Client added request', {});
    return { ok: true };
  }

  if (action === 'client.colleague.add') {
    const email = String(data.email || '').trim().toLowerCase();
    const existingCt = crmSafeTable_('Contacts').find(function (c) { return same_(c['Client ID'], sessionClientId) && same_(c.Email, email); });
    if (!existingCt) {
      append_('Contacts', {
        'Client ID': sessionClientId,
        Email: email,
        Name: data.name || '',
        Phone: data.phone || '',
        Role: data.role || 'Colleague',
        'Main approver': 'No',
        Status: 'Active',
        'Added on': crmDateOnly_(new Date()),
        'Added by': actor.email || 'client'
      });
    }
    const existingAcc = crmSafeTable_('Client access').find(function (a) { return same_(a['Client ID'], sessionClientId) && same_(a.Email, email); });
    if (!existingAcc && email) {
      append_('Client access', {
        'Client ID': sessionClientId,
        Email: email,
        Name: data.name || '',
        Level: 'Viewer',
        Status: 'Active',
        'Session version': 1,
        'Added by': actor.email || 'client',
        'Added on': crmDateOnly_(new Date()),
        'Last active': ''
      });
    }
    return { ok: true };
  }

  throw { code: 'BAD_INPUT', message: 'Unknown client action: ' + action };
}

function crmHandleLink_(action, b) {
  const data = b.data || {};
  const token = String(data.token || '');
  if (!token) throw { code: 'UNAUTHORISED', message: 'Missing link token' };
  const hash = crmHash_(token);
  const link = table_('Links').rows.find(function (r) { return r['Link hash'] === hash && (same_(r.Status, 'Active') || same_(r.Status, 'Used')); });
  if (!link) throw { code: 'NOT_FOUND', message: 'Link invalid or expired' };
  const isUsed = same_(link.Status, 'Used');
  if (!isUsed && link['Expires on'] && day_(link['Expires on']) < today_()) throw { code: 'EXPIRED', message: 'This link has expired' };

  const q = quote_(link['Quote No']);
  if (!isUsed && Number(q.Version || 1) !== Number(link.Version || 1)) {
    throw { code: 'CHANGED', message: 'This quote was updated to v' + q.Version };
  }

  if (action === 'link.quote.get') {
    const publicQuote = {
      'Quote No': q['Quote No'],
      Version: Number(q.Version || 1),
      Type: q.Type || 'New',
      'Parent No': q['Parent No'] || '',
      Date: crmDateOnly_(q.Date),
      Status: q.Status || 'Quote sent',
      'Client name': q['Client name'] || '',
      Business: q.Business || '',
      'What the client asked for': q['What the client asked for'] || '',
      'List price': Number(q['List price'] || 0),
      Discount: Number(q.Discount || 0),
      'One-time': Number(q['One-time'] || 0),
      Setup: Number(q.Setup || 0),
      Monthly: Number(q.Monthly || 0),
      'GST %': Number(q['GST %'] || 0),
      'GST amount': Number(q['GST amount'] || 0),
      Total: Number(q.Total || 0),
      Currency: q.Currency || 'INR',
      'Payment plan': q['Payment plan'] || 'Standard',
      'Working days': Number(q['Working days'] || 0),
      'Extra days': Number(q['Extra days'] || 0),
      'Valid until': crmDateOnly_(q['Valid until']),
      'Signed on': crmDateOnly_(q['Signed on']),
      'Signed by': q['Signed by'] || ''
    };
    return {
      status: (isUsed || q['Signed on']) ? 'accepted' : 'active',
      quote: publicQuote,
      items: items_(q['Quote No']),
      payments: table_('Payments').rows.filter(function (p) { return same_(p['Quote No'], q['Quote No']); })
    };
  }

  if (isUsed) throw { code: 'CHANGED', message: 'This quote was already accepted' };

  if (action === 'link.quote.accept') {
    crmTestGuardQuote_(q['Quote No']);
    if (!String(data.name || '').trim() || !data.agreed) throw { code: 'BAD_INPUT', message: 'Type your name and tick the box to accept' };
    const msg = markSigned_(q['Quote No'], data.name + ' (' + (data.email || q.Email) + ')');
    update_('Links', link._row, { Status: 'Used', 'Used on': crmNowIso_() });
    crmLogEvent_('quote.accepted', q['Quote No'], '', 'Accepted via private link', { version: q.Version, by: data.name });
    return { message: msg, version: Number(q.Version || 1) };
  }

  if (action === 'link.quote.askChange') {
    append_('Client requests', {
      Time: crmNowIso_(),
      'Quote No': q['Quote No'],
      'Client ID': '',
      Type: 'Quote change',
      Text: String(data.text || ''),
      Status: 'Open',
      Reply: '',
      'Linked quote': ''
    });
    crmLogEvent_('quote.changeAsked', q['Quote No'], '', 'Client asked for quote change', {});
    return { ok: true };
  }

  throw { code: 'BAD_INPUT', message: 'Unknown link action: ' + action };
}

function crmSetupPreview() {
  const out = crmSetupRun_(true);
  console.log(out.join('\n'));
  return out;
}

function crmSetup() {
  const out = crmSetupRun_(false);
  console.log(out.join('\n'));
  return out;
}

function crmSetupRun_(preview) {
  crmInit_();
  const report = [];
  Object.keys(CRM_NEW_TABS_).forEach(function (tabName) {
    const def = CRM_NEW_TABS_[tabName];
    if (def.book === 'delivery' && !FILES.delivery) {
      report.push('SKIP ' + tabName + ' (DELIVERY_SHEET_ID not set)');
      return;
    }
    const bk = SpreadsheetApp.openById(FILES[def.book]);
    let sh = bk.getSheetByName(tabName);
    if (!sh) {
      report.push((preview ? 'WOULD CREATE tab: ' : 'CREATED tab: ') + tabName);
      if (!preview && typeof bk.insertSheet === 'function') {
        sh = bk.insertSheet(tabName);
        sh.getRange(1, 1, 1, def.head.length).setValues([def.head]);
      }
    } else {
      const existing = sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0].map(function (h) { return String(h).trim(); });
      const missing = def.head.filter(function (h) { return existing.indexOf(h) < 0; });
      if (missing.length) {
        report.push((preview ? 'WOULD ADD columns to ' : 'ADDED columns to ') + tabName + ': ' + missing.join(', '));
        if (!preview) {
          sh.getRange(1, existing.length + 1, 1, missing.length).setValues([missing]);
        }
      }
    }
  });

  if (!preview) {
    try {
      if (table_('Roles').rows.length === 0) {
        appendMany_('Roles', crmDefaultRoles_());
        report.push('SEEDED Roles (' + crmDefaultRoles_().length + ' rows)');
      }
    } catch (e) { report.push('PROBLEM: ' + (e && e.message ? e.message : e)); }

    try {
      if (table_('Systems').rows.length === 0) {
        appendMany_('Systems', crmDefaultSystems_());
        report.push('SEEDED Systems (' + crmDefaultSystems_().length + ' rows)');
      }
    } catch (e) { report.push('PROBLEM: ' + (e && e.message ? e.message : e)); }

    try {
      if (table_('Service steps').rows.length === 0) {
        appendMany_('Service steps', crmDefaultServiceSteps_());
        report.push('SEEDED Service steps (' + crmDefaultServiceSteps_().length + ' rows)');
      }
    } catch (e) { report.push('PROBLEM: ' + (e && e.message ? e.message : e)); }

    try {
      if (table_('Team').rows.length === 0) {
        const ownerEmail = PropertiesService.getScriptProperties().getProperty('CRM_OWNER_EMAIL') || user_();
        append_('Team', { Email: ownerEmail, Name: 'Owner', Role: 'Owner', Status: 'Active', 'Session version': 1, 'Added on': crmDateOnly_(new Date()), 'Last active': '', Notes: 'Initial owner' });
        report.push('SEEDED Team owner: ' + ownerEmail);
      }
    } catch (e) { report.push('PROBLEM: ' + (e && e.message ? e.message : e)); }
  } else {
    report.push('WOULD SEED Roles, Systems, Service steps, and Owner if empty');
  }

  return report;
}

// ---------- existing client import (Prompt 10)
function crmImportRows_() {
  const propId = PropertiesService.getScriptProperties().getProperty('IMPORT_SHEET_ID');
  if (!propId) return [];
  const bk = SpreadsheetApp.openById(propId);
  const sh = bk.getSheets()[0];
  if (!sh) return [];
  return read_(sh).rows;
}

function importPreview() {
  crmInit_();
  const rows = crmImportRows_();
  const existingClients = table_('Clients').rows;
  const out = [];
  rows.forEach(function (r) {
    const confirm = String(r.Confirm || '').trim().toLowerCase();
    const biz = String(r.Business || '').trim();
    if (confirm !== 'yes') {
      out.push({ business: biz, status: 'SKIP', reason: 'Not marked Yes' });
      return;
    }
    if (!biz || !r.Total) {
      out.push({ business: biz, status: 'NEEDS_ANSWER', reason: 'Missing business or total' });
      return;
    }
    const dup = existingClients.some(function (c) { return same_(c.Business, biz); });
    out.push({ business: biz, status: dup ? 'SKIP_EXISTING' : 'ADD' });
  });
  return out;
}

function importRun() {
  crmInit_();
  const rows = crmImportRows_();
  const existingQuotes = table_('Quotes').rows;
  const existingClients = table_('Clients').rows;
  const added = [];
  rows.forEach(function (r, idx) {
    if (String(r.Confirm || '').trim().toLowerCase() !== 'yes') return;
    const biz = String(r.Business || '').trim();
    if (!biz || !r.Total) return;
    const oldNo = 'OLD-' + String(idx + 1).padStart(4, '0');
    if (existingQuotes.some(function (q) { return same_(q['Quote No'], oldNo); })) return;
    const total = Number(r.Total || 0);
    const received = Number(r.Received || 0);
    const balance = Math.max(0, total - received);
    const invNo = String(r['Invoice No'] || '').trim();
    const invNote = invNo ? ('Old invoice ' + invNo + ' (' + crmDateOnly_(r.Date || new Date()) + ')') : '';
    const clientName = r['Client name'] || biz;
    const email = r.Email || '';
    const whatsapp = r.WhatsApp || r.Phone || '';

    append_('Quotes', {
      'Quote No': oldNo,
      Version: 1,
      Type: 'New',
      Date: r.Date || new Date(),
      Status: 'Won',
      'Client name': clientName,
      Business: biz,
      Email: email,
      WhatsApp: whatsapp,
      Total: total,
      'Internal notes': invNote
    });

    if (!existingClients.some(function (c) { return same_(c.Business, biz); })) {
      const cid = 'C-OLD-' + String(idx + 1).padStart(4, '0');
      append_('Clients', {
        'Client ID': cid,
        'Client name': clientName,
        Business: biz,
        Email: email,
        WhatsApp: whatsapp,
        Status: 'Active',
        'Client since': crmDateOnly_(r.Date || new Date()),
        Projects: oldNo,
        Value: total,
        Received: received,
        'Due now': balance,
        Overdue: 0,
        'Still to come': 0
      });
    }

    append_('Projects', {
      'Quote No': oldNo,
      Business: biz,
      Client: clientName,
      Stage: r.Stage || (balance > 0 ? 'Launch' : 'Support'),
      'Waiting on': balance > 0 ? 'Client' : 'Nobody',
      'Next step': balance > 0 ? 'Collect balance' : 'Imported history',
      Services: r.Service || 'Shopify store',
      Owner: r.Owner || ''
    });

    const payId = oldNo + '-1';
    append_('Payments', {
      'Payment ID': payId,
      'Quote No': oldNo,
      Business: biz,
      Payment: 'Imported balance',
      'Share %': 100,
      Amount: total,
      'Due when': 'Imported',
      'Due date': crmDateOnly_(r.Date || new Date()),
      'Work waits': 'No',
      Received: received,
      Balance: balance,
      Status: balance <= 0 ? 'Paid' : (received > 0 ? 'Part received' : 'Due now'),
      Agreed: 'Yes',
      'Invoice No': invNo
    });

    if (received > 0) {
      append_('Receipts', {
        Date: r.Date || new Date(),
        'Payment ID': payId,
        'Quote No': oldNo,
        Amount: received,
        Method: r.Method || 'Imported',
        Reference: invNo || oldNo,
        'Invoice No': invNo,
        'Recorded by': user_(),
        'Recorded on': new Date()
      });
    }

    if (invNo) {
      append_('Invoices', {
        'Invoice No': invNo,
        Date: r.Date || new Date(),
        'Quote No': oldNo,
        Type: 'History',
        Client: biz,
        Email: email,
        Total: total,
        'Amount paid': received,
        Balance: balance,
        Status: balance <= 0 ? 'Paid' : 'Part paid'
      });
    }
    added.push(oldNo);
  });
  if (typeof reconcile_ === 'function') {
    const bad = reconcile_();
    if (bad && bad.length) throw new Error('Reconcile mismatch: ' + bad.join('; '));
  }
  return added;
}

function importUndo() {
  crmInit_();
  let n = 0;
  table_('Quotes').rows.filter(function (q) { return /^OLD-/.test(String(q['Quote No'])); }).forEach(function (q) {
    update_('Quotes', q._row, { Status: 'Off' });
    n++;
  });
  table_('Clients').rows.filter(function (c) { return /^C-OLD-/.test(String(c['Client ID'])); }).forEach(function (c) {
    update_('Clients', c._row, { Status: 'Off' });
  });
  table_('Projects').rows.filter(function (p) { return /^OLD-/.test(String(p['Quote No'])); }).forEach(function (p) {
    update_('Projects', p._row, { Stage: 'Closed', 'Next step': 'Off' });
  });
  table_('Payments').rows.filter(function (p) { return /^OLD-/.test(String(p['Quote No'])); }).forEach(function (p) {
    update_('Payments', p._row, { Status: 'Off' });
  });
  table_('Invoices').rows.filter(function (i) { return /^OLD-/.test(String(i['Quote No'])); }).forEach(function (i) {
    update_('Invoices', i._row, { Status: 'Off' });
  });
  return n + ' imported quotes marked Off';
}
