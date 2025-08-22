export class ExportUtil {
  static toCSV(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    rows: any[],
    columns: Array<{ key: string; header: string }>,
    filename: string
  ) {
    const headers = columns.map((c) => '"' + c.header.replace(/"/g, '""') + '"').join(',');
    const body = rows
      .map((r) =>
        columns
          .map((c) => {
            const v = r[c.key] ?? '';
            const s = String(v).replace(/"/g, '""');
            return '"' + s + '"';
          })
          .join(',')
      )
      .join('\n');
    const csv = headers + '\n' + body;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  static toXLS(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    rows: any[],
    columns: Array<{ key: string; header: string }>,
    filename: string
  ) {
    const thead = '<tr>' + columns.map(c => `<th style="text-align:left;border:1px solid #ddd;padding:6px;">${c.header}</th>`).join('') + '</tr>';
    const tbody = rows.map(r => '<tr>' + columns.map(c => `<td style="border:1px solid #eee;padding:6px;">${(r[c.key] ?? '')}</td>`).join('') + '</tr>').join('');
    const table = `<table style="border-collapse:collapse;width:100%;font-size:12px;">${thead}${tbody}</table>`;
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8" /></head><body>${table}</body></html>`;
    const blob = new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.xls`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  static printHTML(html: string, title = 'Report') {
    const printWindow = window.open('', '_blank', 'noopener,noreferrer');
    if (!printWindow) return;
    printWindow.document.open();
    printWindow.document.write(`
      <html>
        <head>
          <title>${title}</title>
          <meta charset="utf-8"/>
          <style>
            @media print { @page { size: A4 portrait; margin: 12mm; } }
            body { font-family: Arial, Helvetica, sans-serif; color:#222; }
            h2,h3 { color:#111; }
            table { page-break-inside:auto }
            tr { page-break-inside:avoid; page-break-after:auto }
            thead { display:table-header-group }
            tfoot { display:table-footer-group }
          </style>
        </head>
        <body>${html}</body>
      </html>
    `);
    printWindow.document.close();
    // give time to render images
    setTimeout(() => {
      printWindow.focus();
      printWindow.print();
    }, 800);
  }
}
