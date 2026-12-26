"use client";
import { useEffect, useState } from "react";
import { isTodayBankHoliday } from "@/lib/bankHolidays";

export default function BankHolidayNote() {
  // Checked after mount so a page built on another day can't show a stale note
  const [show, setShow] = useState(false);
  useEffect(() => setShow(isTodayBankHoliday()), []);

  if (!show) return null;

  return (
    <p className="w-full max-w-md mx-auto mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-center text-sm text-amber-200">
      🏦 Bank holiday today: opening times may differ
    </p>
  );
}
