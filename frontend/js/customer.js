// ── CUSTOMER PAGES ──

async function loadCustomerPage(page) {
  setActiveNav(page);
  const content = document.getElementById('page-content');
  content.innerHTML = '<div class="empty-state"><div class="es-icon">⏳</div><p>Loading...</p></div>';

  if (page === 'browse')     await renderBrowse();
  else if (page === 'mybookings') await renderMyBookings();
}

// ── BROWSE CARS ──
async function renderBrowse() {
  setPage('Browse Available Cars');
  const res  = await apiGetCars({ available: 'true' });
  const cars = res.data.data || [];

  document.getElementById('page-content').innerHTML = `
    <div class="card">
      <div class="card-head">
        <span class="card-title">Available Cars (${cars.length})</span>
      </div>
      ${cars.length === 0
        ? '<div class="empty-state"><div class="es-icon">🚗</div><p>No cars available right now. Check back soon!</p></div>'
        : `<div class="car-grid">${cars.map(custCarCard).join('')}</div>`
      }
    </div>
  `;
}

function custCarCard(car) {
  return `
    <div class="car-card">
      <div class="car-emoji">${carEmoji(car.type)}</div>
      <div class="car-name">${car.name}</div>
      <div class="car-meta">${car.type} · ${car.seats} seats · ${car.fuelType} · ${car.color}</div>
      <div class="car-footer">
        <span class="car-price">${formatPrice(car.pricePerHour)}/hr</span>
        ${badgeHtml(car.status)}
      </div>
      <div class="car-meta" style="margin-top:6px;font-family:monospace">${car.numberPlate}</div>
      <div class="car-actions">
        <button class="btn btn-primary btn-sm" onclick="openBookModal('${car.id}','${car.name}','${car.pricePerHour}')">Book Now</button>
        <button class="btn btn-sm" onclick="openCarDetails('${car.id}')">Details</button>
      </div>
    </div>`;
}

// ── CAR DETAILS MODAL ──
async function openCarDetails(carId) {
  const res  = await apiGetCars({ available: 'true' });
  const car  = (res.data.data || []).find(c => c.id === carId);
  if (!car) { toast('Car details not found', 'error'); return; }

  openModal('Car Details', `
    <div style="text-align:center;font-size:4rem;padding:1rem 0">${carEmoji(car.type)}</div>
    <div class="info-row"><span class="ik">Name</span><span class="iv">${car.name}</span></div>
    <div class="info-row"><span class="ik">Type</span><span class="iv">${car.type}</span></div>
    <div class="info-row"><span class="ik">Seats</span><span class="iv">${car.seats} persons</span></div>
    <div class="info-row"><span class="ik">Fuel</span><span class="iv">${car.fuelType}</span></div>
    <div class="info-row"><span class="ik">Color</span><span class="iv">${car.color}</span></div>
    <div class="info-row"><span class="ik">Number Plate</span><span class="iv" style="font-family:monospace">${car.numberPlate}</span></div>
    <div class="info-row"><span class="ik">Rate</span><span class="iv" style="color:var(--navy2);font-size:1.1rem">${formatPrice(car.pricePerHour)}/hr</span></div>
    <button class="btn btn-primary" style="width:100%;margin-top:1rem"
      onclick="closeModal();openBookModal('${car.id}','${car.name}','${car.pricePerHour}')">
      Book This Car
    </button>
  `);
}

