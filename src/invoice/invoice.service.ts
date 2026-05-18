import { Injectable } from '@nestjs/common';
import { Ticket } from '@/ticket/ticket.schema';
import { PnrService } from '@/pnr/pnr.service';
import { formatTicketDetails, PdfTicket, Segment } from '@/common/utils/ticket.util';
import fs from 'fs/promises';
import path from 'path';
import { PdfService } from '@/pdf/pdf.service';
import { EmailUtil } from '@/common/utils/email.util';
import { formatInvoiceDetail } from '@/common/utils/invoice.util';
import { getAirportName } from '@/common/utils/airport.util';

@Injectable()
export class InvoiceService {
    constructor(
        private readonly service: PnrService,
        private readonly pdfService: PdfService,
        private readonly emailUtil: EmailUtil
    ) {}

    async getInvoiceDetails(ticketId: Ticket) {
        const pnr = await this.service.PnrDetail(ticketId);
        const formattedInvoice = formatInvoiceDetail(pnr.data[0], '3456789');
        return formattedInvoice;
    }


    private esc(s: any): string {
        const map: Record<string, string> = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;',
        };
        return String(s ?? '—').replace(/[&<>"']/g, (m) => map[m] ?? m);
    }

    private buildSegmentsHtml(segments: Segment[]): string {
        return segments
            .map((s) => {
                const dep = s.departure;
                const arr = s.arrival;
                const hasBaggage = s.baggage && (s.baggage.checkin !== 'N/A' || s.baggage.cabin !== 'N/A');

                return `
<div style="padding:12px 0; border-bottom:1px solid #e5e7eb;">
  <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:8px;">
    <div>
      <p style="font-weight:700; font-size:14px; margin:0;">${this.esc(s.airline?.name)}</p>
      <p style="color:#2563eb; font-weight:600; font-size:12px; margin:2px 0;">${this.esc(s.airline?.code)}</p>
      ${s.flightNumber ? `<span style="font-size:11px; background:#f3f4f6; color:#4b5563; padding:2px 8px; border-radius:9999px;">Flight ${this.esc(s.flightNumber)}</span>` : ''}
    </div>
    <div style="text-align:right; font-size:12px;">
      <p style="color:#6b7280; margin:0;">Arrives</p>
      <p style="font-weight:600; margin:0;">${this.esc(s.arrivalDate)}</p>
    </div>
  </div>
  <div style="display:grid; grid-template-columns:2fr 40px 2fr; gap:8px; align-items:center;">
    <div>
      <p style="font-weight:700; font-size:18px; margin:0;">${this.esc(dep.airport)}</p>
      <p style="font-size:11px; color:#6b7280; margin:2px 0; line-height:1.3;">${this.esc(dep.location)}</p>
      <p style="font-size:13px; font-weight:500; margin:4px 0;">${this.esc(dep.time)}</p>
      ${dep.terminal && dep.terminal !== 'Unknown' ? `<p style="font-size:11px; color:#9ca3af; margin:0;">Terminal ${this.esc(dep.terminal)}</p>` : ''}
    </div>
    <div style="text-align:center;">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="#6366f1"><path d="M8 5v14l11-7z"/></svg>
    </div>
    <div style="text-align:right;">
      <p style="font-weight:700; font-size:18px; margin:0;">${this.esc(arr.airport)}</p>
      <p style="font-size:11px; color:#6b7280; margin:2px 0; line-height:1.3;">${this.esc(arr.location)}</p>
      <p style="font-size:13px; font-weight:500; margin:4px 0;">${this.esc(arr.time)}</p>
      ${arr.terminal ? `<p style="font-size:11px; color:#9ca3af; margin:0;">Terminal ${this.esc(arr.terminal)}</p>` : ''}
    </div>
  </div>
  ${
      hasBaggage
          ? `<div style="margin-top:8px; display:flex; gap:16px; font-size:11px; color:#6b7280;">
      ${s.baggage.checkin !== 'N/A' ? `<span>Check-in: ${this.esc(s.baggage.checkin)}</span>` : ''}
      ${s.baggage.cabin !== 'N/A' ? `<span>Cabin: ${this.esc(s.baggage.cabin)}</span>` : ''}
    </div>`
          : ''
  }
</div>`;
            })
            .join('\n');
    }

    private buildTicketArticleHtml(ticket: PdfTicket, allTickets: PdfTicket[]): string {
        const isReturn = ticket.journeyType === 'return';
        const journeyLabel = isReturn ? 'RETURN' : 'DEPARTURE';
        const etickets = allTickets.map((t) => `<p style="margin:0;">${this.esc(t.eticketNumber)}</p>`).join('');

        return `
<article style="border:1px solid #e5e7eb; border-radius:12px; overflow:hidden; margin-bottom:24px;">

  <div style="background:#eef2ff; padding:10px 16px; display:flex; align-items:center; gap:8px;">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="#4f46e5"
         style="${isReturn ? 'transform:rotate(180deg);' : ''}">
      <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 00-3 0V9l-8 5v2l8-1.5V21l-1 1v1h6v-1l-1-1v-6.5L21 16z"/>
    </svg>
    <span style="font-weight:600; font-size:13px; text-transform:uppercase; letter-spacing:0.05em;">
      ${journeyLabel}: ${this.esc(ticket.departureDate)}
    </span>
  </div>

  <div style="display:grid; grid-template-columns:180px 1fr 160px; gap:16px; padding:16px;">

    <div style="background:#eef2ff; padding:12px; border-radius:12px; font-size:13px;">
      <p style="font-weight:700; font-size:15px; margin:0 0 2px;">${this.esc(ticket.segments[0]?.airline?.name)}</p>
      <p style="color:#2563eb; font-weight:600; margin:0 0 12px;">${this.esc(ticket.segments[0]?.airline?.code)}</p>
      <p style="color:#6b7280; margin:0;">Duration:</p>
      <p style="margin:0 0 8px; font-weight:500;">${this.esc(ticket.duration)} min</p>
      <p style="color:#6b7280; margin:0;">Cabin:</p>
      <p style="margin:0 0 8px; font-weight:500;">${this.esc(ticket.cabinCode)}</p>
      <p style="color:#6b7280; margin:0;">Status:</p>
      <p style="margin:0; font-weight:500; text-transform:uppercase;">${this.esc(ticket.status)}</p>
    </div>

    <div>
      ${this.buildSegmentsHtml(ticket.segments)}
    </div>

    <div style="border-left:2px solid #e5e7eb; padding-left:12px; font-size:13px;">
      <p style="color:#6b7280; margin:0;">Aircraft:</p>
      <p style="font-weight:600; margin:0 0 10px;">${this.esc(ticket.aircraft)}</p>
      <p style="color:#6b7280; margin:0;">Distance:</p>
      <p style="font-weight:600; margin:0 0 10px;">${this.esc(ticket.distance)} miles</p>
      <p style="color:#6b7280; margin:0;">Meals:</p>
      <p style="margin:0;">${this.esc(ticket.meals)}</p>
    </div>
  </div>

  <div style="background:#eef2ff; padding:12px 16px; display:grid; grid-template-columns:1fr 1fr 1fr 1fr; gap:16px; font-size:12px; text-transform:uppercase; border-top:1px solid #e5e7eb;">
    <div>
      <p style="color:#6b7280; font-size:11px; margin:0 0 4px;">Prepared For</p>
      <p style="font-weight:500; margin:0;">${this.esc(ticket.passengerName)}</p>
    </div>
    <div>
      <p style="color:#6b7280; font-size:11px; margin:0 0 4px;">Baggage</p>
      <p style="margin:0;">Cabin: ${this.esc(ticket.baggage?.cabin)}</p>
      <p style="margin:0;">Checked: ${this.esc(ticket.baggage?.checkin)}</p>
    </div>
    <div>
      <p style="color:#6b7280; font-size:11px; margin:0 0 4px;">Seats</p>
      <p style="margin:0;">Check-in required</p>
    </div>
    <div>
      <p style="color:#6b7280; font-size:11px; margin:0 0 4px;">E-Ticket Receipt(s)</p>
      ${etickets || '—'}
    </div>
  </div>
</article>`;
    }

    private buildTicketHtml(formatted: PdfTicket[]): string {
        const outbound = formatted[0]!;
        const agency = outbound.issuer?.agency;

        const origin = outbound.segments[0]?.departure?.airport ?? '—';
        const destination = outbound.segments[outbound.segments.length - 1]?.arrival?.airport ?? '—';
        const departDate = outbound.departureDate ?? '—';
        const returnDate = formatted[1]?.departureDate ?? departDate;

        const issuerName = agency?.name ?? 'GOTRAVELPARTNER';
        const issuerPhone = 'PHONE: ' + (agency?.contact ?? '—');
        const issuerAddress = agency?.address ?? '—';
        const issuerEmail = 'Email: ' + (agency?.email ?? '—');
        const logoUrl = agency?.logo ?? '';

        const allArticles = formatted.map((ticket) => this.buildTicketArticleHtml(ticket, formatted)).join('\n');

        return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <title>Booked Ticket</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: Arial, Helvetica, sans-serif;
      background: #f3f4f6;
      margin: 0;
      padding: 24px;
      color: #111827;
    }
    .page {
      max-width: 860px;
      margin: 0 auto;
      background: #fff;
      padding: 24px;
    }
    p { margin: 0; }
  </style>
</head>
<body>
<div class="page">

  <header style="border-bottom:1px solid #d1d5db; padding-bottom:16px; margin-bottom:24px;">
    <h1 style="font-size:15px; font-weight:700; text-transform:uppercase;
               border-bottom:2px solid #111; padding-bottom:6px; margin:0 0 16px;">
      ${this.esc(departDate)} – ${this.esc(returnDate)}
      &nbsp;FROM ${this.esc(origin)} TO ${this.esc(destination)}
    </h1>

    <div style="display:flex; justify-content:space-between; align-items:flex-start;">

      <!-- Passenger + PNR -->
      <div style="text-transform:uppercase;">
        <p style="font-size:12px; color:#6b7280;">PREPARED FOR</p>
        <p style="font-weight:700; font-size:14px; margin:4px 0 12px;">${this.esc(outbound.passengerName)}</p>
        <p style="font-size:12px; color:#6b7280;">
          RESERVATION CODE:&nbsp;
          <strong style="color:#2446ff;">${this.esc(outbound.pnrId)}</strong>
        </p>
        <p style="font-size:12px; color:#6b7280; margin-top:4px;">
          AIRLINE RESERVATION CODE:&nbsp;
          <strong style="color:#2446ff;">${this.esc(outbound.airlinePnr)}</strong>
        </p>
      </div>

      <!-- Logo + agency -->
      <div style="display:flex; align-items:center; gap:12px; text-align:right;">
        ${logoUrl ? `<img src="${this.esc(logoUrl)}" alt="Logo" style="width:72px; height:72px; object-fit:contain;"/>` : ''}
        <div>
          <p style="font-weight:600; font-size:13px; text-transform:uppercase;">${this.esc(issuerName)}</p>
          <p style="font-size:12px; text-transform:uppercase; margin-top:2px;">${this.esc(issuerPhone)}</p>
          <p style="font-size:11px; color:#6b7280; margin-top:2px;">${this.esc(issuerAddress)}</p>
        </div>
      </div>
    </div>
  </header>

  ${allArticles}

  <footer style="border-top:1px solid #e5e7eb; padding-top:16px; font-size:12px; color:#374151;">
    <div style="display:flex; justify-content:space-between; align-items:center;">
      <div style="display:flex; align-items:center; gap:12px;">
        ${logoUrl ? `<img src="${this.esc(logoUrl)}" alt="Logo" style="width:36px; height:36px; object-fit:contain;"/>` : ''}
        <div>
          <p style="font-weight:600;">${this.esc(issuerName)}</p>
          <p style="color:#6b7280; margin-top:2px;">${this.esc(issuerAddress)}</p>
        </div>
      </div>
      <div style="text-align:right;">
        <p>${this.esc(issuerEmail)}</p>
        <p style="margin-top:2px;">${this.esc(issuerPhone)}</p>
      </div>
    </div>
  </footer>

</div>
</body>
</html>`;
    }


    async createTicket(input: Ticket) {
        const pnrResponse = await this.service.PnrDetail(input);
        const pnr = pnrResponse.data[0];
        const formatted = formatTicketDetails(pnr);

        if (!formatted || formatted.length === 0) return null;

        const html = this.buildTicketHtml(formatted);
        return { html, ticket: formatted[0]! };
    }

    async ticketUpdate(input: Ticket) {
        const saved = await this.createTicket(input);
        if (!saved?.html) {
            throw new Error(`Failed to generate ticket HTML for PNR: ${input.PNR_Id}`);
        }
        const pdf = await this.pdfService.convertHtmlToPdfTicket(saved.html);
        await this.service.updateTicketUrl(input.PNR_Id, pdf.pdfUrl);
        return pdf;
    }

    async invoiceAndTicket(input: Ticket, transactionId: string) {
        try {
            const invoice = await this.invoiceUpdate(input, transactionId);
            const ticket = await this.ticketUpdate(input);
            const attachments = [invoice.pdfUrl, ticket.pdfUrl];
            const pnrDetail = await this.service.PnrDetail(input);
            const contactFromPnr = pnrDetail?.data?.[0];
            const contactEmail =
                contactFromPnr?.contactDetails?.email ||
                contactFromPnr?.contact?.email ||
                (input as any)?.contactDetails?.email ||
                (input as any)?.contact?.email ||
                null;

            if (!contactEmail) {
                throw new Error('No contact email available to send ticket & invoice');
            }

            await this.emailUtil.sendEmailWithAttachments(
                contactEmail,
                'custom',
                { transactionId },
                attachments,
                'Your Ticket & Invoice'
            );
            return {
                success: true,
                message: 'Ticket and Invoice generated and emailed successfully',
            };
        } catch (error) {
            throw error;
        }
    }

    async createInvoice(input: Ticket, transactionId: string) {
        const pnr = await this.service.PnrDetail(input);
        const invoice = formatInvoiceDetail(pnr.data[0], transactionId);
        console.log(JSON.stringify(invoice));
        if (!invoice) return null;

        const templatePath = path.resolve(__dirname, '../templates/pdf/invoice.html');

        let html: string;
        try {
            html = await fs.readFile(templatePath, 'utf8');
        } catch (err) {
            throw new Error('Unable to read invoice template: ' + String(err));
        }

        const escapeHtml = (s: any) => {
            const map: Record<string, string> = {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;',
            };
            return String(s ?? '').replace(/[&<>"']/g, (m) => map[m] || '');
        };

        const replaceInner = (src: string, id: string, content: string, allowHtml = false) => {
            const re = new RegExp('(<[^>]*\\bid="' + id + '"[^>]*>)([\\s\\S]*?)(</[^>]+>)', 'i');
            const safe = allowHtml ? content : escapeHtml(content);
            if (re.test(src)) {
                return src.replace(re, (_m, open, _old, close) => open + safe + close);
            }
            return src;
        };

        const replaceAttribute = (src: string, id: string, attr: string, value: string) => {
            const escVal = escapeHtml(value ?? '');
            const tagRe = new RegExp('(<[^>]*\\bid="' + id + '"[^>]*>)', 'i');
            const match = src.match(tagRe);
            if (!match) return src;
            let tag = match[1];
            const attrRe = new RegExp('\\s' + attr + '=(["\'])(.*?)\\1', 'i');
            if (attrRe.test(tag)) {
                tag = tag.replace(attrRe, ` ${attr}="${escVal}"`);
            } else {
                tag = tag.replace(/>$/, ` ${attr}="${escVal}">`);
            }
            return src.replace(tagRe, tag);
        };

        const flightRowsHtml = (invoice.flightDetails || [])
            .map((f) => {
                return `
            <tr>
                <td>${escapeHtml(f.flightNumber || '—')}</td>
                <td>${escapeHtml(f.airline || '—')}</td>
                <td>${escapeHtml(getAirportName(f.source) || '—')}</td>
                <td>${escapeHtml(getAirportName(f.destination) || '—')}</td>
                <td>${escapeHtml(new Date(f.departureTime).toLocaleString())}</td>
                <td>${escapeHtml(new Date(f.arrivalTime).toLocaleString())}</td>
                <td>${escapeHtml(f.duration || '—')}</td>
            </tr>`;
            })
            .join('\n');

        const passengerRowsHtml = (invoice.passengerDetails || [])
            .map((p) => {
                return `
            <tr>
                <td>${escapeHtml(`${p.firstName || ''} ${p.middleName || ''} ${p.lastName || ''}`)}</td>
                <td>${escapeHtml(p.passengerType || '—')}</td>
                <td>${escapeHtml(p.passportNumber || '—')}</td>
                <td>${escapeHtml(p.ticketId || '—')}</td>
                <td>${escapeHtml(p.fareDetails?.baseFare?.toString() || '0')}</td>
                <td>${escapeHtml(p.fareDetails?.taxes?.toString() || '0')}</td>
                <td>${escapeHtml(p.fareDetails?.totalFare?.toString() || '0')}</td>
            </tr>
        `;
            })
            .join('\n');

        const parseFare = (fare: string | number | undefined): number => {
            if (fare === undefined || fare === null) return 0;
            if (typeof fare === 'number') return fare;
            return Number(fare.replace(/[^\d.-]/g, ''));
        };

        const totalFare = invoice.passengerDetails?.reduce((sum, p) => {
            return sum + parseFare(p.fareDetails?.totalFare);
        }, 0);

        html = replaceInner(html, 'transactionId', `Transaction ID: ${invoice.transactionId}`);
        html = replaceInner(html, 'email', `Email: ${invoice.email}`);
        html = replaceInner(html, 'pnrId', `PNR ID: ${invoice.pnrNumber}`);
        html = replaceInner(html, 'tripType', `Trip Type: ${invoice.tripType}`);
        html = replaceInner(html, 'bookingDate', `Booking Date: ${new Date(invoice.bookingDate).toLocaleString()}`);
        html = replaceInner(html, 'flightRows', flightRowsHtml, true);
        html = replaceInner(html, 'passengerRows', passengerRowsHtml, true);
        html = replaceInner(html, 'totalAmount', String(totalFare));

        const agency = (invoice.issuer as any)?.agency;
        const issuerAddress = agency?.address || (invoice.issuer as any)?.address || '—';
        const issuerName = agency?.name || (invoice.issuer as any)?.name || 'GOTRAVELPARTNER';
        const issuerPhone = 'Phone: ' + (agency?.contact || '—');
        const issuerEmail = 'Email: ' + (agency?.email || '—');
        const agencyLogo = agency?.logo || '/logo.svg';

        html = replaceAttribute(html, 'companyLogo', 'src', agencyLogo);
        html = replaceInner(html, 'issuerAddress', issuerAddress);
        html = replaceInner(html, 'issuerName', issuerName);
        html = replaceInner(html, 'issuerPhone', issuerPhone);
        html = replaceInner(html, 'issuerEmail', issuerEmail);

        return { html, invoice };
    }

    async invoiceUpdate(input: Ticket, transactionId: string) {
        const saved = await this.createInvoice(input, transactionId);
        if (!saved?.html) {
            throw new Error(`Failed to generate invoice HTML for PNR: ${input.PNR_Id}`);
        }
        const pdf = await this.pdfService.convertHtmlToPdfInvoice(saved.html);
        await this.service.updateInvoiceUrl(input.PNR_Id, pdf.pdfUrl);
        return pdf;
    }
}