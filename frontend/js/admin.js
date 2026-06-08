// ── ADMIN PAGES ──

async function loadAdminPage(page) {
  setActiveNav(page);
  const content = document.getElementById('page-content');
  content.innerHTML = '<div class="empty-state"><div class="es-icon">⏳</div><p>Loading...</p></div>';

  if (page === 'dashboard') await renderAdminDashboard();
  else if (page === 'fleet')    await renderAdminFleet();
  else if (page === 'bookings') await renderAdminBookings();
  else if (page === 'revenue')  await renderAdminRevenue();
}

// ── DASHBOARD ──
async function renderAdminDashboard() {
  setPage('Dashboard');
  const [carsRes, bookRes] = await Promise.all([apiGetCars({ adminId: getUser().id }), apiGetBookings()]);
  const cars     = carsRes.data.data || [];
  const bookings = bookRes.data.data || [];

  const avail    = cars.filter(c => c.status === 'AVAILABLE').length;
  const booked   = cars.filter(c => c.status === 'BOOKED').length;
  const revenue  = bookings.filter(b => b.status === 'COMPLETED').reduce((s, b) => s + b.totalPrice, 0);
  const active   = bookings.filter(b => b.status === 'ACTIVE').length;

  document.getElementById('page-content').innerHTML = `
    <div class="stat-grid">
      <div class="stat-card">
        <div class="sc-label">Total Cars</div>
        <div class="sc-value">${cars.length}</div>
        <div class="sc-sub">In your fleet</div>
      </div>
      <div class="stat-card sc-green">
        <div class="sc-label">Available</div>
        <div class="sc-value">${avail}</div>
        <div class="sc-sub">Ready to rent</div>
      </div>
      <div class="stat-card sc-amber">
        <div class="sc-label">Currently Booked</div>
        <div class="sc-value">${booked}</div>
        <div class="sc-sub">On road</div>
      </div>
      <div class="stat-card sc-gold">
        <div class="sc-label">Total Revenue</div>
        <div class="sc-value">${formatPrice(revenue)}</div>
        <div class="sc-sub">Completed trips</div>
      </div>
    </div>

    <div class="card">
      <div class="card-head">
        <span class="card-title">Recent Bookings</span>
        <button class="btn btn-sm" onclick="loadAdminPage('bookings')">View All →</button>
      </div>
      ${bookings.length === 0
        ? '<div class="empty-state"><div class="es-icon">📋</div><p>No bookings yet for your fleet.</p></div>'
        : `<div class="table-wrap"><table>
            <thead><tr><th>Customer</th><th>Car</th><th>Destination</th><th>Hours</th><th>Amount</th><th>Status</th></tr></thead>
            <tbody>${bookings.slice(0, 6).map(b => `
              <tr>
                <td>${b.customerName}</td>
                <td>${b.carName}</td>
                <td>${b.destination}</td>
                <td>${b.hours}h</td>
                <td style="font-weight:600">${formatPrice(b.totalPrice)}</td>
                <td>${badgeHtml(b.status)}</td>
              </tr>`).join('')}
            </tbody>
          </table></div>`
      }
    </div>

    <div class="card">
      <div class="card-head">
        <span class="card-title">Your Fleet</span>
        <button class="btn btn-primary btn-sm" onclick="loadAdminPage('fleet')">Manage Fleet →</button>
      </div>
      ${cars.length === 0
        ? '<div class="empty-state"><div class="es-icon">🚗</div><p>No cars yet. Add your first car!</p></div>'
        : `<div class="car-grid">${cars.slice(0, 4).map(adminCarCard).join('')}</div>`
      }
    </div>
  `;
}