// ── BOOK CAR MODAL ──
function openBookModal(carId, carName, pricePerHourStr) {
  const pricePerHour = parseFloat(pricePerHourStr);
  openModal('Book — ' + carName, `
    <div class="info-row"><span class="ik">Car</span><span class="iv">${carName}</span></div>
    <div class="info-row" style="margin-bottom:1rem"><span class="ik">Rate</span><span class="iv" style="color:var(--navy2)">${formatPrice(pricePerHour)}/hr</span></div>

    <div class="field">
      <label>Pickup / Destination</label>
      <input id="b-dest" placeholder="e.g. Pune to Mumbai">
    </div>

    <div class="field">
      <label>Rental Duration</label>
      <div class="range-wrap">
        <input type="range" id="b-hours" min="1" max="72" value="4" step="1"
          oninput="updateBookPrice(${pricePerHour})">
        <div class="range-labels"><span>1 hr</span><span>72 hrs</span></div>
        <div class="range-val" id="b-hours-display">4 hours</div>
      </div>
    </div>

    <div class="price-box">
      <div class="pb-label">Estimated Total</div>
      <div class="pb-amount" id="b-total">${formatPrice(pricePerHour * 4)}</div>
      <div class="pb-sub" id="b-calc">${formatPrice(pricePerHour)}/hr × 4 hours</div>
    </div>

    <button class="btn btn-primary" style="width:100%;margin-top:1rem"
      onclick="submitBooking('${carId}',${pricePerHour})">Confirm Booking</button>
  `);
}

function updateBookPrice(rate) {
  const h = parseInt(document.getElementById('b-hours').value) || 1;
  document.getElementById('b-hours-display').textContent = h + (h === 1 ? ' hour' : ' hours');
  document.getElementById('b-total').textContent = formatPrice(rate * h);
  document.getElementById('b-calc').textContent  = formatPrice(rate) + '/hr × ' + h + ' hours';
}

async function submitBooking(carId, pricePerHour) {
  const dest  = document.getElementById('b-dest').value.trim();
  const hours = parseInt(document.getElementById('b-hours').value) || 4;
  if (!dest) { toast('Please enter a destination', 'error'); return; }

  const res = await apiCreateBooking({ carId, destination: dest, hours });
  if (!res.ok) { toast(res.data.message || 'Booking failed', 'error'); return; }

  const booking = res.data.data;
  closeModal();
  toast(`Booked! ${hours}h for ${formatPrice(booking.totalPrice)}`);
  loadCustomerPage('mybookings');
}

// ── MY BOOKINGS ──
async function renderMyBookings() {
  setPage('My Bookings');
  const res      = await apiGetBookings();
  const bookings = res.data.data || [];

  document.getElementById('page-content').innerHTML = `
    <div class="card">
      <div class="card-head">
        <span class="card-title">My Bookings (${bookings.length})</span>
      </div>
      ${bookings.length === 0
        ? `<div class="empty-state">
            <div class="es-icon">📭</div>
            <p>No bookings yet.</p>
            <button class="btn btn-primary" style="margin-top:1rem" onclick="loadCustomerPage('browse')">Browse Cars →</button>
           </div>`
        : `<div class="table-wrap"><table>
            <thead><tr><th>Car</th><th>Destination</th><th>Duration</th><th>Total</th><th>Started</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>${bookings.map(b => `
              <tr>
                <td><b>${b.carName}</b></td>
                <td>${b.destination}</td>
                <td>${b.hours}h</td>
                <td style="font-weight:600;color:var(--navy2)">${formatPrice(b.totalPrice)}</td>
                <td style="font-size:.8rem;color:var(--text3)">${b.startTime}</td>
                <td>${badgeHtml(b.status)}</td>
                <td>
                  ${b.status === 'ACTIVE' ? `
                    <div style="display:flex;gap:6px;flex-wrap:wrap">
                      <button class="btn btn-sm btn-gold" onclick="openExtendModal('${b.id}','${b.carName}','${b.pricePerHour}','${b.hours}','${b.totalPrice}')">Extend</button>
                      <button class="btn btn-sm" onclick="openDestModal('${b.id}','${b.destination}')">📍 Edit Dest.</button>
                      <button class="btn btn-sm btn-red" onclick="cancelMyBooking('${b.id}')">Cancel</button>
                    </div>` : '—'}
                </td>
              </tr>`).join('')}
            </tbody>
          </table></div>`
      }
    </div>
  `;
}

