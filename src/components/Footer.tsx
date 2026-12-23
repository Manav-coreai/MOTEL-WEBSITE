export function Footer() {
  return (
    <footer className="border-t border-[#2A2722] bg-[#141412]">
      <div className="max-w-[1320px] mx-auto px-6 lg:px-10 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-3">
          <p className="font-display text-xl font-medium text-[#F4F1EA]">
            Pinehaven
          </p>
          <p className="text-sm text-[#B5AFA4] leading-relaxed">
            Five-Star Boutique Hotel &amp; Motor Lodge combining quiet limestone suites with effortless roadside sanctuary.
          </p>
        </div>

        <div className="space-y-2.5 text-sm">
          <p className="text-xs font-medium text-[#C8A46B]">Property Address</p>
          <p className="text-[#B5AFA4]">418 Cedar Ridge Road</p>
          <p className="text-[#B5AFA4]">Highway 9 · North Basin</p>
          <p className="font-mono text-xs text-[#F4F1EA] tabular-nums pt-1">
            +1 (530) 555-0194
          </p>
        </div>

        <div className="space-y-2.5 text-sm">
          <p className="text-xs font-medium text-[#C8A46B]">Check-in &amp; Dining</p>
          <p className="text-[#B5AFA4]">Check-in: 15:00 (24/7 Digital Key)</p>
          <p className="text-[#B5AFA4]">Check-out: 11:00</p>
          <p className="text-[#B5AFA4]">Diner &amp; Espresso: 07:00 – 23:00</p>
        </div>

        <div className="space-y-2.5 text-sm">
          <p className="text-xs font-medium text-[#C8A46B]">Explore</p>
          <nav aria-label="Footer Navigation" className="flex flex-col gap-2 text-[#B5AFA4]">
            <a href="#spaces" className="hover:text-[#F4F1EA] transition-colors">
              Rooms &amp; Event Spaces
            </a>
            <a href="#spatial-plan-3d" className="hover:text-[#F4F1EA] transition-colors">
              3D Architectural Plan
            </a>
            <a href="#services" className="hover:text-[#F4F1EA] transition-colors">
              Guest Services &amp; Dining
            </a>
            <a href="#whats-new" className="hover:text-[#F4F1EA] transition-colors">
              What&apos;s New
            </a>
            <a href="#estimator" className="hover:text-[#F4F1EA] transition-colors">
              Availability Estimator
            </a>
          </nav>
        </div>
      </div>

      <div className="border-t border-[#2A2722]">
        <div className="max-w-[1320px] mx-auto px-6 lg:px-10 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#B5AFA4]">
          <p>© 2026 Pinehaven Hotel &amp; Motor Lodge. All rights reserved.</p>
          <p>EV Fast Charging · Dog-Friendly Ground Court · Open Year-Round</p>
        </div>
      </div>
    </footer>
  );
}