// ── FLEET ──
async function renderAdminFleet() {
  setPage('Manage Fleet', `<button class="btn btn-primary" onclick="openAddCarModal()">+ Add Car</button>`);
  const res  = await apiGetCars({ adminId: getUser().id });
  const cars = res.data.data || [];

  document.getElementById('page-content').innerHTML = `
    <div class="card">
      <div class="card-head">
        <span class="card-title">Fleet (${cars.length} cars)</span>
        <button class="btn btn-primary" onclick="openAddCarModal()">+ Add Car</button>
      </div>
      ${cars.length === 0
        ? '<div class="empty-state"><div class="es-icon">🚗</div><p>No cars in your fleet. Add your first car!</p></div>'
        : `<div class="car-grid">${cars.map(adminCarCard).join('')}</div>`
      }
    </div>
  `;
}

function adminCarCard(car) {
  return `
    <div class="car-card" id="car-${car.id}">
      <div class="car-emoji">${carEmoji(car.type)}</div>
      <div class="car-name">${car.name}</div>
      <div class="car-meta">${car.type} · ${car.seats} seats · ${car.fuelType} · ${car.color}</div>
      <div class="car-footer">
        <span class="car-price">${formatPrice(car.pricePerHour)}/hr</span>
        ${badgeHtml(car.status)}
      </div>
      <div class="car-meta" style="margin-top:6px;font-family:monospace">${car.numberPlate}</div>
      <div class="car-actions">
        <button class="btn btn-sm" onclick="openEditCarModal('${car.id}')">✏️ Edit</button>
        <button class="btn btn-sm btn-gold" onclick="quickStatus('${car.id}','${car.status}')">${car.status === 'AVAILABLE' ? '🔴 Mark Booked' : '🟢 Mark Available'}</button>
        <button class="btn btn-sm btn-red" onclick="deleteCar('${car.id}')">🗑 Remove</button>
      </div>
    </div>`;
}

// ── ADD CAR MODAL ──
function openAddCarModal() {
  openModal('Add New Car', `
    <div class="form-row">
      <div class="field"><label>Car Name</label><input id="m-name" placeholder="e.g. Maruti Swift"></div>
      <div class="field"><label>Type</label>
        <select id="m-type">
          <option value="HATCHBACK">Hatchback</option><option value="SEDAN">Sedan</option>
          <option value="SUV">SUV</option><option value="LUXURY">Luxury</option>
          <option value="VAN">Van</option><option value="PICKUP">Pickup</option>
        </select>
      </div>
    </div>
    <div class="form-row">
      <div class="field"><label>Seats</label><input id="m-seats" type="number" value="5" min="2" max="15"></div>
      <div class="field"><label>Fuel Type</label>
        <select id="m-fuel">
          <option value="PETROL">Petrol</option><option value="DIESEL">Diesel</option>
          <option value="ELECTRIC">Electric</option><option value="CNG">CNG</option>
        </select>
      </div>
    </div>
    <div class="form-row">
      <div class="field"><label>Price Per Hour (₹)</label><input id="m-price" type="number" value="1000" min="100"></div>
      <div class="field"><label>Color</label><input id="m-color" placeholder="White"></div>
    </div>
    <div class="field"><label>Number Plate</label><input id="m-plate" placeholder="MH12-AB1234"></div>
    <button class="btn btn-primary" style="width:100%;margin-top:14px" onclick="submitAddCar()">Add Car to Fleet</button>
  `);
}

async function submitAddCar() {
  const name  = document.getElementById('m-name').value.trim();
  const price = parseFloat(document.getElementById('m-price').value);
  if (!name || !price) { toast('Enter valid name and price', 'error'); return; }

  const res = await apiAddCar({
    name,
    type:         document.getElementById('m-type').value,
    seats:        parseInt(document.getElementById('m-seats').value),
    fuelType:     document.getElementById('m-fuel').value,
    pricePerHour: price,
    color:        document.getElementById('m-color').value || 'White',
    numberPlate:  document.getElementById('m-plate').value || '—'
  });

  if (!res.ok) { toast(res.data.message || 'Failed to add car', 'error'); return; }
  closeModal();
  toast(`${name} added to fleet!`);
  loadAdminPage('fleet');
}

