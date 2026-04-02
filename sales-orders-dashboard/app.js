const salesOrders = [
  {
    orderId: "SO-1001",
    orderDate: "2026-03-01",
    customer: "Northwind Traders",
    region: "North America",
    salesRep: "Alicia Gomez",
    status: "Fulfilled",
    channel: "Direct",
    amount: 18250,
  },
  {
    orderId: "SO-1002",
    orderDate: "2026-03-02",
    customer: "Blue Horizon Retail",
    region: "Europe",
    salesRep: "Daniel Park",
    status: "Processing",
    channel: "Partner",
    amount: 12400,
  },
  {
    orderId: "SO-1003",
    orderDate: "2026-03-03",
    customer: "Sunrise Hotels Group",
    region: "APAC",
    salesRep: "Iris Chen",
    status: "Fulfilled",
    channel: "Direct",
    amount: 22150,
  },
  {
    orderId: "SO-1004",
    orderDate: "2026-03-05",
    customer: "Atlas Industrial",
    region: "North America",
    salesRep: "Marcus Reed",
    status: "Pending",
    channel: "Online",
    amount: 9800,
  },
  {
    orderId: "SO-1005",
    orderDate: "2026-03-07",
    customer: "Valley Medical Supplies",
    region: "Europe",
    salesRep: "Daniel Park",
    status: "Fulfilled",
    channel: "Partner",
    amount: 27600,
  },
  {
    orderId: "SO-1006",
    orderDate: "2026-03-08",
    customer: "Lighthouse Logistics",
    region: "LATAM",
    salesRep: "Camila Rivera",
    status: "Cancelled",
    channel: "Online",
    amount: 5600,
  },
  {
    orderId: "SO-1007",
    orderDate: "2026-03-10",
    customer: "Metro Office Systems",
    region: "North America",
    salesRep: "Alicia Gomez",
    status: "Processing",
    channel: "Direct",
    amount: 15420,
  },
  {
    orderId: "SO-1008",
    orderDate: "2026-03-11",
    customer: "Aurora Fashion Co.",
    region: "APAC",
    salesRep: "Iris Chen",
    status: "Pending",
    channel: "Online",
    amount: 11280,
  },
  {
    orderId: "SO-1009",
    orderDate: "2026-03-13",
    customer: "Central Food Distribution",
    region: "Europe",
    salesRep: "Daniel Park",
    status: "Fulfilled",
    channel: "Partner",
    amount: 34110,
  },
  {
    orderId: "SO-1010",
    orderDate: "2026-03-14",
    customer: "Pacific Components",
    region: "APAC",
    salesRep: "Iris Chen",
    status: "Processing",
    channel: "Direct",
    amount: 17790,
  },
  {
    orderId: "SO-1011",
    orderDate: "2026-03-15",
    customer: "Sterling Home Goods",
    region: "North America",
    salesRep: "Marcus Reed",
    status: "Fulfilled",
    channel: "Online",
    amount: 21450,
  },
  {
    orderId: "SO-1012",
    orderDate: "2026-03-17",
    customer: "Orchid Energy",
    region: "LATAM",
    salesRep: "Camila Rivera",
    status: "Pending",
    channel: "Partner",
    amount: 8990,
  },
];

const state = {
  sortKey: "orderDate",
  sortDirection: "desc",
  searchText: "",
  status: "All",
  region: "All",
  startDate: "",
  endDate: "",
};

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);

