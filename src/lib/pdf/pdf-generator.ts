import { APP_NAME } from '@/lib/constants/branding';

export interface ActivityPdfItem {
  title: string;
  nameKo?: string | null;
  time?: string;
  startTime?: string | null;
  endTime?: string | null;
  place?: string | null;
  transport?: string | null;
  notes?: string | null;
  category?: string | null;
}

export interface DayPdfItem {
  date: string;
  title?: string;
  activities: ActivityPdfItem[];
}

export interface ExportPdfOptions {
  tripName: string;
  startDate?: string | null;
  endDate?: string | null;
  itineraryDays?: DayPdfItem[];
  budgetSummary?: { totalPlanned: string; prepaid: string };
  includeSensitiveRefs?: boolean;
  generatedAt?: string;
}

export function generatePrintHtml(options: ExportPdfOptions): string {
  const {
    tripName,
    startDate,
    endDate,
    itineraryDays = [],
    budgetSummary,
    includeSensitiveRefs = false,
    generatedAt = new Date().toLocaleString(),
  } = options;

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>${tripName} — Itinerary Export</title>
      <style>
        @page {
          size: A4;
          margin: 15mm 15mm 20mm 15mm;
          @bottom-right {
            content: "Page " counter(page) " of " counter(pages);
            font-size: 10px;
            color: #888;
          }
        }
        body { font-family: 'Noto Sans KR', 'Plus Jakarta Sans', -apple-system, sans-serif; padding: 24px; color: #29243D; line-height: 1.5; background: #fff; }
        .header-banner { border-bottom: 2px solid #7357D9; padding-bottom: 12px; margin-bottom: 20px; }
        h1 { color: #7357D9; margin: 0 0 4px 0; font-size: 22px; font-weight: 800; }
        .meta { color: #554D73; font-size: 13px; font-weight: 600; }
        .section { margin-bottom: 20px; padding: 14px 16px; border: 1px solid #E6DFFF; border-radius: 12px; background: #FAF9FF; }
        .day-container { margin-bottom: 16px; padding: 12px; border: 1px solid #E6DFFF; border-radius: 10px; background: #FFFFFF; }
        .day-header { font-weight: 800; font-size: 15px; color: #7357D9; border-bottom: 1px solid #F0EBFF; pb: 6px; margin-bottom: 8px; }
        .activity-card { font-size: 12px; padding: 8px 0; border-bottom: 1px dashed #E6DFFF; }
        .activity-card:last-child { border-bottom: none; }
        .activity-title { font-weight: 700; color: #29243D; font-size: 13px; }
        .activity-time { display: inline-block; font-weight: 700; color: #7357D9; background: #F0EBFF; padding: 2px 6px; rounded: 4px; border-radius: 4px; font-size: 11px; margin-right: 6px; }
        .activity-detail { color: #554D73; font-size: 11px; margin-top: 2px; }
        .footer { font-size: 10px; color: #888; margin-top: 30px; text-align: center; border-top: 1px solid #E6DFFF; padding-top: 10px; }
        @media print {
          body { padding: 0; }
          .footer { position: fixed; bottom: 0; width: 100%; }
        }
      </style>
    </head>
    <body>
      <div class="header-banner">
        <h1>${tripName}</h1>
        <div class="meta">
          📅 ${startDate && endDate ? `${startDate} to ${endDate}` : 'Dates TBD'} • 🇰🇷 South Korea Winter Itinerary
        </div>
      </div>

      ${
        budgetSummary
          ? `<div class="section">
              <strong>Budget Overview:</strong> Planned Total: ${budgetSummary.totalPlanned} | Baseline Prepaid: ${budgetSummary.prepaid}
            </div>`
          : ''
      }

      <div class="section">
        <h2 style="font-size:15px; margin:0 0 12px 0; color:#29243D; font-weight:800;">Itinerary Schedule</h2>
        ${
          itineraryDays.length === 0
            ? '<p style="font-size:12px; color:#888;">No activities scheduled yet.</p>'
            : itineraryDays
                .map(
                  (day) => `
              <div class="day-container">
                <div class="day-header">${day.date} ${day.title ? `— ${day.title}` : ''}</div>
                ${day.activities
                  .map((act) => {
                    const timeRange = act.startTime && act.endTime
                      ? `${act.startTime} – ${act.endTime}`
                      : act.startTime || act.time || 'All day';
                    return `
                      <div class="activity-card">
                        <div>
                          <span class="activity-time">${timeRange}</span>
                          <span class="activity-title">${act.title}</span>
                          ${act.nameKo ? `<span style="font-size:11px; color:#7357D9; margin-left:4px;">(${act.nameKo})</span>` : ''}
                        </div>
                        ${act.place ? `<div class="activity-detail">📍 <strong>Location:</strong> ${act.place}</div>` : ''}
                        ${act.transport ? `<div class="activity-detail">🚌 <strong>Transport:</strong> ${act.transport}</div>` : ''}
                        ${act.notes ? `<div class="activity-detail">📝 <strong>Notes:</strong> ${act.notes}</div>` : ''}
                      </div>
                    `;
                  })
                  .join('')}
              </div>
            `
                )
                .join('')
        }
      </div>

      <div class="footer">
        Generated by ${APP_NAME} • Private Travel Planner • Generated on ${generatedAt} • Page <span class="page-num"></span>
      </div>
    </body>
    </html>
  `;
}

