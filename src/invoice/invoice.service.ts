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
        const ticket = formatted[0];

        const templatePath = path.resolve(__dirname, '../templates/pdf/ticket.html');
        console.log(templatePath);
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
            let tag = match[1];
            const attrRe = new RegExp('\\s' + attr + '=(["\'])(.*?)\\1', 'i');
            if (attrRe.test(tag)) {
                tag = tag.replace(attrRe, ` ${attr}="${escVal}"`);
            } else {
                tag = tag.replace(/>$/, ` ${attr}="${escVal}">`);
            }
            return src.replace(tagRe, tag);
        };
        const segmentsHtml = (ticket.segments || [])
            .map((s) => {
                const d = s.departure || ({} as any);
                const a = s.arrival || ({} as any);
                return `
                <div class="pb-4 flex-1">
                  <div class="w-full grid grid-cols-5 gap-2 items-center">
                    <div class="col-span-2">
                      <p class="font-bold">${escapeHtml(d.airport || d.city || '—')}</p>
                      <p class="text-sm text-gray-600">${escapeHtml(getAirportLocation(d.airport) || getAirportLocation(d.city) || '—')}</p>
                    </div>
                    <svg class="w-6 h-6 mx-auto text-indigo-500" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M8 5v14l11-7z"/>
                    </svg>
                    <div class="col-span-2">
                      <p class="font-bold">${escapeHtml(a.airport || a.city || '—')}</p>
                      <p class="text-sm text-gray-600">${escapeHtml(getAirportLocation(a.airport) || getAirportName(a.city) || '—')}</p>
                    </div>
                  </div>
                </div>`;
            })
            .join('\n');

        html = replaceInner(html, 'pnrNumber', 'Booking: ' + (ticket.pnrId || ticket.eticketNumber || ''));
        html = replaceInner(html, 'airlinePnr', 'Airline Pnr : ' + (ticket.pnrId || ticket.eticketNumber || ''));
        html = replaceInner(html, 'issuedDate', 'Issued: ' + new Date().toLocaleDateString());
        html = replaceInner(html, 'passengerCount', String(1));
        html = replaceInner(html, 'bookingStatus', ticket.status || '—');
        html = replaceInner(
            html,
            'departureInfo',
            'DEPARTURE: ' + ((ticket.segments && ticket.segments[0]?.departure?.date) || '—')
        );
        html = replaceInner(html, 'airlineName', ticket.airline?.name || '—');
        html = replaceInner(html, 'airlineCode', ticket.airline?.code || '—');
        html = replaceInner(html, 'durationText', ticket.duration ? String(ticket.duration) + ' min' : '—');
        html = replaceInner(html, 'cabinText', ticket.cabinCode || '—');
        html = replaceInner(html, 'statusText', ticket.status || '—');
        html = replaceInner(html, 'aircraftMobile', ticket.aircraft || '—');
        html = replaceInner(html, 'aircraftDesk', ticket.aircraft || '—');
        html = replaceInner(html, 'distanceMobile', ticket.distance ? String(ticket.distance) + ' miles' : '—');
        html = replaceInner(html, 'distanceDesk', ticket.distance ? String(ticket.distance) + ' miles' : '—');
        html = replaceInner(html, 'mealsMobile', ticket.meals || '—');
        html = replaceInner(html, 'mealsDesk', ticket.meals || '—');
        html = replaceInner(html, 'segmentsContainer', segmentsHtml, true);
        html = replaceInner(html, 'baggageCabin', 'Cabin Baggage: ' + (ticket.baggage?.cabin || '—'));
        html = replaceInner(html, 'baggageChecked', 'Checked Baggage: ' + (ticket.baggage?.checkin || '—'));
        html = replaceInner(html, 'preparedFor', ticket.passengerName || '—');
        html = replaceInner(html, 'passengerName', ticket.passengerName || '—');
        html = replaceInner(html, 'seatInfo', 'CHECK - IN REQUIRED');

        const agency = (ticket.issuer as any)?.agency;
        const issuerName = agency?.name || (ticket.issuer as any)?.name || 'GOTRAVELPARTNER';
        const issuerAddress = agency?.address || (ticket.issuer as any)?.address || '—';
        const issuerEmail = 'Email: ' + (agency?.email || ticket.contactDetails?.email || '—');
        const issuerPhone = 'Phone: ' + (agency?.contact || ticket.contactDetails?.phone || '—');

        const agencyLogo = agency?.logo || '/logo.svg';
        html = replaceAttribute(html, 'companyLogo', 'src', agencyLogo);

        const etickets = Array.isArray(formatted)
            ? formatted.map((t) => t.eticketNumber).filter(Boolean)
            : [ticket.eticketNumber].filter(Boolean);
        const eticketHtml = etickets.length ? etickets.map((e) => `<p>${escapeHtml(e)}</p>`).join('') : '—';
        html = replaceInner(html, 'eticketList', eticketHtml, true);

        html = replaceInner(html, 'issuerName', issuerName);
        html = replaceInner(html, 'issuerAddress', issuerAddress);
        html = replaceInner(html, 'issuerEmail', issuerEmail);
        html = replaceInner(html, 'issuerPhone', issuerPhone);

        html = replaceInner(html, 'footerIssuerName', issuerName);
        html = replaceInner(html, 'footerIssuerAddress', issuerAddress);
        html = replaceInner(html, 'footerIssuerEmail', issuerEmail);
        html = replaceInner(html, 'footerIssuerPhone', issuerPhone);
        return { html, ticket };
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