// ── EDIT CAR MODAL ──
async function openEditCarModal(carId) {
  const res = await apiGetCars({ adminId: getUser().id });
  const car = (res.data.data || []).find(c => c.id === carId);
  if (!car) { toast('Car not found', 'error'); return; }

  openModal('Edit — ' + car.name, `
    <div class="form-row">
      <div class="field"><label>Car Name</label><input id="m-name" value="${car.name}"></div>
      <div class="field"><label>Type</label>
        <select id="m-type">
          ${['HATCHBACK','SEDAN','SUV','LUXURY','VAN','PICKUP'].map(t =>
            `<option value="${t}" ${car.type===t?'selected':''}>${t[0]+t.slice(1).toLowerCase()}</option>`).join('')}
        </select>
      </div>
    </div>
    <div class="form-row">
      <div class="field"><label>Seats</label><input id="m-seats" type="number" value="${car.seats}"></div>
      <div class="field"><label>Fuel Type</label>
        <select id="m-fuel">
          ${['PETROL','DIESEL','ELECTRIC','CNG'].map(f =>
            `<option value="${f}" ${car.fuelType===f?'selected':''}>${f[0]+f.slice(1).toLowerCase()}</option>`).join('')}
        </select>
      </div>
    </div>
    <div class="form-row">
      <div class="field"><label>Price Per Hour (₹)</label><input id="m-price" type="number" value="${car.pricePerHour}"></div>
      <div class="field"><label>Color</label><input id="m-color" value="${car.color}"></div>
    </div>
    <div class="form-row">
      <div class="field"><label>Number Plate</label><input id="m-plate" value="${car.numberPlate}"></div>
      <div class="field"><label>Status</label>
        <select id="m-status">
          ${['AVAILABLE','BOOKED','MAINTENANCE'].map(s =>
            `<option value="${s}" ${car.status===s?'selected':''}>${s[0]+s.slice(1).toLowerCase()}</option>`).join('')}
        </select>
      </div>
    </div>
    <button class="btn btn-primary" style="width:100%;margin-top:14px" onclick="submitEditCar('${carId}')">Save Changes</button>
  `);
}

async function submitEditCar(carId) {
  const res = await apiUpdateCar(carId, {
    name:         document.getElementById('m-name').value.trim(),
    type:         document.getElementById('m-type').value,
    seats:        parseInt(document.getElementById('m-seats').value),
    fuelType:     document.getElementById('m-fuel').value,
    pricePerHour: parseFloat(document.getElementById('m-price').value),
    color:        document.getElementById('m-color').value,
    numberPlate:  document.getElementById('m-plate').value,
    status:       document.getElementById('m-status').value
  });
  if (!res.ok) { toast(res.data.message || 'Update failed', 'error'); return; }
  closeModal(); toast('Car updated!');
  loadAdminPage('fleet');
}

async function quickStatus(carId, currentStatus) {
  const newStatus = currentStatus === 'AVAILABLE' ? 'BOOKED' : 'AVAILABLE';
  const res = await apiUpdateCar(carId, { status: newStatus });
  if (!res.ok) { toast(res.data.message || 'Update failed', 'error'); return; }
  toast('Status updated to ' + newStatus.toLowerCase());
  loadAdminPage('fleet');
}

async function deleteCar(carId) {
  if (!confirm('Remove this car from your fleet?')) return;
  const res = await apiDeleteCar(carId);
  if (!res.ok) { toast(res.data.message || 'Cannot remove', 'error'); return; }
  toast('Car removed');
  loadAdminPage('fleet');
}