const formatDate = (dateString) =>
  new Date(`${dateString}T00:00:00`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

const dom = {
  searchInput: document.getElementById("searchInput"),
  statusFilter: document.getElementById("statusFilter"),
  regionFilter: document.getElementById("regionFilter"),
  startDateFilter: document.getElementById("startDateFilter"),
  endDateFilter: document.getElementById("endDateFilter"),
  resetFilters: document.getElementById("resetFilters"),
  kpiRevenue: document.getElementById("kpiRevenue"),
  kpiOrders: document.getElementById("kpiOrders"),
  kpiAov: document.getElementById("kpiAov"),
  kpiFulfillment: document.getElementById("kpiFulfillment"),
  ordersTableBody: document.getElementById("ordersTableBody"),
  resultCount: document.getElementById("resultCount"),
  regionBars: document.getElementById("regionBars"),
  chartSubtitle: document.getElementById("chartSubtitle"),
};

function uniqueValues(list, field) {
  return [...new Set(list.map((entry) => entry[field]))].sort((a, b) =>
    a.localeCompare(b),
  );
}

function populateFilterOptions() {
  uniqueValues(salesOrders, "status").forEach((status) => {
    const option = document.createElement("option");
    option.value = status;
    option.textContent = status;
    dom.statusFilter.append(option);
  });

  uniqueValues(salesOrders, "region").forEach((region) => {
    const option = document.createElement("option");
    option.value = region;
    option.textContent = region;
    dom.regionFilter.append(option);
  });
}

function matchesFilters(order) {
  const haystack = `${order.orderId} ${order.customer} ${order.salesRep}`.toLowerCase();
  const searchMatch = haystack.includes(state.searchText.toLowerCase());
  const statusMatch = state.status === "All" || order.status === state.status;
  const regionMatch = state.region === "All" || order.region === state.region;
  const startDateMatch = !state.startDate || order.orderDate >= state.startDate;
  const endDateMatch = !state.endDate || order.orderDate <= state.endDate;

  return (
    searchMatch &&
    statusMatch &&
    regionMatch &&
    startDateMatch &&
    endDateMatch
  );
}

function sortOrders(orders) {
  const sorted = [...orders].sort((a, b) => {
    const direction = state.sortDirection === "asc" ? 1 : -1;
    const aValue = a[state.sortKey];
    const bValue = b[state.sortKey];

    if (typeof aValue === "number" && typeof bValue === "number") {
      return (aValue - bValue) * direction;
    }

    return String(aValue).localeCompare(String(bValue)) * direction;
  });

  return sorted;
}

function getFilteredOrders() {
  return sortOrders(salesOrders.filter(matchesFilters));
}

function renderKpis(filteredOrders) {
  const totalRevenue = filteredOrders.reduce(
    (sum, order) => sum + order.amount,
    0,
  );
  const totalOrders = filteredOrders.length;
  const averageOrderValue = totalOrders === 0 ? 0 : totalRevenue / totalOrders;
  const fulfilledOrders = filteredOrders.filter(
    (order) => order.status === "Fulfilled",
  ).length;
  const fulfillmentRate =
    totalOrders === 0 ? 0 : (fulfilledOrders / totalOrders) * 100;

  dom.kpiRevenue.textContent = formatCurrency(totalRevenue);
  dom.kpiOrders.textContent = totalOrders.toString();
  dom.kpiAov.textContent = formatCurrency(averageOrderValue);
  dom.kpiFulfillment.textContent = `${fulfillmentRate.toFixed(1)}%`;
}

function renderRegionBars(filteredOrders) {
  const totalsByRegion = filteredOrders.reduce((map, order) => {
    const runningTotal = map.get(order.region) || 0;
    map.set(order.region, runningTotal + order.amount);
    return map;
  }, new Map());

  const regionRows = [...totalsByRegion.entries()].sort((a, b) => b[1] - a[1]);
  const maxValue = regionRows.length > 0 ? regionRows[0][1] : 0;

  dom.regionBars.innerHTML = "";

  if (regionRows.length === 0) {
    const emptyState = document.createElement("p");
    emptyState.className = "empty-state";
    emptyState.textContent = "No revenue data available for this filter set.";
    dom.regionBars.append(emptyState);
    return;
  }

  regionRows.forEach(([region, revenue]) => {
    const row = document.createElement("div");
    row.className = "bar-row";

    const label = document.createElement("span");
    label.className = "bar-label";
    label.textContent = region;

    const track = document.createElement("div");
    track.className = "bar-track";

    const bar = document.createElement("div");
    bar.className = "bar-fill";
    bar.style.width = `${(revenue / maxValue) * 100}%`;

    const value = document.createElement("span");
    value.className = "bar-value";
    value.textContent = formatCurrency(revenue);

    track.append(bar);
    row.append(label, track, value);
    dom.regionBars.append(row);
  });
}

function renderTable(filteredOrders) {
  dom.ordersTableBody.innerHTML = "";

  if (filteredOrders.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 8;
    cell.className = "empty-cell";
    cell.textContent = "No matching sales orders found.";
    row.append(cell);
    dom.ordersTableBody.append(row);
    dom.resultCount.textContent = "0 results";
    return;
  }

  filteredOrders.forEach((order) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${order.orderId}</td>
      <td>${formatDate(order.orderDate)}</td>
      <td>${order.customer}</td>
      <td>${order.region}</td>
      <td>${order.salesRep}</td>
      <td><span class="status-badge status-${order.status.toLowerCase()}">${order.status}</span></td>
      <td>${order.channel}</td>
      <td class="amount">${formatCurrency(order.amount)}</td>
    `;
    dom.ordersTableBody.append(row);
  });

  dom.resultCount.textContent = `${filteredOrders.length} result${
    filteredOrders.length === 1 ? "" : "s"
  }`;
}

function renderSortIndicators() {
  document.querySelectorAll("thead button[data-sort]").forEach((button) => {
    const key = button.getAttribute("data-sort");
    const isActive = key === state.sortKey;
    const arrow = isActive ? (state.sortDirection === "asc" ? " ↑" : " ↓") : "";
    button.textContent = `${button.textContent.replace(/ [↑↓]$/, "")}${arrow}`;
    button.setAttribute("aria-sort", isActive ? state.sortDirection : "none");
  });
}

function renderDashboard() {
  const filteredOrders = getFilteredOrders();
  renderKpis(filteredOrders);
  renderRegionBars(filteredOrders);
  renderTable(filteredOrders);
  renderSortIndicators();
  dom.chartSubtitle.textContent = `Based on ${filteredOrders.length} currently filtered order${
    filteredOrders.length === 1 ? "" : "s"
  }`;
}

function resetFilters() {
  state.searchText = "";
  state.status = "All";
  state.region = "All";
  state.startDate = "";
  state.endDate = "";

  dom.searchInput.value = "";
  dom.statusFilter.value = "All";
  dom.regionFilter.value = "All";
  dom.startDateFilter.value = "";
  dom.endDateFilter.value = "";

  renderDashboard();
}

function attachEventListeners() {
  dom.searchInput.addEventListener("input", (event) => {
    state.searchText = event.target.value.trim();
    renderDashboard();
  });

  dom.statusFilter.addEventListener("change", (event) => {
    state.status = event.target.value;
    renderDashboard();
  });

  dom.regionFilter.addEventListener("change", (event) => {
    state.region = event.target.value;
    renderDashboard();
  });

  dom.startDateFilter.addEventListener("change", (event) => {
    state.startDate = event.target.value;
    renderDashboard();
  });

  dom.endDateFilter.addEventListener("change", (event) => {
    state.endDate = event.target.value;
    renderDashboard();
  });

  dom.resetFilters.addEventListener("click", resetFilters);

  document.querySelectorAll("thead button[data-sort]").forEach((button) => {
    button.addEventListener("click", () => {
      const nextSortKey = button.getAttribute("data-sort");

      if (state.sortKey === nextSortKey) {
        state.sortDirection = state.sortDirection === "asc" ? "desc" : "asc";
      } else {
        state.sortKey = nextSortKey;
        state.sortDirection = "asc";
      }

      renderDashboard();
    });
  });
}

function init() {
  populateFilterOptions();
  attachEventListeners();
  renderDashboard();
}

init();
