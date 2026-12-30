"use client";

import { primary } from "./ui";

export default function PrintButton() {
  return <button type="button" onClick={() => window.print()} className={`${primary} mb-8 print:hidden`}>Print or save as PDF</button>;
}