// ── EXTEND RENTAL ──
function openExtendModal(bookingId, carName, ratePerHourStr, currentHoursStr, currentTotalStr) {
  const ratePerHour = parseFloat(ratePerHourStr);
  const currentHours = parseInt(currentHoursStr);
  const currentTotal = parseFloat(currentTotalStr);
  openModal('Extend Rental — ' + carName, `
    <div class="info-row"><span class="ik">Current Duration</span><span class="iv">${currentHours} hours</span></div>
    <div class="info-row" style="margin-bottom:1rem"><span class="ik">Paid So Far</span><span class="iv">${formatPrice(currentTotal)}</span></div>

    <div class="field">
      <label>Extra Hours to Add</label>
      <div class="range-wrap">
        <input type="range" id="ext-hours" min="1" max="24" value="2" step="1"
          oninput="updateExtPrice(${ratePerHour},${currentTotal})">
        <div class="range-labels"><span>+1 hr</span><span>+24 hrs</span></div>
        <div class="range-val" id="ext-hours-display">+2 hours</div>
      </div>
    </div>

    <div class="price-box">
      <div class="pb-label">New Total Price</div>
      <div class="pb-amount" id="ext-new-total">${formatPrice(currentTotal + ratePerHour * 2)}</div>
      <div class="pb-sub" id="ext-calc">Was ${formatPrice(currentTotal)} + ${formatPrice(ratePerHour * 2)} extra</div>
    </div>

    <button class="btn btn-gold" style="width:100%;margin-top:1rem;color:var(--navy);font-weight:600"
      onclick="submitExtend('${bookingId}',${ratePerHour},${currentTotal})">Confirm Extension</button>
  `);
}

function updateExtPrice(rate, currentTotal) {
  const extra = parseInt(document.getElementById('ext-hours').value) || 1;
  document.getElementById('ext-hours-display').textContent = '+' + extra + (extra === 1 ? ' hour' : ' hours');
  document.getElementById('ext-new-total').textContent = formatPrice(currentTotal + rate * extra);
  document.getElementById('ext-calc').textContent = `Was ${formatPrice(currentTotal)} + ${formatPrice(rate * extra)} extra`;
}

async function submitExtend(bookingId, rate, currentTotal) {
  const extra = parseInt(document.getElementById('ext-hours').value) || 1;
  const res   = await apiExtendBooking(bookingId, extra);
  if (!res.ok) { toast(res.data.message || 'Extension failed', 'error'); return; }
  closeModal();
  toast(`Rental extended by ${extra}h! New total: ${formatPrice(res.data.data.totalPrice)}`);
  loadCustomerPage('mybookings');
}

// ── EDIT DESTINATION ──
function openDestModal(bookingId, currentDest) {
  openModal('Update Destination', `
    <div class="field">
      <label>New Destination</label>
      <input id="new-dest" value="${currentDest}" placeholder="e.g. Pune to Nashik">
    </div>
    <button class="btn btn-primary" style="width:100%;margin-top:12px"
      onclick="submitDestination('${bookingId}')">Update Destination</button>
  `);
}

async function submitDestination(bookingId) {
  const dest = document.getElementById('new-dest').value.trim();
  if (!dest) { toast('Enter a destination', 'error'); return; }
  const res = await apiUpdateDestination(bookingId, dest);
  if (!res.ok) { toast(res.data.message || 'Update failed', 'error'); return; }
  closeModal();
  toast('Destination updated to: ' + dest);
  loadCustomerPage('mybookings');
}

// ── CANCEL BOOKING ──
async function cancelMyBooking(bookingId) {
  if (!confirm('Cancel this booking? The car will be released.')) return;
  const res = await apiCancelBooking(bookingId);
  if (!res.ok) { toast(res.data.message || 'Cancel failed', 'error'); return; }
  toast('Booking cancelled.');
  loadCustomerPage('mybookings');
}
