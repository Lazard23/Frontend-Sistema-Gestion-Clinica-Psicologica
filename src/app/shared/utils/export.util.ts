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
    setTimeout(() => {
      printWindow.focus();
      printWindow.print();
    }, 800);
  }
}

