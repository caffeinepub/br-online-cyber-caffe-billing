import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { Download, FileImage, Printer, X } from "lucide-react";
import { useRef } from "react";
import type { Bill } from "../backend.d";

const STORE = {
  name: "Br. Online Cyber Caffe",
  address: "Opposite of DC office, Silangi Chock, Pin 784509",
  phone: "9864053949",
  email: "sansubasu34@gmail.com",
  upiId: "sansubasu34@gmail.com",
};

interface Props {
  open: boolean;
  onClose: () => void;
  bill: Bill | null;
}

export default function ReceiptModal({ open, onClose, bill }: Props) {
  const receiptRef = useRef<HTMLDivElement>(null);

  if (!bill) return null;

  const total = Number(bill.total);
  const upiString = `upi://pay?pa=${encodeURIComponent(STORE.upiId)}&pn=${encodeURIComponent(STORE.name)}&am=${total}&cu=INR`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(upiString)}`;
  const filename = `receipt-bill-${String(bill.id)}`;

  const captureCanvas = async () => {
    if (!receiptRef.current) return null;
    return html2canvas(receiptRef.current, {
      scale: 3,
      useCORS: true,
      backgroundColor: "#ffffff",
    });
  };

  const handleDownloadJPG = async () => {
    const canvas = await captureCanvas();
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `${filename}.jpg`;
    link.href = canvas.toDataURL("image/jpeg", 0.95);
    link.click();
  };

  const handleDownloadPDF = async () => {
    const canvas = await captureCanvas();
    if (!canvas) return;
    // 4x6 inches in points (1 inch = 72 pt)
    const pdfW = 4 * 72;
    const pdfH = 6 * 72;
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "pt",
      format: [pdfW, pdfH],
    });
    const imgData = canvas.toDataURL("image/jpeg", 0.95);
    // Scale image to fit within 4x6 with small margin
    const margin = 10;
    const drawW = pdfW - margin * 2;
    const drawH = (canvas.height / canvas.width) * drawW;
    pdf.addImage(imgData, "JPEG", margin, margin, drawW, drawH);
    pdf.save(`${filename}.pdf`);
  };

  const handlePrint = () => {
    const content = receiptRef.current?.innerHTML;
    if (!content) return;
    const printWindow = window.open("", "_blank", "width=500,height=700");
    if (!printWindow) return;
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Receipt - Bill #${String(bill.id)}</title>
          <style>
            @page { size: 4in 6in; margin: 0.18in 0.2in; }
            * { box-sizing: border-box; margin: 0; padding: 0; }
            html, body { width: 4in; height: 6in; font-family: 'Segoe UI', system-ui, sans-serif; color: #1F2A33; font-size: 11px; }
            .receipt { width: 100%; }
            .store-name { font-size: 15px; font-weight: 800; text-align: center; margin-bottom: 2px; }
            .store-meta { font-size: 9.5px; text-align: center; color: #6B7A86; line-height: 1.5; margin-bottom: 4px; }
            .bill-no { font-size: 9.5px; text-align: center; color: #6B7A86; margin-bottom: 2px; }
            .divider-dashed { border: none; border-top: 1px dashed #ccc; margin: 8px 0; }
            table { width: 100%; border-collapse: collapse; font-size: 10px; }
            th { text-align: left; padding: 4px 3px; border-bottom: 1px solid #ddd; font-weight: 600; color: #6B7A86; font-size: 9.5px; }
            th:nth-child(2) { text-align: center; }
            th:nth-child(3), th:nth-child(4) { text-align: right; }
            td { padding: 4px 3px; }
            td:nth-child(2) { text-align: center; }
            td:nth-child(3), td:nth-child(4) { text-align: right; }
            .total-row td { font-weight: 800; font-size: 12px; padding-top: 7px; border-top: 1px solid #ccc; }
            .qr-section { text-align: center; margin-top: 8px; }
            .qr-section img { display: block; margin: 0 auto; }
            .qr-section p { font-size: 9px; color: #6B7A86; margin-top: 3px; }
            .thank-you { text-align: center; font-size: 10px; color: #6B7A86; margin-top: 8px; }
          </style>
        </head>
        <body>
          <div class="receipt">
            <div class="store-name">${STORE.name}</div>
            <div class="store-meta">
              <div>${STORE.address}</div>
              <div>Ph: ${STORE.phone} | ${STORE.email}</div>
            </div>
            <div class="bill-no">Bill #${String(bill.id)} &nbsp;|&nbsp; ${new Date(Number(bill.createdAt) / 1_000_000).toLocaleString()}</div>
            <hr class="divider-dashed" />
            ${content}
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 500);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md" data-ocid="receipt.dialog">
        <DialogHeader>
          <DialogTitle>Receipt — Bill #{String(bill.id)}</DialogTitle>
        </DialogHeader>

        {/* Receipt preview */}
        <div
          ref={receiptRef}
          style={{
            background: "#fff",
            padding: "14px",
            borderRadius: "6px",
            border: "1px solid oklch(0.922 0 0)",
          }}
        >
          {/* Store header */}
          <div
            style={{
              fontSize: "15px",
              fontWeight: 800,
              textAlign: "center",
              marginBottom: "2px",
            }}
          >
            {STORE.name}
          </div>
          <div
            style={{
              fontSize: "10px",
              textAlign: "center",
              color: "#6B7A86",
              lineHeight: 1.5,
              marginBottom: "2px",
            }}
          >
            <div>{STORE.address}</div>
            <div>
              Ph: {STORE.phone} | {STORE.email}
            </div>
          </div>
          <div
            style={{
              fontSize: "10px",
              textAlign: "center",
              color: "#6B7A86",
              marginBottom: "4px",
            }}
          >
            Bill #{String(bill.id)} |{" "}
            {new Date(Number(bill.createdAt) / 1_000_000).toLocaleString()}
          </div>

          <hr
            style={{
              border: "none",
              borderTop: "1px dashed #ccc",
              margin: "8px 0",
            }}
          />

          {/* Items table */}
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "11px",
            }}
          >
            <thead>
              <tr>
                {["Item", "Qty", "Rate", "Amt"].map((h, i) => (
                  <th
                    key={h}
                    style={{
                      textAlign:
                        i === 0 ? "left" : i === 1 ? "center" : "right",
                      padding: "4px 3px",
                      borderBottom: "1px solid #ddd",
                      fontWeight: 600,
                      color: "#6B7A86",
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bill.items.map((item) => (
                <tr key={String(item.itemId)}>
                  <td style={{ padding: "4px 3px" }}>{item.name}</td>
                  <td style={{ padding: "4px 3px", textAlign: "center" }}>
                    {Number(item.quantity)}
                  </td>
                  <td style={{ padding: "4px 3px", textAlign: "right" }}>
                    Rs.{Number(item.price)}
                  </td>
                  <td style={{ padding: "4px 3px", textAlign: "right" }}>
                    Rs.{Number(item.price) * Number(item.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td
                  colSpan={3}
                  style={{
                    paddingTop: "7px",
                    fontWeight: 800,
                    fontSize: "13px",
                    borderTop: "1px solid #ccc",
                  }}
                >
                  Total
                </td>
                <td
                  style={{
                    paddingTop: "7px",
                    textAlign: "right",
                    fontWeight: 800,
                    fontSize: "13px",
                    borderTop: "1px solid #ccc",
                    color: "oklch(0.47 0.09 210)",
                  }}
                >
                  Rs.{total}
                </td>
              </tr>
            </tfoot>
          </table>

          <hr
            style={{
              border: "none",
              borderTop: "1px dashed #ccc",
              margin: "8px 0",
            }}
          />

          {/* QR Code */}
          <div style={{ textAlign: "center", marginBottom: "6px" }}>
            <img
              src={qrUrl}
              alt="UPI QR Code"
              width={120}
              height={120}
              style={{ display: "block", margin: "0 auto" }}
            />
            <p style={{ fontSize: "9px", color: "#6B7A86", marginTop: "3px" }}>
              Scan to pay via UPI
            </p>
          </div>

          <p
            style={{ textAlign: "center", fontSize: "10px", color: "#6B7A86" }}
          >
            Thank you for visiting! 🙏
          </p>
        </div>

        {/* Action buttons */}
        <div className="grid grid-cols-2 gap-2 mt-1">
          <button
            type="button"
            data-ocid="receipt.print_button"
            onClick={handlePrint}
            className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg font-semibold text-sm transition-colors col-span-2"
            style={{ background: "oklch(0.47 0.09 210)", color: "white" }}
          >
            <Printer size={14} /> Print (4×6)
          </button>
          <button
            type="button"
            data-ocid="receipt.jpg_button"
            onClick={handleDownloadJPG}
            className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg font-semibold text-sm border transition-colors hover:bg-muted/40"
            style={{
              borderColor: "oklch(0.885 0.015 215)",
              color: "oklch(0.47 0.09 210)",
            }}
          >
            <FileImage size={14} /> Download JPG
          </button>
          <button
            type="button"
            data-ocid="receipt.pdf_button"
            onClick={handleDownloadPDF}
            className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg font-semibold text-sm border transition-colors hover:bg-muted/40"
            style={{
              borderColor: "oklch(0.885 0.015 215)",
              color: "oklch(0.47 0.09 210)",
            }}
          >
            <Download size={14} /> Download PDF
          </button>
          <button
            type="button"
            data-ocid="receipt.close_button"
            onClick={onClose}
            className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg font-semibold text-sm border transition-colors hover:bg-muted/40 col-span-2"
            style={{
              borderColor: "oklch(0.885 0.015 215)",
              color: "oklch(0.55 0.03 220)",
            }}
          >
            <X size={14} /> Close
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
