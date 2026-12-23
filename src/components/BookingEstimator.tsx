import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Minus,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ADDONS,
  BookingDraft,
  ReservationRecord,
  SPACES,
  calculateNights,
  computeAvailability,
} from '../data/hospitalityData';
import { FadeInBlock, TextReveal } from './MotionPrimitives';

const STORAGE_KEY = 'pinehaven_reservations_v1';
const TAX_RATE = 0.115;

interface EstimatorContentProps {
  draft: BookingDraft;
  onUpdateDraft: (patch: Partial<BookingDraft>) => void;
  savedReservations: ReservationRecord[];
  onSaveReservation: (record: ReservationRecord) => void;
  onClearReservations: () => void;
  inDrawer?: boolean;
  onCloseDrawer?: () => void;
}

function EstimatorBody({
  draft,
  onUpdateDraft,
  savedReservations,
  onSaveReservation,
  onClearReservations,
  inDrawer = false,
  onCloseDrawer,
}: EstimatorContentProps) {
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [latestConfirmation, setLatestConfirmation] =
    useState<ReservationRecord | null>(null);
  const [showSavedList, setShowSavedList] = useState(false);

  const selectedSpace = useMemo(
    () => SPACES.find((s) => s.id === draft.spaceId) ?? SPACES[0],
    [draft.spaceId]
  );

  const nights = calculateNights(draft.checkIn, draft.checkOut);
  const effectiveUnits = Math.max(0, nights);
  const totalGuests = draft.adults + draft.children;
  const capacityExceeded = totalGuests > selectedSpace.maxGuests;

  const availability = useMemo(
    () => computeAvailability(selectedSpace, draft.checkIn, draft.checkOut),
    [selectedSpace, draft.checkIn, draft.checkOut]
  );

  const baseRoomCost = selectedSpace.rate * effectiveUnits;

  const activeAddons = useMemo(() => {
    return ADDONS.filter((addon) => draft.addonIds.includes(addon.id)).map(
      (addon) => ({
        id: addon.id,
        name: addon.name,
        cost:
          addon.billing === 'per_night'
            ? addon.price * effectiveUnits
            : addon.price,
      })
    );
  }, [draft.addonIds, effectiveUnits]);

  const addonsTotal = activeAddons.reduce((sum, item) => sum + item.cost, 0);
  const subtotal = baseRoomCost + addonsTotal;
  const taxes = Math.round(subtotal * TAX_RATE);
  const grandTotal = subtotal + taxes;

  const toggleAddon = (addonId: string) => {
    const exists = draft.addonIds.includes(addonId);
    const next = exists
      ? draft.addonIds.filter((id) => id !== addonId)
      : [...draft.addonIds, addonId];
    onUpdateDraft({ addonIds: next });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const errors: string[] = [];

    if (nights <= 0) {
      errors.push('Check-out date must be at least one day after check-in.');
    }
    if (!availability.isAvailable) {
      errors.push('Selected dates are unavailable for this space. Adjust dates or choose another room.');
    }
    if (capacityExceeded) {
      errors.push(
        `${selectedSpace.name} accommodates up to ${selectedSpace.maxGuests} guests.`
      );
    }
    if (guestName.trim().length < 2) {
      errors.push('Enter your full name for the reservation hold.');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail.trim())) {
      errors.push('Enter a valid email address for your confirmation.');
    }
    if (guestPhone.trim().replace(/\D/g, '').length < 7) {
      errors.push('Enter a valid contact phone number.');
    }

    if (errors.length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors([]);
    const code = `PH-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    const record: ReservationRecord = {
      confirmationCode: code,
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      guestName: guestName.trim(),
      guestEmail: guestEmail.trim(),
      guestPhone: guestPhone.trim(),
      notes: notes.trim(),
      checkIn: draft.checkIn,
      checkOut: draft.checkOut,
      nights,
      adults: draft.adults,
      children: draft.children,
      spaceId: selectedSpace.id,
      spaceName: selectedSpace.name,
      addons: activeAddons,
      subtotal,
      taxes,
      total: grandTotal,
    };

    onSaveReservation(record);
    setLatestConfirmation(record);
  };

  return (
    <div className="space-y-8">
      {inDrawer && (
        <div className="flex items-center justify-between pb-4 border-b border-[#2A2722]">
          <div>
            <p className="text-xs font-medium text-[#C8A46B]">Live Estimator</p>
            <h3 className="font-display text-2xl font-medium text-[#F4F1EA]">
              Availability &amp; Stay Calculator
            </h3>
          </div>
          <button
            type="button"
            onClick={onCloseDrawer}
            aria-label="Close booking estimator drawer"
            className="w-10 h-10 inline-flex items-center justify-center rounded-md border border-[#2A2722] text-[#F4F1EA] hover:bg-[#1C1B18] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {latestConfirmation ? (
        <div className="bg-[#141412] border border-[#C8A46B] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex items-start justify-between gap-4 border-b border-[#2A2722] pb-5">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#74B492]">
                <CheckCircle2 className="w-4 h-4" />
                <span>Reservation Hold Confirmed</span>
              </div>
              <h4 className="font-display text-2xl font-medium text-[#F4F1EA]">
                Confirmation #{latestConfirmation.confirmationCode}
              </h4>
              <p className="text-sm text-[#B5AFA4]">
                Confirmation summary saved locally for {latestConfirmation.guestName} ({latestConfirmation.guestEmail}).
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-xs text-[#B5AFA4]">Space / Wing</dt>
              <dd className="font-medium text-[#F4F1EA]">{latestConfirmation.spaceName}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#B5AFA4]">Dates</dt>
              <dd className="font-mono tabular-nums text-[#F4F1EA]">
                {latestConfirmation.checkIn} to {latestConfirmation.checkOut} ({latestConfirmation.nights}{' '}
                {latestConfirmation.nights === 1 ? 'night' : 'nights'})
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#B5AFA4]">Party Size</dt>
              <dd className="font-mono tabular-nums text-[#F4F1EA]">
                {latestConfirmation.adults} Adults · {latestConfirmation.children} Children
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#B5AFA4]">Estimated Total (incl. tax)</dt>
              <dd className="font-mono tabular-nums font-medium text-[#C8A46B]">
                ${latestConfirmation.total.toLocaleString()}
              </dd>
            </div>
          </dl>

          <div className="pt-4 border-t border-[#2A2722] flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setLatestConfirmation(null)}
              className="px-5 py-2.5 text-sm font-medium text-[#0B0B0A] bg-[#C8A46B] hover:bg-[#D8B77F] rounded-md transition-colors cursor-pointer"
            >
              Calculate Another Stay
            </button>
            <button
              type="button"
              onClick={() => {
                setLatestConfirmation(null);
                setShowSavedList(true);
              }}
              className="px-4 py-2.5 text-sm font-medium text-[#F4F1EA] border border-[#2A2722] bg-[#1C1B18] hover:border-[#C8A46B] rounded-md transition-colors cursor-pointer"
            >
              View Saved Inquiries ({savedReservations.length})
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className={`grid grid-cols-1 ${inDrawer ? '' : 'lg:grid-cols-12'} gap-8 items-start`}
        >
          {/* Left Configuration Column */}
          <div className={`${inDrawer ? '' : 'lg:col-span-7'} space-y-6`}>
            {/* Dates & Guests */}
            <div className="bg-[#141412] border border-[#2A2722] rounded-xl p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between gap-4">
                <h4 className="font-display text-lg font-medium text-[#F4F1EA]">
                  01. Dates, Space &amp; Party Size
                </h4>
                <span className="font-mono text-xs text-[#C8A46B] tabular-nums">
                  {nights > 0
                    ? `${nights} ${selectedSpace.rateUnit === 'day' ? 'days' : nights === 1 ? 'night' : 'nights'}`
                    : 'Invalid dates'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-[#B5AFA4]">Check-in</span>
                  <input
                    type="date"
                    value={draft.checkIn}
                    onChange={(e) => onUpdateDraft({ checkIn: e.target.value })}
                    className="h-11 px-3.5 bg-[#0B0B0A] border border-[#2A2722] rounded-md text-sm font-mono tabular-nums text-[#F4F1EA] focus:outline-none focus:border-[#C8A46B]"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-[#B5AFA4]">Check-out</span>
                  <input
                    type="date"
                    value={draft.checkOut}
                    onChange={(e) => onUpdateDraft({ checkOut: e.target.value })}
                    className="h-11 px-3.5 bg-[#0B0B0A] border border-[#2A2722] rounded-md text-sm font-mono tabular-nums text-[#F4F1EA] focus:outline-none focus:border-[#C8A46B]"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-[#B5AFA4]">
                  Suite, Motor Bay, or Event Pavilion
                </span>
                <select
                  value={draft.spaceId}
                  onChange={(e) => onUpdateDraft({ spaceId: e.target.value })}
                  className="h-11 px-3.5 bg-[#0B0B0A] border border-[#2A2722] rounded-md text-sm text-[#F4F1EA] focus:outline-none focus:border-[#C8A46B]"
                >
                  {SPACES.map((space) => (
                    <option key={space.id} value={space.id}>
                      {space.categoryLabel} — {space.name} (${space.rate}/{space.rateUnit}, max{' '}
                      {space.maxGuests})
                    </option>
                  ))}
                </select>
              </label>

              {/* Explicit Availability Status Bar */}
              <div
                className={`flex items-center justify-between gap-3 px-4 py-3 rounded-lg border text-xs sm:text-sm ${
                  availability.isAvailable && !capacityExceeded
                    ? 'bg-[#0B0B0A] border-[#74B492]/45 text-[#74B492]'
                    : 'bg-[#0B0B0A] border-[#D49B54] text-[#D49B54]'
                }`}
              >
                <div className="flex items-center gap-2 font-medium">
                  {availability.isAvailable && !capacityExceeded ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  )}
                  <span>
                    {capacityExceeded
                      ? `Capacity exceeded: max ${selectedSpace.maxGuests} guests for ${selectedSpace.name}`
                      : availability.statusText}
                  </span>
                </div>
                <span className="font-mono text-xs tabular-nums shrink-0 text-[#B5AFA4]">
                  {selectedSpace.sqft} sq ft
                </span>
              </div>

              {/* Guest Steppers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div className="flex items-center justify-between bg-[#0B0B0A] border border-[#2A2722] rounded-md px-3.5 py-2.5">
                  <div>
                    <p className="text-xs font-medium text-[#F4F1EA]">Adults</p>
                    <p className="text-[11px] text-[#B5AFA4]">Ages 13+</p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      aria-label="Decrease adults"
                      onClick={() =>
                        onUpdateDraft({ adults: Math.max(1, draft.adults - 1) })
                      }
                      className="w-8 h-8 inline-flex items-center justify-center rounded border border-[#2A2722] text-[#F4F1EA] hover:bg-[#1C1B18] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-mono text-sm w-6 text-center tabular-nums text-[#F4F1EA]">
                      {draft.adults}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase adults"
                      onClick={() =>
                        onUpdateDraft({
                          adults: Math.min(selectedSpace.maxGuests, draft.adults + 1),
                        })
                      }
                      className="w-8 h-8 inline-flex items-center justify-center rounded border border-[#2A2722] text-[#F4F1EA] hover:bg-[#1C1B18] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between bg-[#0B0B0A] border border-[#2A2722] rounded-md px-3.5 py-2.5">
                  <div>
                    <p className="text-xs font-medium text-[#F4F1EA]">Children</p>
                    <p className="text-[11px] text-[#B5AFA4]">Ages 0–12</p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      aria-label="Decrease children"
                      onClick={() =>
                        onUpdateDraft({ children: Math.max(0, draft.children - 1) })
                      }
                      className="w-8 h-8 inline-flex items-center justify-center rounded border border-[#2A2722] text-[#F4F1EA] hover:bg-[#1C1B18] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-mono text-sm w-6 text-center tabular-nums text-[#F4F1EA]">
                      {draft.children}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase children"
                      onClick={() =>
                        onUpdateDraft({
                          children: Math.min(
                            Math.max(0, selectedSpace.maxGuests - draft.adults),
                            draft.children + 1
                          ),
                        })
                      }
                      className="w-8 h-8 inline-flex items-center justify-center rounded border border-[#2A2722] text-[#F4F1EA] hover:bg-[#1C1B18] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Optional Add-ons */}
            <div className="bg-[#141412] border border-[#2A2722] rounded-xl p-5 sm:p-6 space-y-4">
              <h4 className="font-display text-lg font-medium text-[#F4F1EA]">
                02. Guest Services &amp; Stay Add-ons
              </h4>
              <div className="divide-y divide-[#2A2722]">
                {ADDONS.map((addon) => {
                  const checked = draft.addonIds.includes(addon.id);
                  return (
                    <label
                      key={addon.id}
                      className="py-3.5 flex items-start justify-between gap-4 cursor-pointer"
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAddon(addon.id)}
                          className="mt-1 w-4 h-4 accent-[#C8A46B] rounded cursor-pointer"
                        />
                        <div className="space-y-0.5">
                          <p className="text-sm font-medium text-[#F4F1EA]">
                            {addon.name}
                          </p>
                          <p className="text-xs text-[#B5AFA4]">{addon.description}</p>
                        </div>
                      </div>
                      <span className="font-mono text-xs font-medium text-[#C8A46B] tabular-nums whitespace-nowrap shrink-0">
                        +${addon.price}
                        {addon.billing === 'per_night' ? '/night' : ' flat'}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Live Receipt + Contact Hold Form */}
          <div className={`${inDrawer ? '' : 'lg:col-span-5'} space-y-6`}>
            <div className="bg-[#141412] border border-[#2A2722] rounded-xl p-5 sm:p-6 space-y-5">
              <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-[#2A2722]">
                <div>
                  <p className="text-xs text-[#B5AFA4]">Estimated Summary</p>
                  <h4 className="font-display text-xl font-medium text-[#F4F1EA]">
                    {selectedSpace.name}
                  </h4>
                </div>
                <span className="font-mono text-xs text-[#C8A46B] tabular-nums">
                  {selectedSpace.wing}
                </span>
              </div>

              <dl className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#B5AFA4]">
                    ${selectedSpace.rate} × {effectiveUnits}{' '}
                    {selectedSpace.rateUnit === 'day'
                      ? 'day(s)'
                      : effectiveUnits === 1
                        ? 'night'
                        : 'nights'}
                  </dt>
                  <dd className="font-mono tabular-nums text-[#F4F1EA]">
                    ${baseRoomCost.toLocaleString()}
                  </dd>
                </div>

                {activeAddons.map((addon) => (
                  <div
                    key={addon.id}
                    className="flex items-center justify-between gap-4 text-xs sm:text-sm"
                  >
                    <dt className="text-[#B5AFA4]">{addon.name}</dt>
                    <dd className="font-mono tabular-nums text-[#F4F1EA]">
                      ${addon.cost.toLocaleString()}
                    </dd>
                  </div>
                ))}

                <div className="flex items-center justify-between gap-4 pt-2 border-t border-[#2A2722]">
                  <dt className="text-[#B5AFA4]">Lodging &amp; Municipal Tax (11.5%)</dt>
                  <dd className="font-mono tabular-nums text-[#F4F1EA]">
                    ${taxes.toLocaleString()}
                  </dd>
                </div>

                <div className="flex items-baseline justify-between gap-4 pt-3 border-t border-[#2A2722]">
                  <dt className="font-medium text-[#F4F1EA]">Estimated Total</dt>
                  <dd className="font-mono text-2xl font-medium tabular-nums text-[#C8A46B]">
                    ${grandTotal.toLocaleString()}
                  </dd>
                </div>
              </dl>

              {/* Guest Hold Form */}
              <div className="pt-4 border-t border-[#2A2722] space-y-4">
                <h5 className="text-xs font-medium text-[#C8A46B]">
                  03. Reserve Hold or Request Event Proposal
                </h5>

                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="Full Name"
                    aria-label="Full Name"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    className="w-full h-11 px-3.5 bg-[#0B0B0A] border border-[#2A2722] rounded-md text-sm text-[#F4F1EA] placeholder:text-[#8A8479] focus:outline-none focus:border-[#C8A46B]"
                  />
                  <input
                    type="email"
                    placeholder="Email Address"
                    aria-label="Email Address"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    className="w-full h-11 px-3.5 bg-[#0B0B0A] border border-[#2A2722] rounded-md text-sm text-[#F4F1EA] placeholder:text-[#8A8479] focus:outline-none focus:border-[#C8A46B]"
                  />
                  <input
                    type="tel"
                    placeholder="Phone Number"
                    aria-label="Phone Number"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    className="w-full h-11 px-3.5 bg-[#0B0B0A] border border-[#2A2722] rounded-md text-sm text-[#F4F1EA] placeholder:text-[#8A8479] focus:outline-none focus:border-[#C8A46B]"
                  />
                  <textarea
                    rows={2}
                    placeholder="Arrival time, EV stall note, or event seating requests (optional)"
                    aria-label="Arrival or event notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full p-3.5 bg-[#0B0B0A] border border-[#2A2722] rounded-md text-sm text-[#F4F1EA] placeholder:text-[#8A8479] focus:outline-none focus:border-[#C8A46B] resize-none"
                  />
                </div>

                {formErrors.length > 0 && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-lg bg-[#0B0B0A] border border-[#D49B54] text-xs text-[#F4F1EA] space-y-1"
                  >
                    {formErrors.map((err) => (
                      <p key={err} className="flex items-start gap-2">
                        <AlertCircle className="w-3.5 h-3.5 text-[#D49B54] shrink-0 mt-0.5" />
                        <span>{err}</span>
                      </p>
                    ))}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full h-12 px-5 text-sm font-medium text-[#0B0B0A] bg-[#C8A46B] hover:bg-[#D8B77F] transition-colors rounded-md cursor-pointer"
                >
                  Confirm Availability Hold · ${grandTotal.toLocaleString()}
                </button>
              </div>
            </div>

            {savedReservations.length > 0 && (
              <div className="bg-[#141412] border border-[#2A2722] rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => setShowSavedList((prev) => !prev)}
                    className="text-xs font-medium text-[#F4F1EA] hover:text-[#C8A46B] cursor-pointer"
                  >
                    {showSavedList
                      ? 'Hide Saved Inquiries'
                      : `View Saved Inquiries (${savedReservations.length})`}
                  </button>
                  <button
                    type="button"
                    onClick={onClearReservations}
                    aria-label="Clear saved inquiries"
                    className="inline-flex items-center gap-1 text-xs text-[#B5AFA4] hover:text-[#F4F1EA] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear</span>
                  </button>
                </div>

                {showSavedList && (
                  <ul className="divide-y divide-[#2A2722] pt-1">
                    {savedReservations.map((item) => (
                      <li
                        key={item.confirmationCode}
                        className="py-2.5 flex items-center justify-between gap-4 text-xs"
                      >
                        <div>
                          <p className="font-medium text-[#F4F1EA]">
                            #{item.confirmationCode} · {item.spaceName}
                          </p>
                          <p className="font-mono text-[#B5AFA4] tabular-nums">
                            {item.checkIn} → {item.checkOut}
                          </p>
                        </div>
                        <span className="font-mono font-medium text-[#C8A46B] tabular-nums">
                          ${item.total.toLocaleString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </form>
      )}
    </div>
  );
}

interface BookingEstimatorSectionProps {
  draft: BookingDraft;
  onUpdateDraft: (patch: Partial<BookingDraft>) => void;
  isDrawerOpen: boolean;
  onCloseDrawer: () => void;
}

export function BookingEstimator({
  draft,
  onUpdateDraft,
  isDrawerOpen,
  onCloseDrawer,
}: BookingEstimatorSectionProps) {
  const [savedReservations, setSavedReservations] = useState<ReservationRecord[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as ReservationRecord[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedReservations));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [savedReservations]);

  const handleSaveReservation = (record: ReservationRecord) => {
    setSavedReservations((prev) => [record, ...prev]);
  };

  const handleClearReservations = () => {
    setSavedReservations([]);
  };

  return (
    <>
      <section
        id="estimator"
        className="py-20 lg:py-28 px-6 lg:px-10 max-w-[1320px] mx-auto border-t border-[#2A2722]"
      >
        <div className="max-w-2xl space-y-4 mb-12">
          <FadeInBlock>
            <p className="text-xs font-medium text-[#C8A46B] tracking-wide">
              Live Booking &amp; Availability Estimator
            </p>
          </FadeInBlock>
          <TextReveal
            as="h2"
            text="Check open suites, add services, and calculate your exact stay."
            className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-medium leading-[1.12] tracking-tight text-[#F4F1EA] text-balance"
          />
        </div>

        <EstimatorBody
          draft={draft}
          onUpdateDraft={onUpdateDraft}
          savedReservations={savedReservations}
          onSaveReservation={handleSaveReservation}
          onClearReservations={handleClearReservations}
        />
      </section>

      {/* Slide-over Quick Estimator Drawer */}
      <AnimatePresence>
        {isDrawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseDrawer}
              className="fixed inset-0 bg-[#0B0B0A]/75 backdrop-blur-xs"
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Booking and Availability Estimator"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full max-w-2xl bg-[#0B0B0A] h-full overflow-y-auto border-l border-[#2A2722] p-6 sm:p-10"
            >
              <EstimatorBody
                draft={draft}
                onUpdateDraft={onUpdateDraft}
                savedReservations={savedReservations}
                onSaveReservation={handleSaveReservation}
                onClearReservations={handleClearReservations}
                inDrawer
                onCloseDrawer={onCloseDrawer}
              />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
