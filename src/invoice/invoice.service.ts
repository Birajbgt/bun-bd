import { Injectable } from '@nestjs/common';
import { Ticket } from '@/ticket/ticket.schema';
import { PnrService } from '@/pnr/pnr.service';
import { formatTicketDetails } from '@/common/utils/ticket.util';
import fs from 'fs/promises';
import path from 'path';
import { PdfService } from '@/pdf/pdf.service';
import { EmailUtil } from '@/common/utils/email.util';
import { formatInvoiceDetail } from '@/common/utils/invoice.util';
import { getAirportLocation, getAirportName } from '@/common/utils/airport.util';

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
    async createTicket(input: Ticket) {
        const pnr = await this.service.PnrDetail(input);
        const formatted = formatTicketDetails(pnr);
        if (!formatted || formatted.length === 0) return null;

        const outbound = formatted[0]!;
        const ret = formatted[1] ?? null;

        const templatePath = path.resolve(__dirname, '../templates/pdf/ticket.html');
        let html: string;
        try {
            html = await fs.readFile(templatePath, 'utf8');
        } catch (err) {
            throw new Error('Unable to read ticket template: ' + String(err));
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
            let tag = match[1]!;
            const attrRe = new RegExp('\\s' + attr + '=(["\'])(.*?)\\1', 'i');
            if (attrRe.test(tag)) {
                tag = tag.replace(attrRe, ` ${attr}="${escVal}"`);
            } else {
                tag = tag.replace(/>$/, ` ${attr}="${escVal}">`);
            }
            return src.replace(tagRe, tag);
        };

        const buildSegmentsHtml = (ticket: typeof outbound) =>
            (ticket.segments || [])
                .map((s) => {
                    const d = s.departure;
                    const a = s.arrival;
                    return `
                <div class="segment-block pb-4">
                  <div class="flex items-center justify-between mb-2">
                    <div>
                      <p class="font-bold text-base">${escapeHtml(s.airline?.name || '—')}</p>
                      <p class="text-blue-600 font-semibold text-sm">${escapeHtml(s.airline?.code || '—')}</p>
                      ${s.flightNumber ? `<span class="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">Flight ${escapeHtml(s.flightNumber)}</span>` : ''}
                    </div>
                    <div class="text-right text-sm">
                      <p class="text-gray-500">Arrives</p>
                      <p class="font-semibold">${escapeHtml(s.arrivalDate || '—')}</p>
                    </div>
                  </div>
                  <div class="w-full grid grid-cols-5 gap-2 items-center">
                    <div class="col-span-2">
                      <p class="font-bold text-lg">${escapeHtml(d.airport || '—')}</p>
                      <p class="text-xs text-gray-500 leading-snug">${escapeHtml(d.location || '—')}</p>
                      <p class="text-sm font-medium mt-1">${escapeHtml(d.time || '—')}</p>
                      ${d.terminal ? `<p class="text-xs text-gray-400">Terminal ${escapeHtml(d.terminal)}</p>` : ''}
                    </div>
                    <div class="flex flex-col items-center">
                      <svg class="w-5 h-5 text-indigo-500" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M8 5v14l11-7z"/>
                      </svg>
                    </div>
                    <div class="col-span-2 text-right">
                      <p class="font-bold text-lg">${escapeHtml(a.airport || '—')}</p>
                      <p class="text-xs text-gray-500 leading-snug">${escapeHtml(a.location || '—')}</p>
                      <p class="text-sm font-medium mt-1">${escapeHtml(a.time || '—')}</p>
                      ${a.terminal ? `<p class="text-xs text-gray-400">Terminal ${escapeHtml(a.terminal)}</p>` : ''}
                    </div>
                  </div>
                  ${
                      s.baggage?.checkin !== 'N/A' || s.baggage?.cabin !== 'N/A'
                          ? `
                  <div class="mt-2 flex gap-4 text-xs text-gray-500">
                    ${s.baggage?.checkin !== 'N/A' ? `<span>Check-in: ${escapeHtml(s.baggage.checkin)}</span>` : ''}
                    ${s.baggage?.cabin !== 'N/A' ? `<span>Cabin: ${escapeHtml(s.baggage.cabin)}</span>` : ''}
                  </div>`
                          : ''
                  }
                </div>`;
                })
                .join('\n');

        // Build a full ticket article block for a given ticket
        const buildTicketArticleHtml = (ticket: typeof outbound) => {
            const firstSeg = ticket.segments[0];
            const lastSeg = ticket.segments[ticket.segments.length - 1];
            const label = ticket.journeyType === 'return' ? 'RETURN' : 'DEPARTURE';

            return `
        <article class="border rounded-xl overflow-hidden">
          <div class="bg-indigo-50 px-4 py-2 flex items-center gap-2">
            <svg class="w-5 h-5 text-indigo-600 ${ticket.journeyType === 'return' ? 'rotate-180' : ''}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 00-3 0V9l-8 5v2l8-1.5V21l-1 1v1h6v-1l-1-1v-6.5L21 16z"/>
            </svg>
            <span class="font-semibold text-sm uppercase tracking-wide">${label}: ${escapeHtml(ticket.departureDate)}</span>
          </div>

          <div class="p-4 grid grid-cols-12 gap-4">
            <!-- Left panel -->
            <div class="col-span-3">
              <div class="bg-[#2446FF]/5 p-3 rounded-xl h-full text-sm space-y-2">
                <div>
                  <p class="text-gray-500">Duration</p>
                  <p class="font-medium">${escapeHtml(String(ticket.duration))} min</p>
                </div>
                <div>
                  <p class="text-gray-500">Cabin</p>
                  <p class="font-medium">${escapeHtml(ticket.cabinCode)}</p>
                </div>
                <div>
                  <p class="text-gray-500">Status</p>
                  <p class="font-medium uppercase">${escapeHtml(ticket.status)}</p>
                </div>
              </div>
            </div>

            <!-- Segments -->
            <div class="col-span-6 flex flex-col divide-y">
              ${buildSegmentsHtml(ticket)}
            </div>

            <!-- Right panel -->
            <div class="col-span-3 border-l pl-3 text-sm space-y-2">
              <div>
                <p class="text-gray-500">Aircraft</p>
                <p class="font-medium">${escapeHtml(ticket.aircraft)}</p>
              </div>
              <div>
                <p class="text-gray-500">Distance</p>
                <p class="font-medium">${escapeHtml(String(ticket.distance))} miles</p>
              </div>
              <div>
                <p class="text-gray-500">Meals</p>
                <p class="font-medium">${escapeHtml(ticket.meals)}</p>
              </div>
            </div>
          </div>

          <!-- Footer bar -->
          <div class="bg-[#2446FF]/5 px-4 py-3 grid grid-cols-4 gap-4 text-sm border-t uppercase">
            <div>
              <p class="text-gray-500 text-xs mb-1">Prepared For</p>
              <p class="font-medium">${escapeHtml(ticket.passengerName)}</p>
            </div>
            <div>
              <p class="text-gray-500 text-xs mb-1">Baggage</p>
              <p>Cabin: ${escapeHtml(ticket.baggage?.cabin || '—')}</p>
              <p>Checked: ${escapeHtml(ticket.baggage?.checkin || '—')}</p>
            </div>
            <div>
              <p class="text-gray-500 text-xs mb-1">Seats</p>
              <p>Check-in required</p>
            </div>
            <div>
              <p class="text-gray-500 text-xs mb-1">E-Ticket</p>
              <p class="font-medium break-all">${escapeHtml(ticket.eticketNumber)}</p>
            </div>
          </div>
        </article>`;
        };

        // Header info — derived from outbound
        const outboundFirst = outbound.segments[0];
        const outboundLast = outbound.segments[outbound.segments.length - 1];
        const returnFirst = ret?.segments[0];
        const returnLast = ret?.segments[ret.segments.length - 1];

        const origin = outboundFirst?.departure.airport || '—';
        const destination = outboundLast?.arrival.airport || '—';
        const departDate = outbound.departureDate || '—';
        const returnDate = ret?.departureDate || outboundLast?.arrivalDate || '—';

        const agency = (outbound.issuer as any)?.agency;
        const issuerName = agency?.name || (outbound.issuer as any)?.name || 'GOTRAVELPARTNER';
        const issuerAddress = agency?.address || '—';
        const issuerEmail = 'Email: ' + (agency?.email || outbound.contactDetails?.email || '—');
        const issuerPhone = 'Phone: ' + (agency?.contact || outbound.contactDetails?.phone || '—');
        const agencyLogo = agency?.logo || '/logo.svg';

        const etickets = formatted.map((t) => t.eticketNumber).filter(Boolean);
        const eticketHtml = etickets.length ? etickets.map((e) => `<p>${escapeHtml(e)}</p>`).join('') : '—';

        // Build all ticket article blocks
        const allArticlesHtml = formatted.map(buildTicketArticleHtml).join('\n');

        // Replace header fields
        html = replaceInner(html, 'departDate', departDate);
        html = replaceInner(html, 'returnDate', returnDate);
        html = replaceInner(html, 'origin', origin);
        html = replaceInner(html, 'destination', destination);
        html = replaceInner(html, 'passengerName', outbound.passengerName || '—');
        html = replaceInner(html, 'pnrNumber', outbound.pnrId || '—');
        html = replaceInner(html, 'airlinePnr', outbound.pnrId || '—');
        html = replaceInner(html, 'issuedDate', 'Issued: ' + new Date().toLocaleDateString());
        html = replaceInner(html, 'bookingStatus', outbound.status || '—');

        // Replace the single article placeholder with all ticket articles
        html = replaceInner(html, 'ticketsContainer', allArticlesHtml, true);

        // Issuer / footer
        html = replaceInner(html, 'issuerName', issuerName);
        html = replaceInner(html, 'issuerPhone', issuerPhone);
        html = replaceInner(html, 'issuerAddress', issuerAddress);
        html = replaceInner(html, 'issuerEmail', issuerEmail);
        html = replaceInner(html, 'eticketList', eticketHtml, true);
        html = replaceInner(html, 'footerIssuerName', issuerName);
        html = replaceInner(html, 'footerIssuerAddress', issuerAddress);
        html = replaceInner(html, 'footerIssuerEmail', issuerEmail);
        html = replaceInner(html, 'footerIssuerPhone', issuerPhone);
        html = replaceAttribute(html, 'companyLogo', 'src', agencyLogo);
        html = replaceAttribute(html, 'agencyLogo', 'src', agencyLogo);

        return { html, ticket: outbound };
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

    async ticketUpdate(input: Ticket) {
        const saved = await this.createTicket(input);
        const pdf = await this.pdfService.convertHtmlToPdfTicket(saved?.html);
        await this.service.updateTicketUrl(input.PNR_Id, pdf.pdfUrl);
        return pdf;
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

        return {
            html,
            invoice,
        };
    }
    async invoiceUpdate(input: Ticket, transactionId: string) {
        const saved = await this.createInvoice(input, transactionId);
        const pdf = await this.pdfService.convertHtmlToPdfInvoice(saved?.html);
        await this.service.updateInvoiceUrl(input.PNR_Id, pdf.pdfUrl);
        return pdf;
    }
}