// ── BOOKINGS ──
async function renderAdminBookings() {
  setPage('Bookings');
  const res = await apiGetBookings();
  const bookings = res.data.data || [];

  document.getElementById('page-content').innerHTML = `
    <div class="card">
      <div class="card-head">
        <span class="card-title">All Bookings (${bookings.length})</span>
      </div>
      ${bookings.length === 0
        ? '<div class="empty-state"><div class="es-icon">📋</div><p>No bookings for your fleet yet.</p></div>'
        : `<div class="table-wrap"><table>
            <thead><tr><th>ID</th><th>Customer</th><th>Car</th><th>Destination</th><th>Hours</th><th>Total</th><th>Started</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>${bookings.map(b => `
              <tr>
                <td style="font-family:monospace;font-size:.78rem">${b.id}</td>
                <td>${b.customerName}</td>
                <td>${b.carName}</td>
                <td>${b.destination}</td>
                <td>${b.hours}h</td>
                <td style="font-weight:600">${formatPrice(b.totalPrice)}</td>
                <td style="font-size:.8rem;color:var(--text3)">${b.startTime}</td>
                <td>${badgeHtml(b.status)}</td>
                <td>
                  ${b.status === 'ACTIVE'
                    ? `<button class="btn btn-sm btn-green" onclick="completeBooking('${b.id}')">✓ Complete</button>`
                    : '—'}
                </td>
              </tr>`).join('')}
            </tbody>
          </table></div>`
      }
    </div>
  `;
}

async function completeBooking(id) {
  const res = await apiCompleteBooking(id);
  if (!res.ok) { toast(res.data.message || 'Failed', 'error'); return; }
  toast('Booking completed! Car returned to fleet.');
  loadAdminPage('bookings');
}

// ── REVENUE ──
async function renderAdminRevenue() {
  setPage('Revenue Report');
  const res      = await apiGetBookings();
  const bookings = res.data.data || [];

  const total     = bookings.reduce((s, b) => s + b.totalPrice, 0);
  const completed = bookings.filter(b => b.status === 'COMPLETED');
  const active    = bookings.filter(b => b.status === 'ACTIVE');
  const cancelled = bookings.filter(b => b.status === 'CANCELLED');
  const compRev   = completed.reduce((s, b) => s + b.totalPrice, 0);
  const activeRev = active.reduce((s, b) => s + b.totalPrice, 0);

  document.getElementById('page-content').innerHTML = `
    <div class="stat-grid" style="grid-template-columns:repeat(3,minmax(0,1fr))">
      <div class="stat-card sc-gold">
        <div class="sc-label">Total Revenue</div>
        <div class="sc-value">${formatPrice(total)}</div>
        <div class="sc-sub">All time</div>
      </div>
      <div class="stat-card sc-green">
        <div class="sc-label">Completed</div>
        <div class="sc-value">${completed.length}</div>
        <div class="sc-sub">${formatPrice(compRev)} earned</div>
      </div>
      <div class="stat-card sc-blue">
        <div class="sc-label">Active</div>
        <div class="sc-value">${active.length}</div>
        <div class="sc-sub">${formatPrice(activeRev)} pending</div>
      </div>
    </div>

    <div class="card">
      <div class="card-head"><span class="card-title">Booking Revenue Breakdown</span></div>
      ${bookings.length === 0
        ? '<div class="empty-state"><div class="es-icon">💰</div><p>No revenue data yet.</p></div>'
        : `<div class="table-wrap"><table>
            <thead><tr><th>Booking ID</th><th>Customer</th><th>Car</th><th>Hours</th><th>Rate/hr</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>${bookings.map(b => `
              <tr>
                <td style="font-family:monospace;font-size:.78rem">${b.id}</td>
                <td>${b.customerName}</td>
                <td>${b.carName}</td>
                <td>${b.hours}h</td>
                <td>${formatPrice(b.pricePerHour)}/hr</td>
                <td style="font-weight:600">${formatPrice(b.totalPrice)}</td>
                <td>${badgeHtml(b.status)}</td>
              </tr>`).join('')}
            </tbody>
          </table></div>`
      }
    </div>
  `;
}
